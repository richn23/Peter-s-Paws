-- Peter Paws: database setup (Step 5)
-- Paste all of this into Supabase > SQL Editor > New query, then press Run.
-- It is safe to run more than once.

-- ---------- Cats ----------
create table if not exists public.cats (
  id uuid primary key default gen_random_uuid(),
  name text,                                  -- "Known as". Can be empty if nobody knows it.
  coat text not null default 'unknown',       -- ginger, black, white, grey, tabby, cream, brown, tortoiseshell, calico, other, unknown
  pattern text,                               -- e.g. spotted, striped, solid
  personality text,
  marks text,                                 -- distinctive marks
  neutered text not null default 'unknown',   -- yes, no, ear-tipped, unknown
  home_building text,                         -- usual area, e.g. "104"
  photo_url text,
  -- Last confirmed sighting (only a sighting moves the pin)
  lat double precision,
  lng double precision,
  last_seen_at timestamptz,
  last_seen_place text,
  -- Concern shown on the map (replaced by proper concern posts in Step 6)
  status text not null default 'ok' check (status in ('ok', 'injured', 'missing')),
  concern text,
  -- Memorial
  is_memorial boolean not null default false,
  died_on date,
  memorial_note text,
  created_by text,
  created_at timestamptz not null default now()
);

-- ---------- AKA names (anyone can add one, up to about 5 per cat) ----------
create table if not exists public.cat_names (
  id uuid primary key default gen_random_uuid(),
  cat_id uuid not null references public.cats (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 40),
  added_by text,
  created_at timestamptz not null default now(),
  unique (cat_id, name)
);

create index if not exists cat_names_cat_id_idx on public.cat_names (cat_id);

-- Keep AKA names to 5 per cat
create or replace function public.limit_cat_names() returns trigger
language plpgsql as $$
begin
  if (select count(*) from public.cat_names where cat_id = new.cat_id) >= 5 then
    raise exception 'This cat already has 5 other names.';
  end if;
  return new;
end;
$$;

drop trigger if exists limit_cat_names on public.cat_names;
create trigger limit_cat_names before insert on public.cat_names
for each row execute function public.limit_cat_names();

-- ---------- Who can do what ----------
-- There are no accounts, so the app can read everything and add AKA names.
-- Adding and changing cats comes with the forms in Step 6.
alter table public.cats enable row level security;
alter table public.cat_names enable row level security;

drop policy if exists "Anyone can read cats" on public.cats;
create policy "Anyone can read cats" on public.cats for select using (true);

drop policy if exists "Anyone can read names" on public.cat_names;
create policy "Anyone can read names" on public.cat_names for select using (true);

drop policy if exists "Anyone can add a name" on public.cat_names;
create policy "Anyone can add a name" on public.cat_names for insert with check (true);

-- ---------- Peter, the first profile ----------
insert into public.cats (id, name, coat, pattern, marks, home_building, is_memorial, died_on, memorial_note)
values (
  '00000000-0000-0000-0000-000000000001', 'Peter', 'white', 'with brown tabby patches',
  'Brown tabby patches over both ears like a little cap, a small patch on his back, and a short brown tail',
  null, true, '2026-12-06',
  'Peter, known as Spotty, was a neighbourhood cat of The Gardens. Peter Paws is named in his memory.'
)
on conflict (id) do nothing;

insert into public.cat_names (cat_id, name, added_by)
values ('00000000-0000-0000-0000-000000000001', 'Spotty', 'Richard')
on conflict (cat_id, name) do nothing;
