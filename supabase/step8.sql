-- Peter Paws: let anyone add a memorial for a cat who has died
-- Paste all of this into Supabase > SQL Editor > New query, then press Run.
-- Safe to run more than once.

-- Adds a memorial: either for a cat already in the app (p_cat), or for a new cat.
-- Returns the memorial cat's id.
create or replace function public.add_memorial(
  p_cat uuid,
  p_name text,
  p_coat text,
  p_home_building text,
  p_photo_url text,
  p_died_on date,
  p_note text,
  p_by text
) returns uuid
language plpgsql security definer set search_path = public as $$
declare
  v_id uuid;
begin
  if p_note is not null and char_length(p_note) > 2000 then
    raise exception 'The note is too long';
  end if;

  if p_cat is not null then
    -- A cat already in the app: its profile becomes a memorial and its pin leaves the map.
    update public.cats
       set is_memorial = true,
           died_on = p_died_on,
           memorial_note = nullif(trim(p_note), ''),
           photo_url = coalesce(photo_url, p_photo_url),
           status = 'ok',
           concern = null
     where id = p_cat and is_memorial = false
     returning id into v_id;
    if v_id is null then
      raise exception 'Cat not found';
    end if;
    -- Close any open "hurt" or "missing" posts for them.
    update public.concerns
       set status = 'resolved', updated_by = p_by, updated_at = now()
     where cat_id = p_cat and status in ('open', 'checking');
  else
    if p_name is null or trim(p_name) = '' then
      raise exception 'Please give the cat a name';
    end if;
    insert into public.cats (name, coat, home_building, photo_url, is_memorial, died_on, memorial_note, created_by)
    values (trim(p_name), coalesce(nullif(p_coat, ''), 'unknown'), nullif(p_home_building, ''), p_photo_url,
            true, p_died_on, nullif(trim(p_note), ''), p_by)
    returning id into v_id;
  end if;

  return v_id;
end;
$$;

grant execute on function public.add_memorial(uuid, text, text, text, text, date, text, text) to anon, authenticated;
