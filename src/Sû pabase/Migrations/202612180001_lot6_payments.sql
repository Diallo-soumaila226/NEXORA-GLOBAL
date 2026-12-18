-- NEXORA GLOBAL / LOT 6 — Paiements, journal vendeur et retraits.
-- À appliquer après LOT 5 et avant LOT 7.
begin;

create table if not exists public.ng_payment_intents (
  id uuid primary key default gen_random_uuid(),
  buyer_id uuid not null references auth.users(id),
  seller_id uuid not null references auth.users(id),
  order_id text not null,
  amount_xof bigint not null check (amount_xof > 0),
  commission_rate numeric(5,4) not null default 0.3000 check (commission_rate between 0 and 1),
  commission_xof bigint not null check (commission_xof >= 0),
  seller_net_xof bigint not null check (seller_net_xof >= 0),
  provider text not null check (provider in ('mobile_money','card')),
  phone_e164 text,
  provider_reference text,
  checkout_url text,
  status text not null default 'pending' check (status in ('pending','processing','paid','failed','cancelled','expired')),
  failure_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  paid_at timestamptz,
  unique (provider, provider_reference)
);
create index if not exists ng_payment_intents_buyer_created_idx
  on public.ng_payment_intents(buyer_id, created_at desc);
create index if not exists ng_payment_intents_seller_created_idx
  on public.ng_payment_intents(seller_id, created_at desc);
create index if not exists ng_payment_intents_order_idx on public.ng_payment_intents(order_id);

create table if not exists public.ng_seller_wallets (
  seller_id uuid primary key references auth.users(id),
  available_xof bigint not null default 0 check (available_xof >= 0),
  pending_xof bigint not null default 0 check (pending_xof >= 0),
  updated_at timestamptz not null default now()
);

create table if not exists public.ng_wallet_transactions (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references auth.users(id),
  payment_intent_id uuid references public.ng_payment_intents(id),
  withdrawal_id uuid,
  type text not null check (type in ('sale_credit','withdrawal_reserve','withdrawal_release','withdrawal_paid','adjustment')),
  amount_xof bigint not null check (amount_xof > 0),
  direction text not null check (direction in ('credit','debit')),
  description text,
  created_at timestamptz not null default now(),
  unique (payment_intent_id, type)
);
create index if not exists ng_wallet_transactions_seller_created_idx
  on public.ng_wallet_transactions(seller_id, created_at desc);

