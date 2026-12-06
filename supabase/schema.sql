-- Worn With Care: accounts and wardrobe sync.
-- Run once in the Supabase dashboard (SQL Editor → New query → paste → Run).

create table if not exists public.wardrobes (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  items      jsonb       not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

-- Each person can see and change only their own wardrobe.
alter table public.wardrobes enable row level security;

drop policy if exists "own wardrobe: read" on public.wardrobes;
drop policy if exists "own wardrobe: insert" on public.wardrobes;
drop policy if exists "own wardrobe: update" on public.wardrobes;
drop policy if exists "own wardrobe: delete" on public.wardrobes;

create policy "own wardrobe: read"   on public.wardrobes for select using (auth.uid() = user_id);
create policy "own wardrobe: insert" on public.wardrobes for insert with check (auth.uid() = user_id);
create policy "own wardrobe: update" on public.wardrobes for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own wardrobe: delete" on public.wardrobes for delete using (auth.uid() = user_id);
