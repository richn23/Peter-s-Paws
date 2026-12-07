-- Peter Paws: database setup for Step 6 (forms and photos)
-- Paste all of this into Supabase > SQL Editor > New query, then press Run.
-- Run setup.sql first (already done). This one is also safe to run more than once.

-- =========================================================
-- Sightings: "I saw this cat, here, at this time"
-- =========================================================
create table if not exists public.sightings (
  id uuid primary key default gen_random_uuid(),
  cat_id uuid references public.cats (id) on delete cascade,  -- empty = "I don't know this cat"
  lat double precision not null,
  lng double precision not null,
  place text,                       -- e.g. "Near Building 104"
  seen_at timestamptz not null default now(),
  condition text check (condition in ('fine', 'hungry', 'hurt', 'not sure')),
  note text check (char_length(note) <= 500),
  photo_url text,
  created_by text,
  created_at timestamptz not null default now()
);
create index if not exists sightings_cat_id_idx on public.sightings (cat_id, seen_at desc);

-- Only a sighting moves the pin. The most recent sighting wins,
-- even if an older one is uploaded later.
create or replace function public.apply_sighting() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.cat_id is not null then
    update public.cats
       set lat = new.lat,
           lng = new.lng,
           last_seen_at = new.seen_at,
           last_seen_place = new.place
     where id = new.cat_id
       and is_memorial = false
       and (last_seen_at is null or new.seen_at >= last_seen_at);

    -- A cat's first photo becomes its profile photo
    if new.photo_url is not null then
      update public.cats set photo_url = new.photo_url
       where id = new.cat_id and photo_url is null;
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists apply_sighting on public.sightings;
create trigger apply_sighting after insert on public.sightings
for each row execute function public.apply_sighting();

-- =========================================================
-- Moments: photos and stories
-- =========================================================
create table if not exists public.moments (
  id uuid primary key default gen_random_uuid(),
  cat_ids uuid[] not null default '{}',
  photo_urls text[] not null default '{}',
  caption text check (char_length(caption) <= 1000),
  place text,
  lat double precision,
  lng double precision,
  created_by text,
  created_at timestamptz not null default now()
);

-- =========================================================
-- Concerns: hurt, "Have you seen...?" and "Need help"
-- =========================================================
create table if not exists public.concerns (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('hurt', 'missing', 'help')),
  cat_id uuid references public.cats (id) on delete set null,  -- can be sent before knowing which cat
  what text,                        -- e.g. "Limping", or a short title for "Need help"
  details text check (char_length(details) <= 1000),
  place text,
  lat double precision,
  lng double precision,
  link text,                        -- fundraiser or adoption page (no payments in the app)
  photo_url text,
  status text not null default 'open' check (status in ('open', 'checking', 'resolved', 'found')),
  created_by text,
  created_at timestamptz not null default now(),
  updated_by text,
  updated_at timestamptz not null default now()
);
create index if not exists concerns_open_idx on public.concerns (status, created_at desc);

-- Who changed a concern, and when
create table if not exists public.concern_updates (
  id uuid primary key default gen_random_uuid(),
  concern_id uuid not null references public.concerns (id) on delete cascade,
  status text not null,
  note text check (char_length(note) <= 500),
  created_by text,
  created_at timestamptz not null default now()
);
create index if not exists concern_updates_concern_idx on public.concern_updates (concern_id, created_at);

-- Keep the map pin colour in step with open concerns:
-- red while a "hurt" concern is open, amber while a "missing" one is open.
create or replace function public.sync_cat_status(p_cat uuid) returns void
language plpgsql security definer set search_path = public as $$
declare
  hurt record;
  missing record;
begin
  if p_cat is null then return; end if;
  select * into hurt from public.concerns
   where cat_id = p_cat and kind = 'hurt' and status in ('open', 'checking')
   order by created_at desc limit 1;
  select * into missing from public.concerns
   where cat_id = p_cat and kind = 'missing' and status in ('open', 'checking')
   order by created_at desc limit 1;

  update public.cats set
    status = case when hurt.id is not null then 'injured'
                  when missing.id is not null then 'missing'
                  else 'ok' end,
    concern = coalesce(
      case when hurt.id is not null then concat_ws('. ', hurt.what, hurt.details) end,
      case when missing.id is not null then coalesce(nullif(missing.details, ''), 'Missing. Have you seen them?') end
    )
  where id = p_cat;
