-- NEXORA GLOBAL / LOT 19 — Fidélité et récompenses
create table if not exists public.loyalty_accounts (
  user_id uuid primary key references auth.users(id) on delete cascade,
  points_balance bigint not null default 0 check (points_balance >= 0),
  lifetime_points bigint not null default 0 check (lifetime_points >= 0),
  updated_at timestamptz not null default now()
);

create table if not exists public.loyalty_rewards (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(trim(title)) between 1 and 120),
  description text,
  points_cost integer not null check (points_cost > 0),
  stock integer check (stock is null or stock >= 0),
  is_active boolean not null default true,
  image_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.loyalty_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  points bigint not null check (points <> 0),
  transaction_type text not null check (transaction_type in ('earned','redeemed','adjustment')),
  description text not null,
  order_id text,
  reward_id uuid references public.loyalty_rewards(id) on delete set null,
  created_at timestamptz not null default now()
);
create unique index if not exists loyalty_unique_order_award on public.loyalty_transactions(user_id, order_id) where order_id is not null and transaction_type = 'earned';
create index if not exists loyalty_transactions_user_created on public.loyalty_transactions(user_id, created_at desc);

alter table public.loyalty_accounts enable row level security;
alter table public.loyalty_rewards enable row level security;
alter table public.loyalty_transactions enable row level security;

drop policy if exists "Users read own loyalty account" on public.loyalty_accounts;
create policy "Users read own loyalty account" on public.loyalty_accounts for select to authenticated using (auth.uid() = user_id);
drop policy if exists "Active rewards visible" on public.loyalty_rewards;
create policy "Active rewards visible" on public.loyalty_rewards for select to anon, authenticated using (is_active = true or (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
drop policy if exists "Admins manage rewards" on public.loyalty_rewards;
create policy "Admins manage rewards" on public.loyalty_rewards for all to authenticated using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin') with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
drop policy if exists "Users read own loyalty transactions" on public.loyalty_transactions;
create policy "Users read own loyalty transactions" on public.loyalty_transactions for select to authenticated using (auth.uid() = user_id);

create or replace function public.award_loyalty_points(p_user_id uuid, p_points integer, p_order_id text, p_description text default 'Points gagnés')
returns bigint language plpgsql security definer set search_path = public, auth as $$
declare new_balance bigint;
begin
  if auth.uid() is null or (auth.jwt() -> 'app_metadata' ->> 'role') is distinct from 'admin' then raise exception 'Accès administrateur requis'; end if;
  if p_user_id is null or p_points is null or p_points <= 0 or p_points > 1000000 or nullif(trim(p_order_id),'') is null then raise exception 'Paramètres de points invalides'; end if;
  insert into public.loyalty_accounts(user_id) values (p_user_id) on conflict (user_id) do nothing;
  update public.loyalty_accounts set points_balance = points_balance + p_points, lifetime_points = lifetime_points + p_points, updated_at = now() where user_id = p_user_id returning points_balance into new_balance;
  insert into public.loyalty_transactions(user_id, points, transaction_type, description, order_id) values (p_user_id, p_points, 'earned', coalesce(nullif(trim(p_description),''),'Points gagnés'), p_order_id);
  return new_balance;
exception when unique_violation then raise exception 'Cette commande a déjà généré des points';
end; $$;

create or replace function public.redeem_loyalty_reward(p_reward_id uuid)
returns jsonb language plpgsql security definer set search_path = public, auth as $$
declare uid uuid := auth.uid(); reward_row public.loyalty_rewards%rowtype; new_balance bigint;
begin
  if uid is null then raise exception 'Authentification requise'; end if;
  select * into reward_row from public.loyalty_rewards where id = p_reward_id and is_active = true for update;
  if not found then raise exception 'Récompense indisponible'; end if;
  if reward_row.stock is not null and reward_row.stock <= 0 then raise exception 'Stock épuisé'; end if;
  insert into public.loyalty_accounts(user_id) values (uid) on conflict (user_id) do nothing;
  update public.loyalty_accounts set points_balance = points_balance - reward_row.points_cost, updated_at = now() where user_id = uid and points_balance >= reward_row.points_cost returning points_balance into new_balance;
  if new_balance is null then raise exception 'Solde de points insuffisant'; end if;
  if reward_row.stock is not null then update public.loyalty_rewards set stock = stock - 1, updated_at = now() where id = p_reward_id; end if;
  insert into public.loyalty_transactions(user_id, points, transaction_type, description, reward_id) values (uid, -reward_row.points_cost, 'redeemed', 'Échange : ' || reward_row.title, p_reward_id);
  return jsonb_build_object('success', true, 'points_balance', new_balance, 'reward_id', p_reward_id);
end; $$;

revoke all on function public.award_loyalty_points(uuid, integer, text, text) from public, anon, authenticated;
grant execute on function public.award_loyalty_points(uuid, integer, text, text) to authenticated;
revoke all on function public.redeem_loyalty_reward(uuid) from public, anon;
grant execute on function public.redeem_loyalty_reward(uuid) to authenticated;
grant select on public.loyalty_accounts, public.loyalty_transactions to authenticated;
grant select on public.loyalty_rewards to anon, authenticated;
grant insert, update, delete on public.loyalty_rewards to authenticated;
