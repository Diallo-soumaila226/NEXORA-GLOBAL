-- NEXORA GLOBAL / LOT 9 — avis et évaluations
-- Dépend de LOT 5 (public.has_role('admin')) et LOT 6 (ng_payment_intents).
-- IMPORTANT : LOT 6 fourni ne contient pas de table de commandes ni de product_id.
-- L'éligibilité est donc vérifiée par un paiement réellement marqué paid.
begin;

create table if not exists public.ng_reviews (
  id uuid primary key default gen_random_uuid(),
  buyer_id uuid not null references auth.users(id) on delete restrict,
  payment_intent_id uuid not null references public.ng_payment_intents(id) on delete restrict,
  order_id text not null,
  seller_id uuid not null references auth.users(id) on delete restrict,
  target_type text not null check (target_type in ('product','seller')),
  product_id text,
  rating smallint not null check (rating between 1 and 5),
  title text,
  comment text not null check (char_length(trim(comment)) between 5 and 3000),
  photo_urls text[] not null default '{}',
  status text not null default 'pending'
    check (status in ('pending','published','rejected','hidden')),
  moderation_note text,
  moderated_by uuid references auth.users(id),
  moderated_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint ng_reviews_product_target_check
    check ((target_type = 'product' and product_id is not null and length(trim(product_id)) > 0)
        or (target_type = 'seller' and product_id is null))
);

create unique index if not exists ng_reviews_unique_target_per_payment
  on public.ng_reviews(payment_intent_id, buyer_id, target_type, coalesce(product_id, ''))
;
create index if not exists ng_reviews_seller_public_idx
  on public.ng_reviews(seller_id, created_at desc) where status = 'published';
create index if not exists ng_reviews_product_public_idx
  on public.ng_reviews(product_id, created_at desc)
  where status = 'published' and target_type = 'product';
create index if not exists ng_reviews_buyer_idx
  on public.ng_reviews(buyer_id, created_at desc);

alter table public.ng_reviews enable row level security;

drop policy if exists ng_reviews_public_read on public.ng_reviews;
create policy ng_reviews_public_read on public.ng_reviews
  for select to anon, authenticated using (status = 'published');

drop policy if exists ng_reviews_owner_read on public.ng_reviews;
create policy ng_reviews_owner_read on public.ng_reviews
  for select to authenticated using (buyer_id = auth.uid());

drop policy if exists ng_reviews_admin_read on public.ng_reviews;
create policy ng_reviews_admin_read on public.ng_reviews
  for select to authenticated using (public.has_role('admin'));

-- Pas d'INSERT/UPDATE/DELETE direct depuis le navigateur : écriture via RPC contrôlée.

create or replace function public.ng_submit_review(
  p_payment_intent_id uuid,
  p_target_type text,
  p_rating smallint,
  p_comment text,
  p_product_id text default null,
  p_title text default null,
  p_photo_urls text[] default '{}'
) returns public.ng_reviews
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_buyer uuid := auth.uid();
  v_payment public.ng_payment_intents%rowtype;
  v_review public.ng_reviews%rowtype;
begin
  if v_buyer is null then
    raise exception 'Authentification requise' using errcode = '42501';
  end if;
  if p_target_type not in ('product','seller') then
    raise exception 'Type d’avis invalide';
  end if;
  if p_rating < 1 or p_rating > 5 then raise exception 'La note doit être entre 1 et 5'; end if;
  if char_length(trim(coalesce(p_comment,''))) < 5
     or char_length(trim(p_comment)) > 3000 then
    raise exception 'Le commentaire doit contenir entre 5 et 3000 caractères';
  end if;
  if coalesce(array_length(p_photo_urls,1),0) > 5 then
    raise exception 'Maximum 5 photos par avis';
  end if;

  select * into v_payment
  from public.ng_payment_intents
  where id = p_payment_intent_id
  for share;

  if not found or v_payment.buyer_id <> v_buyer or v_payment.status <> 'paid' then
    raise exception 'Un paiement confirmé de votre compte est requis' using errcode = '42501';
  end if;
  if p_target_type = 'product' and
     (p_product_id is null or length(trim(p_product_id)) = 0) then
    raise exception 'Identifiant produit requis';
  end if;
  if p_target_type = 'seller' then p_product_id := null; end if;

  insert into public.ng_reviews(
    buyer_id,payment_intent_id,order_id,seller_id,target_type,product_id,
    rating,title,comment,photo_urls
  ) values (
    v_buyer,v_payment.id,v_payment.order_id,v_payment.seller_id,p_target_type,
    p_product_id,p_rating,nullif(trim(p_title),''),trim(p_comment),
    coalesce(p_photo_urls,'{}')
  ) returning * into v_review;

  return v_review;
exception
  when unique_violation then
    raise exception 'Un avis existe déjà pour cette cible et ce paiement';
end;
$$;

revoke all on function public.ng_submit_review(uuid,text,smallint,text,text,text,text[]) from public, anon;
grant execute on function public.ng_submit_review(uuid,text,smallint,text,text,text,text[]) to authenticated;

create or replace function public.ng_admin_moderate_review(
  p_review_id uuid,
  p_status text,
  p_note text default null
) returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if auth.uid() is null or not public.has_role('admin') then
    raise exception 'Accès administrateur requis' using errcode = '42501';
  end if;
  if p_status not in ('published','rejected','hidden') then
    raise exception 'Décision de modération invalide';
  end if;
  update public.ng_reviews
  set status = p_status,
      moderation_note = nullif(trim(p_note),''),
      moderated_by = auth.uid(),
      moderated_at = now(),
      updated_at = now()
  where id = p_review_id and status in ('pending','published');
  if not found then raise exception 'Avis introuvable ou déjà traité'; end if;
end;
$$;

revoke all on function public.ng_admin_moderate_review(uuid,text,text) from public, anon;
grant execute on function public.ng_admin_moderate_review(uuid,text,text) to authenticated;

commit;
