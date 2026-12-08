-- Peter Paws, feedback round 1: open editing (with history and undo) and comments.
-- Run this once in Supabase: SQL Editor → New query → paste → Run.

-- =========================================================
-- New details for each cat
-- =========================================================
alter table public.cats add column if not exists sex text not null default 'unknown';
alter table public.cats add column if not exists ear_tip text not null default 'unknown';
alter table public.cats add column if not exists notes text;

-- "Ear-tipped" used to be one of the neutered answers. It is now its own detail.
update public.cats set neutered = 'yes', ear_tip = 'yes' where neutered = 'ear-tipped';

-- =========================================================
-- Who changed what, and when (so mistakes can be undone)
-- =========================================================
create table if not exists public.cat_edits (
  id uuid primary key default gen_random_uuid(),
  cat_id uuid not null references public.cats (id) on delete cascade,
  field text not null,
  old_value text,
  new_value text,
  edited_by text,
  undone boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists cat_edits_cat_id_idx on public.cat_edits (cat_id, created_at desc);

alter table public.cat_edits enable row level security;
drop policy if exists "Anyone can read edits" on public.cat_edits;
create policy "Anyone can read edits" on public.cat_edits for select using (true);
-- Edits are only added through edit_cat and undo_cat_edit below.

-- Change one detail of a cat, and remember the old value.
create or replace function public.edit_cat(p_cat uuid, p_field text, p_value text, p_by text) returns void
language plpgsql security definer set search_path = public as $$
declare
  v_old text;
  v_new text := nullif(btrim(coalesce(p_value, '')), '');
begin
  if p_field not in ('home_building', 'personality', 'coat', 'sex', 'neutered', 'ear_tip', 'marks', 'notes') then
    raise exception 'That detail can''t be changed here.';
  end if;
  if char_length(coalesce(v_new, '')) > 1000 then
    raise exception 'That is too long.';
  end if;

  -- Fields that always need an answer use "unknown" for "Not sure".
  if p_field in ('coat', 'sex', 'neutered', 'ear_tip') then
    v_new := coalesce(v_new, 'unknown');
  end if;
  if p_field = 'sex' and v_new not in ('male', 'female', 'unknown') then
    raise exception 'Please choose male, female or not sure.';
  end if;
  if p_field in ('neutered', 'ear_tip') and v_new not in ('yes', 'no', 'unknown') then
    raise exception 'Please choose yes, no or not sure.';
  end if;

  if not exists (select 1 from public.cats where id = p_cat and not is_memorial) then
    raise exception 'Cat not found.';
  end if;
  execute format('select %I::text from public.cats where id = $1', p_field) into v_old using p_cat;
  if v_old is not distinct from v_new then
    return;
  end if;

  execute format('update public.cats set %I = $1 where id = $2', p_field) using v_new, p_cat;
  insert into public.cat_edits (cat_id, field, old_value, new_value, edited_by)
  values (p_cat, p_field, v_old, v_new, nullif(btrim(coalesce(p_by, '')), ''));
end;
$$;

-- Put a detail back to what it was before an edit.
create or replace function public.undo_cat_edit(p_edit uuid, p_by text) returns void
language plpgsql security definer set search_path = public as $$
declare
  e public.cat_edits;
  v_now text;
begin
  select * into e from public.cat_edits where id = p_edit;
  if not found or e.undone then
    raise exception 'That change has already been undone.';
  end if;

  execute format('select %I::text from public.cats where id = $1', e.field) into v_now using e.cat_id;
  if v_now is distinct from e.new_value then
    raise exception 'This has been changed again since, so it can''t be undone.';
  end if;

  execute format('update public.cats set %I = $1 where id = $2', e.field) using e.old_value, e.cat_id;
  update public.cat_edits set undone = true where id = p_edit;
  insert into public.cat_edits (cat_id, field, old_value, new_value, edited_by, undone)
  values (e.cat_id, e.field, e.new_value, e.old_value, nullif(btrim(coalesce(p_by, '')), ''), true);
end;
$$;

grant execute on function public.edit_cat(uuid, text, text, text) to anon, authenticated;
grant execute on function public.undo_cat_edit(uuid, text) to anon, authenticated;

-- =========================================================
-- Comments on a cat's page
-- =========================================================
-- owner_hash lets the phone that wrote a comment delete it. The phone keeps a
-- random secret; only a fingerprint (hash) of it is stored here.
create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  cat_id uuid not null references public.cats (id) on delete cascade,
  text text not null check (char_length(text) between 1 and 1000),
  created_by text,
  owner_hash text not null,
  created_at timestamptz not null default now()
);
create index if not exists comments_cat_id_idx on public.comments (cat_id, created_at desc);

alter table public.comments enable row level security;
drop policy if exists "Anyone can read comments" on public.comments;
create policy "Anyone can read comments" on public.comments for select using (true);

create or replace function public.add_comment(p_cat uuid, p_text text, p_by text, p_token text) returns uuid
language plpgsql security definer set search_path = public as $$
declare
  v_id uuid;
begin
  if char_length(coalesce(p_token, '')) < 20 then
    raise exception 'Something went wrong. Please refresh and try again.';
  end if;
  insert into public.comments (cat_id, text, created_by, owner_hash)
  values (p_cat, btrim(p_text), nullif(btrim(coalesce(p_by, '')), ''), encode(sha256(convert_to(p_token, 'UTF8')), 'hex'))
  returning id into v_id;
  return v_id;
end;
$$;

create or replace function public.delete_comment(p_id uuid, p_token text) returns void
language plpgsql security definer set search_path = public as $$
begin
  delete from public.comments
  where id = p_id and owner_hash = encode(sha256(convert_to(coalesce(p_token, ''), 'UTF8')), 'hex');
  if not found then
    raise exception 'You can only delete your own comments.';
  end if;
end;
$$;

grant execute on function public.add_comment(uuid, text, text, text) to anon, authenticated;
grant execute on function public.delete_comment(uuid, text) to anon, authenticated;
