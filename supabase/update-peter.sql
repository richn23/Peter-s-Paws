-- Peter's coat details, from Richard's photo (7 Dec 2026).
-- Paste into Supabase > SQL Editor > New query, then press Run.
update public.cats
set pattern = 'with brown tabby patches',
    marks = 'Brown tabby patches over both ears like a little cap, a small patch on his back, and a short brown tail'
where id = '00000000-0000-0000-0000-000000000001';
