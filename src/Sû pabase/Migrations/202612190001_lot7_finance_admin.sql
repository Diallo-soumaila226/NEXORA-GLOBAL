-- NEXORA GLOBAL / LOT 7 — administration financière et retraits manuels
-- Dépend des migrations LOT 5 et LOT 6.
begin;

-- Valeur par défaut de commission pour les nouvelles intentions.
-- Les intentions historiques conservent leur commission enregistrée.
alter table public.ng_payment_intents
  alter column commission_rate set default 0.3000;

-- Journal des décisions administratives.
create table if not exists public.ng_finance_audit (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid not null references auth.users(id),
  withdrawal_id uuid references public.ng_withdrawals(id),
  action text not null check (action in ('approve','reject','start_processing','mark_paid','mark_failed')),
  previous_status text,
  new_status text not null,
  note text,
  provider_reference text,
  created_at timestamptz not null default now()
);
alter table public.ng_finance_audit enable row level security;

drop policy if exists ng_finance_audit_admin_read on public.ng_finance_audit;
create policy ng_finance_audit_admin_read on public.ng_finance_audit
  for select to authenticated using (public.has_role('admin'));

-- Les administrateurs peuvent consulter les données globales, sans droits d'écriture directs.
drop policy if exists ng_admin_read_payments on public.ng_payment_intents;
create policy ng_admin_read_payments on public.ng_payment_intents
  for select to authenticated using (public.has_role('admin'));

drop policy if exists ng_admin_read_wallets on public.ng_seller_wallets;
create policy ng_admin_read_wallets on public.ng_seller_wallets
  for select to authenticated using (public.has_role('admin'));

drop policy if exists ng_admin_read_ledger on public.ng_wallet_transactions;
create policy ng_admin_read_ledger on public.ng_wallet_transactions
  for select to authenticated using (public.has_role('admin'));

drop policy if exists ng_admin_read_withdrawals on public.ng_withdrawals;
create policy ng_admin_read_withdrawals on public.ng_withdrawals
  for select to authenticated using (public.has_role('admin'));

create or replace function public.ng_admin_transition_withdrawal(
  p_withdrawal_id uuid,
  p_action text,
  p_note text default null,
  p_provider_reference text default null
) returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_admin uuid := auth.uid();
  v_row public.ng_withdrawals%rowtype;
  v_next text;
begin
  if v_admin is null or not public.has_role('admin') then
    raise exception 'Accès administrateur requis' using errcode = '42501';
  end if;

  select * into v_row
  from public.ng_withdrawals
  where id = p_withdrawal_id
  for update;

  if not found then raise exception 'Demande de retrait introuvable'; end if;

  case p_action
    when 'approve' then
      if v_row.status <> 'requested' then raise exception 'Seule une demande en attente peut être approuvée'; end if;
      v_next := 'approved';
    when 'reject' then
      if v_row.status <> 'requested' then raise exception 'Seule une demande en attente peut être rejetée'; end if;
      v_next := 'rejected';
    when 'start_processing' then
      if v_row.status <> 'approved' then raise exception 'La demande doit être approuvée avant traitement'; end if;
      v_next := 'processing';
    when 'mark_paid' then
      if v_row.status <> 'processing' then raise exception 'La demande doit être en cours de traitement'; end if;
      if coalesce(trim(p_provider_reference), '') = '' then
        raise exception 'La référence de transfert est obligatoire';
      end if;
      v_next := 'paid';
    when 'mark_failed' then
      if v_row.status <> 'processing' then raise exception 'Seule une demande en cours peut échouer'; end if;
      v_next := 'failed';
    else
      raise exception 'Action administrative inconnue';
  end case;

  update public.ng_withdrawals
  set status = v_next,
      admin_note = coalesce(nullif(trim(p_note), ''), admin_note),
      provider_reference = case when p_action = 'mark_paid' then trim(p_provider_reference) else provider_reference end,
      updated_at = now()
  where id = v_row.id;

  -- Le montant a été réservé/débité lors de la demande (LOT 6).
  -- Un rejet ou un échec le restitue une seule fois, dans la même transaction.
  if p_action in ('reject','mark_failed') then
    update public.ng_seller_wallets
    set available_xof = available_xof + v_row.amount_xof,
        updated_at = now()
    where seller_id = v_row.seller_id;

    insert into public.ng_wallet_transactions
      (seller_id, withdrawal_id, kind, amount_xof, status, description)
    values
      (v_row.seller_id, v_row.id, 'withdrawal_reversal', v_row.amount_xof, 'posted',
       case when p_action = 'reject' then 'Restitution après rejet administratif'
            else 'Restitution après échec du transfert' end);
  end if;

  insert into public.ng_finance_audit
    (admin_id, withdrawal_id, action, previous_status, new_status, note, provider_reference)
  values
    (v_admin, v_row.id, p_action, v_row.status, v_next, p_note,
     case when p_action = 'mark_paid' then trim(p_provider_reference) else null end);
end;
$$;

revoke all on function public.ng_admin_transition_withdrawal(uuid,text,text,text) from public, anon;
grant execute on function public.ng_admin_transition_withdrawal(uuid,text,text,text) to authenticated;

commit;
