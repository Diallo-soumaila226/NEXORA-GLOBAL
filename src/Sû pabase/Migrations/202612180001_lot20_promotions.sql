-- NEXORA GLOBAL / LOT 20
-- Requires public.has_role('admin') from the project's roles migration.
-- Apply after the roles migration. Test in staging before production.

create table if not exists public.ng_promotions (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code = upper(code) and code ~ '^[A-Z0-9_-]{3,40}$'),
  description text,
  discount_type text not null check (discount_type in ('percent','fixed')),
  discount_value numeric(12,2) not null check (discount_value > 0),
  minimum_amount numeric(12,2) not null default 0 check (minimum_amount >= 0),
  max_uses integer check (max_uses is null or max_uses > 0),
  uses_count integer not null default 0 check (uses_count >= 0),
  starts_at timestamptz not null default now(),
  ends_at timestamptz,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint ng_promotions_dates_check check (ends_at is null or ends_at > starts_at),
  constraint ng_promotions_percent_check check (discount_type <> 'percent' or discount_value <= 100)
);

create table if not exists public.ng_promotion_uses (
  id uuid primary key default gen_random_uuid(),
  promotion_id uuid not null references public.ng_promotions(id) on delete restrict,
  user_id uuid references auth.users(id) on delete set null,
  order_id uuid,
  used_at timestamptz not null default now()
);

create index if not exists ng_promotions_active_dates_idx
  on public.ng_promotions (is_active, starts_at, ends_at);
create index if not exists ng_promotion_uses_promotion_idx
  on public.ng_promotion_uses (promotion_id);
create unique index if not exists ng_promotion_uses_order_unique_idx
  on public.ng_promotion_uses (order_id) where order_id is not null;

alter table public.ng_promotions enable row level security;
alter table public.ng_promotion_uses enable row level security;

drop policy if exists "ng_promotions_admin_select" on public.ng_promotions;
create policy "ng_promotions_admin_select" on public.ng_promotions for select to authenticated
using (public.has_role('admin'));
drop policy if exists "ng_promotions_admin_insert" on public.ng_promotions;
create policy "ng_promotions_admin_insert" on public.ng_promotions for insert to authenticated
with check (public.has_role('admin'));
drop policy if exists "ng_promotions_admin_update" on public.ng_promotions;
create policy "ng_promotions_admin_update" on public.ng_promotions for update to authenticated
using (public.has_role('admin')) with check (public.has_role('admin'));
drop policy if exists "ng_promotions_admin_delete" on public.ng_promotions;
create policy "ng_promotions_admin_delete" on public.ng_promotions for delete to authenticated
using (public.has_role('admin'));

drop policy if exists "ng_promotion_uses_admin_select" on public.ng_promotion_uses;
create policy "ng_promotion_uses_admin_select" on public.ng_promotion_uses for select to authenticated
using (public.has_role('admin'));

-- Public banner endpoint exposes only currently valid, active promotion details.
-- It does not expose usage counters or inactive/future/expired promotions.
create or replace function public.ng_list_active_promotions()
returns table (
  id uuid, code text, description text, discount_type text,
  discount_value numeric, minimum_amount numeric, starts_at timestamptz, ends_at timestamptz
)
language sql stable security definer set search_path = public
as $$
  select p.id, p.code, p.description, p.discount_type, p.discount_value,
         p.minimum_amount, p.starts_at, p.ends_at
  from public.ng_promotions p
  where p.is_active and p.starts_at <= now()
    and (p.ends_at is null or p.ends_at >= now())
    and (p.max_uses is null or p.uses_count < p.max_uses)
  order by p.created_at desc
  limit 10;
$$;
revoke all on function public.ng_list_active_promotions() from public;
grant execute on function public.ng_list_active_promotions() to anon, authenticated;

-- This RPC returns a preview only; never trust the client-supplied amount
-- when creating/charging an order. The backend must recalculate the discount.
create or replace function public.ng_validate_coupon(p_code text, p_order_amount numeric)
returns jsonb language plpgsql security definer set search_path = public
as $$
declare p public.ng_promotions%rowtype; discount numeric(12,2); amount numeric(12,2);
begin
  amount := coalesce(p_order_amount, 0);
  if p_code is null or length(trim(p_code)) = 0 or amount < 0 then
    return jsonb_build_object('valid',false,'message','Code ou montant invalide.');
  end if;
  select * into p from public.ng_promotions
  where code = upper(trim(p_code)) limit 1;
  if not found or not p.is_active then
    return jsonb_build_object('valid',false,'message','Code inconnu ou désactivé.');
  end if;
  if now() < p.starts_at or (p.ends_at is not null and now() > p.ends_at) then
    return jsonb_build_object('valid',false,'message','Ce code est hors période de validité.');
  end if;
  if p.max_uses is not null and p.uses_count >= p.max_uses then
    return jsonb_build_object('valid',false,'message','Ce code a atteint sa limite d’utilisation.');
  end if;
  if amount < p.minimum_amount then
    return jsonb_build_object('valid',false,'message','Le montant minimum de commande n’est pas atteint.');
  end if;
  discount := case when p.discount_type = 'percent'
    then round(amount * p.discount_value / 100, 2)
    else p.discount_value end;
  discount := least(greatest(discount, 0), amount);
  return jsonb_build_object(
    'valid',true,'promotion_id',p.id,'code',p.code,
    'discount',discount,'discount_type',p.discount_type,
    'discount_value',p.discount_value
  );
end;
$$;
revoke all on function public.ng_validate_coupon(text,numeric) from public;
grant execute on function public.ng_validate_coupon(text,numeric) to anon, authenticated;

-- Consumption is deliberately restricted to the trusted server/service role.
-- Do not call this from React/browser code. Invoke only after an order is
-- committed, ideally in the same database transaction as order creation.
create or replace function public.ng_record_coupon_use(p_promotion_id uuid, p_order_id uuid default null)
returns jsonb language plpgsql security definer set search_path = public
as $$
declare p public.ng_promotions%rowtype;
begin
  if p_order_id is not null and exists (
    select 1 from public.ng_promotion_uses where order_id = p_order_id
  ) then
    return jsonb_build_object('success',false,'message','Cette commande possède déjà une utilisation de coupon.');
  end if;

  update public.ng_promotions
  set uses_count = uses_count + 1, updated_at = now()
  where id = p_promotion_id and is_active
    and (max_uses is null or uses_count < max_uses)
    and starts_at <= now() and (ends_at is null or ends_at >= now())
  returning * into p;

  if not found then
    return jsonb_build_object('success',false,'message','Promotion indisponible ou limite atteinte.');
  end if;

  insert into public.ng_promotion_uses(promotion_id,user_id,order_id)
  values (p.id, auth.uid(), p_order_id);

  return jsonb_build_object('success',true,'uses_count',p.uses_count);
end;
$$;
revoke all on function public.ng_record_coupon_use(uuid,uuid) from public, anon, authenticated;
grant execute on function public.ng_record_coupon_use(uuid,uuid) to service_role;

grant select, insert, update, delete on public.ng_promotions to authenticated;
grant select on public.ng_promotion_uses to authenticated;
