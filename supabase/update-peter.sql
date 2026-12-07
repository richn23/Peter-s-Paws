-- Spotty (Peter): details from Richard's photo and memorial design (7 Dec 2026).
-- Paste into Supabase > SQL Editor > New query, then press Run. Safe to run more than once.

-- Known as Spotty, aka Peter
update public.cats
set name = 'Spotty',
    pattern = 'with brown tabby patches',
    marks = 'Brown tabby patches over both ears like a little cap, a small patch on his back, and a short brown tail',
    personality = 'Had no time for other cats, except Donut',
    memorial_note = 'Spotty came to The Gardens as a kitten with his mother and brother, and lived happily in our community for 11 years. His ashes are coming back to The Gardens, his forever home. Peter Paws is named in his memory.'
where id = '00000000-0000-0000-0000-000000000001';

delete from public.cat_names
where cat_id = '00000000-0000-0000-0000-000000000001' and name = 'Spotty';

insert into public.cat_names (cat_id, name, added_by)
values ('00000000-0000-0000-0000-000000000001', 'Peter', 'Richard')
on conflict (cat_id, name) do nothing;
