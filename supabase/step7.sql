-- Peter Paws: database setup for Step 7 (memories, candles and memorial photos)
-- Paste all of this into Supabase > SQL Editor > New query, then press Run.
-- Safe to run more than once.

-- =========================================================
-- Memories: words and photos shared about a cat who has died
-- =========================================================
create table if not exists public.memories (
  id uuid primary key default gen_random_uuid(),
  cat_id uuid not null references public.cats (id) on delete cascade,
  text text check (char_length(text) <= 3000),
  photo_url text,
  source text not null default 'app' check (source in ('app', 'whatsapp')),
  created_by text,
  created_at timestamptz not null default now(),
  check (text is not null or photo_url is not null)
);
create index if not exists memories_cat_id_idx on public.memories (cat_id, created_at desc);

-- =========================================================
-- Candles: "I'm thinking of them"
-- =========================================================
create table if not exists public.candles (
  id uuid primary key default gen_random_uuid(),
  cat_id uuid not null references public.cats (id) on delete cascade,
  created_by text,
  created_at timestamptz not null default now()
);
create index if not exists candles_cat_id_idx on public.candles (cat_id);

-- =========================================================
-- Who can do what: anyone can read, and add to a memorial cat
-- =========================================================
alter table public.memories enable row level security;
alter table public.candles enable row level security;

drop policy if exists "Anyone can read memories" on public.memories;
create policy "Anyone can read memories" on public.memories for select using (true);
drop policy if exists "Anyone can add a memory" on public.memories;
create policy "Anyone can add a memory" on public.memories for insert
with check (source = 'app' and exists (select 1 from public.cats c where c.id = cat_id and c.is_memorial));

drop policy if exists "Anyone can read candles" on public.candles;
create policy "Anyone can read candles" on public.candles for select using (true);
drop policy if exists "Anyone can light a candle" on public.candles;
create policy "Anyone can light a candle" on public.candles for insert
with check (exists (select 1 from public.cats c where c.id = cat_id and c.is_memorial));

-- =========================================================
-- Spotty's first two memories, from the Gardens WhatsApp group
-- =========================================================
insert into public.memories (id, cat_id, text, source, created_at)
values
  ('00000000-0000-0000-0000-000000000301', '00000000-0000-0000-0000-000000000001',
   'Spotty came to the Gardens as a kitten with his mother & brother, who both still live in the Gardens. Marina rescued the family from the Madina supermarket area, where one of the kittens had already been run over by a car & killed. All of them were trying to survive in an area that was dangerous. Spotty had a broken leg as a kitten, which eventually healed. He grew up to be a strapping big cat. He despised all other cats, except one, Donut. They always were together & you would often find them under a bush sleeping together. When a family wanted to adopt Donut, but not Spotty, I made the difficult decision to separate them. Donut had a disability & I thought it would be best for her to be in a home. Spotty happily lived in our community for 11 years, until today 😔 I picked up his body and have taken him to one of our vets for cremation. I will be bringing him back to the Gardens, his forever home 🤍',
   'whatsapp', '2026-12-06T18:00:00+04:00'),
  ('00000000-0000-0000-0000-000000000302', '00000000-0000-0000-0000-000000000001',
   'Thank you Anita. Many people in this group do not know Spotty and how he was loved and cared for by you and few others. I found him as a kitten. Knowing that he is no more us devastating for us. He was with us for more than 11 years. Thank you for being loyal to him even after he is no more. It''s hard to go and collect his body. I cry as I write it.... Thank you Anita🙏🏻. And I am sorry I missed his last days .....',
   'whatsapp', '2026-12-06T19:00:00+04:00')
on conflict (id) do nothing;

-- =========================================================
-- Remove the pretend "Test cat" from the Step 6 test
-- =========================================================
delete from public.concerns where cat_id = '259fae27-eb98-410b-a19d-e75130f6099d';
delete from public.cats where id = '259fae27-eb98-410b-a19d-e75130f6099d';