end;
$$;

create or replace function public.concern_changed() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  perform public.sync_cat_status(new.cat_id);
  if tg_op = 'UPDATE' and old.cat_id is distinct from new.cat_id then
    perform public.sync_cat_status(old.cat_id);
  end if;
  return new;
end;
$$;

drop trigger if exists concern_changed on public.concerns;
create trigger concern_changed after insert or update on public.concerns
for each row execute function public.concern_changed();

-- Anyone can update or close a concern, and it records who did it.
create or replace function public.update_concern(p_id uuid, p_status text, p_note text, p_by text)
returns void
language plpgsql security definer set search_path = public as $$
begin
  if p_status not in ('open', 'checking', 'resolved', 'found') then
    raise exception 'Unknown status';
  end if;
  update public.concerns
     set status = p_status, updated_by = left(p_by, 40), updated_at = now()
   where id = p_id;
  if not found then raise exception 'Concern not found'; end if;
  insert into public.concern_updates (concern_id, status, note, created_by)
  values (p_id, p_status, left(nullif(trim(p_note), ''), 500), left(p_by, 40));
end;
$$;

-- Add a photo to a cat who doesn't have one yet (for example Peter)
create or replace function public.set_cat_photo(p_cat uuid, p_url text) returns void
language plpgsql security definer set search_path = public as $$
begin
  update public.cats set photo_url = p_url where id = p_cat and photo_url is null;
end;
$$;

-- =========================================================
-- Who can do what (there are no accounts)
-- =========================================================
alter table public.sightings enable row level security;
alter table public.moments enable row level security;
alter table public.concerns enable row level security;
alter table public.concern_updates enable row level security;

drop policy if exists "Anyone can read sightings" on public.sightings;
create policy "Anyone can read sightings" on public.sightings for select using (true);
drop policy if exists "Anyone can add a sighting" on public.sightings;
create policy "Anyone can add a sighting" on public.sightings for insert with check (true);

drop policy if exists "Anyone can read moments" on public.moments;
create policy "Anyone can read moments" on public.moments for select using (true);
drop policy if exists "Anyone can add a moment" on public.moments;
create policy "Anyone can add a moment" on public.moments for insert with check (true);

drop policy if exists "Anyone can read concerns" on public.concerns;
create policy "Anyone can read concerns" on public.concerns for select using (true);
drop policy if exists "Anyone can add a concern" on public.concerns;
create policy "Anyone can add a concern" on public.concerns for insert with check (status = 'open');

drop policy if exists "Anyone can read concern updates" on public.concern_updates;
create policy "Anyone can read concern updates" on public.concern_updates for select using (true);

-- Anyone can register a new cat (but not a memorial, and without a made-up position)
drop policy if exists "Anyone can register a cat" on public.cats;
create policy "Anyone can register a cat" on public.cats for insert
with check (is_memorial = false and status = 'ok' and lat is null and last_seen_at is null);

grant execute on function public.update_concern(uuid, text, text, text) to anon, authenticated;
grant execute on function public.set_cat_photo(uuid, text) to anon, authenticated;
revoke execute on function public.sync_cat_status(uuid) from anon, authenticated, public;

-- =========================================================
-- Photo storage
-- =========================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('photos', 'photos', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = true, file_size_limit = 5242880, allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

drop policy if exists "Anyone can upload cat photos" on storage.objects;
create policy "Anyone can upload cat photos" on storage.objects for insert
to anon, authenticated with check (bucket_id = 'photos');

-- =========================================================
-- Remove the made-up sample cats (Ginger, Shadow, Snowy, Mocha, Luna, Biscuit)
-- so the app starts empty for real cats. Spotty's memorial stays.
-- Their other names and any sightings go with them.
-- =========================================================
delete from public.cats
where id in (
  '00000000-0000-0000-0000-000000000101',
  '00000000-0000-0000-0000-000000000102',
  '00000000-0000-0000-0000-000000000103',
  '00000000-0000-0000-0000-000000000104',
  '00000000-0000-0000-0000-000000000105',
  '00000000-0000-0000-0000-000000000106'
);
