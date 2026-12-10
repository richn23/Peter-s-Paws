-- Peter's Paws: the first name given to an unnamed cat becomes its "Known as" name.
-- Paste all of this into Supabase > SQL Editor > New query, then press Run.
-- Safe to run more than once.

-- When someone adds a name to a cat that has none yet, use it as the
-- cat's main name instead of adding it to the "also known as" list.
create or replace function public.name_unnamed_cat() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  update public.cats set name = trim(new.name)
   where id = new.cat_id and (name is null or trim(name) = '');
  if found then
    return null;  -- it became the main name, so don't also add it as an AKA
  end if;
  return new;
end;
$$;

drop trigger if exists name_unnamed_cat on public.cat_names;
create trigger name_unnamed_cat before insert on public.cat_names
for each row execute function public.name_unnamed_cat();

-- Fix cats that were given a name before this rule existed:
-- their earliest "also known as" name becomes their main name.
with first_names as (
  select distinct on (n.cat_id) n.cat_id, n.name
    from public.cat_names n
    join public.cats c on c.id = n.cat_id
   where c.name is null or trim(c.name) = ''
   order by n.cat_id, n.created_at
),
named as (
  update public.cats c set name = f.name
    from first_names f
   where c.id = f.cat_id
  returning c.id, c.name
)
delete from public.cat_names n
 using named
 where n.cat_id = named.id and n.name = named.name;
