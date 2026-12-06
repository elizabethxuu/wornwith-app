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

-- ---------------------------------------------------------------------------
-- Passports people make for their own garments travel with the wardrobe.
alter table public.wardrobes add column if not exists owned jsonb not null default '[]'::jsonb;

-- ---------------------------------------------------------------------------
-- Photos: a private bucket, one folder per person (photos/<user id>/…).
insert into storage.buckets (id, name, public)
values ('photos', 'photos', false)
on conflict (id) do nothing;

drop policy if exists "own photos: read" on storage.objects;
drop policy if exists "own photos: write" on storage.objects;
drop policy if exists "own photos: change" on storage.objects;
drop policy if exists "own photos: delete" on storage.objects;
create policy "own photos: read"   on storage.objects for select using (bucket_id = 'photos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "own photos: write"  on storage.objects for insert with check (bucket_id = 'photos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "own photos: change" on storage.objects for update using (bucket_id = 'photos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "own photos: delete" on storage.objects for delete using (bucket_id = 'photos' and (storage.foldername(name))[1] = auth.uid()::text);

-- ---------------------------------------------------------------------------
-- Brands and their published passports.
create table if not exists public.brands (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  created_at timestamptz not null default now()
);
create table if not exists public.brand_members (
  brand_id uuid references public.brands (id) on delete cascade,
  user_id  uuid references auth.users (id) on delete cascade,
  role     text not null default 'editor',
  primary key (brand_id, user_id)
);
create table if not exists public.items (
  id         text primary key,             -- 'b-…', used in ?item= links and tags
  brand_id   uuid not null references public.brands (id) on delete cascade,
  gtin       text,                         -- 14-digit product barcode, if any
  record     jsonb not null,               -- the passport (same shape as lib/items/types.ts)
  published  boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists items_gtin on public.items (gtin);

alter table public.brands enable row level security;
alter table public.brand_members enable row level security;
alter table public.items enable row level security;

drop policy if exists "brands: read" on public.brands;
drop policy if exists "members: own" on public.brand_members;
drop policy if exists "items: read published" on public.items;
drop policy if exists "items: brand writes" on public.items;
create policy "brands: read" on public.brands for select using (true);
create policy "members: own" on public.brand_members for select using (user_id = auth.uid());
create policy "items: read published" on public.items for select using (published or exists (select 1 from public.brand_members m where m.brand_id = items.brand_id and m.user_id = auth.uid()));
create policy "items: brand writes" on public.items for all
  using (exists (select 1 from public.brand_members m where m.brand_id = items.brand_id and m.user_id = auth.uid()))
  with check (exists (select 1 from public.brand_members m where m.brand_id = items.brand_id and m.user_id = auth.uid()));

-- ---------------------------------------------------------------------------
-- Pieces: one physical garment, and who owns it. Changed only through the
-- functions below, never written directly.
create table if not exists public.pieces (
  item_id    text not null,                -- a catalog id (4f2a, s1lk…) or a brand item id
  serial     text not null,                -- from the tag; 'owner:<user id>' when the tag has none
  owner_id   uuid references auth.users (id) on delete set null,
  claimed_at timestamptz not null default now(),
  primary key (item_id, serial)
);
create table if not exists public.handovers (
  code       text primary key,
  item_id    text not null,
  serial     text not null,
  from_user  uuid not null references auth.users (id) on delete cascade,
  expires_at timestamptz not null default now() + interval '14 days'
);
create table if not exists public.piece_history (
  id        bigserial primary key,
  item_id   text not null,
  serial    text not null,
  from_user uuid,
  to_user   uuid,
  at        timestamptz not null default now()
);
alter table public.pieces enable row level security;
alter table public.handovers enable row level security;
alter table public.piece_history enable row level security;
drop policy if exists "pieces: own" on public.pieces;
create policy "pieces: own" on public.pieces for select using (owner_id = auth.uid());

create or replace function public.claim_piece(p_item_id text, p_serial text)
returns text language plpgsql security definer set search_path = public as $$
declare s text := coalesce(nullif(p_serial, ''), 'owner:' || auth.uid()::text);
        cur uuid;
begin
  if auth.uid() is null then raise exception 'sign in first'; end if;
  select owner_id into cur from pieces where item_id = p_item_id and serial = s;
  if found and cur is not null and cur <> auth.uid() then return 'taken'; end if;
  insert into pieces (item_id, serial, owner_id) values (p_item_id, s, auth.uid())
  on conflict (item_id, serial) do update set owner_id = auth.uid(), claimed_at = now();
  insert into piece_history (item_id, serial, from_user, to_user) values (p_item_id, s, cur, auth.uid());
  return 'claimed';
end $$;

create or replace function public.start_handover(p_item_id text, p_serial text)
returns text language plpgsql security definer set search_path = public as $$
declare s text := coalesce(nullif(p_serial, ''), 'owner:' || auth.uid()::text);
        c text := encode(extensions.gen_random_bytes(9), 'hex');
begin
  if not exists (select 1 from pieces where item_id = p_item_id and serial = s and owner_id = auth.uid()) then
    raise exception 'not yours';
  end if;
  insert into handovers (code, item_id, serial, from_user) values (c, p_item_id, s, auth.uid());
  return c;
end $$;

create or replace function public.accept_handover(p_code text)
returns void language plpgsql security definer set search_path = public as $$
declare h handovers;
begin
  if auth.uid() is null then raise exception 'sign in first'; end if;
  select * into h from handovers where code = p_code and expires_at > now();
  if not found then raise exception 'expired'; end if;
  update pieces set owner_id = auth.uid(), claimed_at = now() where item_id = h.item_id and serial = h.serial and owner_id = h.from_user;
  insert into piece_history (item_id, serial, from_user, to_user) values (h.item_id, h.serial, h.from_user, auth.uid());
  delete from handovers where code = p_code;
end $$;

grant execute on function public.claim_piece(text, text) to authenticated;
grant execute on function public.start_handover(text, text) to authenticated;
grant execute on function public.accept_handover(text) to authenticated;
