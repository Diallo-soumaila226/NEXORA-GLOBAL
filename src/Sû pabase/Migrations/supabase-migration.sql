-- LOT 15: Wishlist
-- Run this migration in the Supabase SQL Editor.
-- Assumes Supabase Auth is enabled and products are identified by a text ID.

create table if not exists public.wishlist_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id text not null,
  product_name text not null,
  product_image text,
  product_price text,
  created_at timestamptz not null default now(),
  constraint wishlist_items_user_product_unique unique (user_id, product_id)
);

create index if not exists wishlist_items_user_created_idx
  on public.wishlist_items (user_id, created_at desc);

alter table public.wishlist_items enable row level security;

drop policy if exists "Users can view their own wishlist" on public.wishlist_items;
create policy "Users can view their own wishlist"
  on public.wishlist_items for select
  using (auth.uid() = user_id);

drop policy if exists "Users can add to their own wishlist" on public.wishlist_items;
create policy "Users can add to their own wishlist"
  on public.wishlist_items for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update their own wishlist" on public.wishlist_items;
create policy "Users can update their own wishlist"
  on public.wishlist_items for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete from their own wishlist" on public.wishlist_items;
create policy "Users can delete from their own wishlist"
  on public.wishlist_items for delete
  using (auth.uid() = user_id);

grant select, insert, update, delete on public.wishlist_items to authenticated;