create table if not exists public.ng_withdrawals (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references auth.users(id),
  amount_xof bigint not null check (amount_xof > 0),
  provider text not null,
  phone_e164 text not null,
  status text not null default 'requested' check (status in ('requested','approved','processing','paid','rejected','failed')),
  admin_note text,
  provider_reference text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists ng_withdrawals_seller_created_idx
  on public.ng_withdrawals(seller_id, created_at desc);

create table if not exists public.ng_payment_events (
  event_id text primary key,
  payment_intent_id uuid not null references public.ng_payment_intents(id),
  event_status text not null,
  payload jsonb not null default '{}'::jsonb,
  processed_at timestamptz not null default now()
);

alter table public.ng_payment_intents enable row level security;
alter table public.ng_seller_wallets enable row level security;
alter table public.ng_wallet_transactions enable row level security;
alter table public.ng_withdrawals enable row level security;
alter table public.ng_payment_events enable row level security;

drop policy if exists ng_payment_buyer_read on public.ng_payment_intents;
create policy ng_payment_buyer_read on public.ng_payment_intents
  for select to authenticated using (buyer_id = auth.uid());
drop policy if exists ng_payment_seller_read on public.ng_payment_intents;
create policy ng_payment_seller_read on public.ng_payment_intents
  for select to authenticated using (seller_id = auth.uid());
drop policy if exists ng_payment_admin_read on public.ng_payment_intents;
create policy ng_payment_admin_read on public.ng_payment_intents
  for select to authenticated using (public.has_role('admin'));

drop policy if exists ng_wallet_owner_read on public.ng_seller_wallets;
create policy ng_wallet_owner_read on public.ng_seller_wallets
  for select to authenticated using (seller_id = auth.uid());
drop policy if exists ng_wallet_admin_read on public.ng_seller_wallets;
create policy ng_wallet_admin_read on public.ng_seller_wallets
  for select to authenticated using (public.has_role('admin'));

drop policy if exists ng_ledger_owner_read on public.ng_wallet_transactions;
create policy ng_ledger_owner_read on public.ng_wallet_transactions
  for select to authenticated using (seller_id = auth.uid());
drop policy if exists ng_ledger_admin_read on public.ng_wallet_transactions;
create policy ng_ledger_admin_read on public.ng_wallet_transactions
  for select to authenticated using (public.has_role('admin'));

drop policy if exists ng_withdrawal_owner_read on public.ng_withdrawals;
create policy ng_withdrawal_owner_read on public.ng_withdrawals
  for select to authenticated using (seller_id = auth.uid());
drop policy if exists ng_withdrawal_admin_read on public.ng_withdrawals;
create policy ng_withdrawal_admin_read on public.ng_withdrawals
  for select to authenticated using (public.has_role('admin'));

-- Les événements sont réservés au backend service_role : aucune policy client.
-- Le backend utilise service_role uniquement dans les Edge Functions.

create or replace function public.ng_create_payment_intent(
  p_buyer_id uuid, p_order_id text, p_seller_id uuid, p_amount_xof bigint,
  p_provider text, p_phone_e164 text default null
) returns public.ng_payment_intents
language plpgsql security definer set search_path = public, pg_temp
as $$
declare
  v_row public.ng_payment_intents;
  v_rate numeric(5,4) := 0.3000;
  v_commission bigint;
begin
  if auth.uid() is null or auth.uid() <> p_buyer_id then
    raise exception 'Authentification acheteur requise' using errcode = '42501';
  end if;
  if p_amount_xof is null or p_amount_xof <= 0 or p_amount_xof > 1000000000 then
    raise exception 'Montant invalide';
  end if;
  if p_provider not in ('mobile_money','card') then raise exception 'Prestataire invalide'; end if;
  if p_buyer_id = p_seller_id then raise exception 'Auto-achat interdit'; end if;
  v_commission := round(p_amount_xof * v_rate);

  insert into public.ng_payment_intents(
    buyer_id,seller_id,order_id,amount_xof,commission_rate,commission_xof,
    seller_net_xof,provider,phone_e164,status
  ) values (
    p_buyer_id,p_seller_id,p_order_id,p_amount_xof,v_rate,v_commission,
    p_amount_xof-v_commission,p_provider,p_phone_e164,'pending'
  ) returning * into v_row;
  return v_row;
end;
$$;
revoke all on function public.ng_create_payment_intent(uuid,text,uuid,bigint,text,text) from public;
grant execute on function public.ng_create_payment_intent(uuid,text,uuid,bigint,text,text) to authenticated;

create or replace function public.ng_apply_payment_event(
  p_event_id text, p_payment_intent_id uuid, p_provider_reference text,
  p_event_status text, p_payload jsonb
) returns void
language plpgsql security definer set search_path = public, pg_temp
as $$
declare
  v_intent public.ng_payment_intents;
begin
  if p_event_status not in ('paid','failed','cancelled','pending') then raise exception 'Statut webhook invalide'; end if;
  insert into public.ng_payment_events(event_id,payment_intent_id,event_status,payload)
  values (p_event_id,p_payment_intent_id,p_event_status,coalesce(p_payload,'{}'::jsonb))
  on conflict (event_id) do nothing;
  if not found then return; end if;

  select * into v_intent from public.ng_payment_intents
  where id = p_payment_intent_id for update;
  if not found then raise exception 'Paiement introuvable'; end if;
  if v_intent.status = 'paid' then return; end if;

  update public.ng_payment_intents
  set status = p_event_status,
      provider_reference = coalesce(p_provider_reference,provider_reference),
      paid_at = case when p_event_status='paid' then now() else paid_at end,
      updated_at = now()
  where id = p_payment_intent_id;

  if p_event_status = 'paid' then
    insert into public.ng_seller_wallets(seller_id,available_xof,pending_xof)
    values (v_intent.seller_id,0,v_intent.seller_net_xof)
    on conflict (seller_id) do update
      set pending_xof = public.ng_seller_wallets.pending_xof + excluded.pending_xof,
          updated_at = now();
    insert into public.ng_wallet_transactions(
      seller_id,payment_intent_id,type,amount_xof,direction,description
    ) values (
      v_intent.seller_id,v_intent.id,'sale_credit',v_intent.seller_net_xof,
      'credit','Vente confirmée — montant vendeur en attente'
    ) on conflict (payment_intent_id,type) do nothing;
  end if;
end;
$$;
revoke all on function public.ng_apply_payment_event(text,uuid,text,text,jsonb) from public, anon, authenticated;
grant execute on function public.ng_apply_payment_event(text,uuid,text,text,jsonb) to service_role;

commit;
