-- Street Food POS - Supabase/PostgreSQL schema
-- Run this in Supabase SQL Editor.

create table if not exists public.menu_items (
  id text primary key,
  payload jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.orders (
  id text primary key,
  payload jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.promotions (
  id text primary key,
  payload jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.menu_items enable row level security;
alter table public.orders enable row level security;
alter table public.promotions enable row level security;

drop policy if exists "Allow anon full access menu_items" on public.menu_items;
create policy "Allow anon full access menu_items"
on public.menu_items
for all
to anon
using (true)
with check (true);

drop policy if exists "Allow anon full access orders" on public.orders;
create policy "Allow anon full access orders"
on public.orders
for all
to anon
using (true)
with check (true);

drop policy if exists "Allow anon full access promotions" on public.promotions;
create policy "Allow anon full access promotions"
on public.promotions
for all
to anon
using (true)
with check (true);
