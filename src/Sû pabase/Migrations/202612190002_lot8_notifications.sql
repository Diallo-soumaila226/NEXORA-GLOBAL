-- NEXORA GLOBAL / LOT 8 — Notifications privées et alertes.
-- Dépend du LOT 5 : public.has_role('admin') et des migrations auth existantes.
begin;

create table if not exists public.ng_notifications (
  id uuid primary key default gen_random_uuid(),
  recipient_id uuid not null references auth.users(id) on delete cascade,
  type text not null default 'general'
    check (type in ('general','order','sale','payment','withdrawal','commission','security','system')),
  title text not null check (char_length(title) between 1 and 180),
  message text not null check (char_length(message) between 1 and 2000),
  data jsonb not null default '{}'::jsonb,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists ng_notifications_recipient_created_idx
  on public.ng_notifications (recipient_id, created_at desc);
create index if not exists ng_notifications_unread_idx
  on public.ng_notifications (recipient_id, created_at desc)
  where read_at is null;

alter table public.ng_notifications enable row level security;

drop policy if exists ng_notifications_read_own on public.ng_notifications;
create policy ng_notifications_read_own
  on public.ng_notifications for select to authenticated
  using (recipient_id = auth.uid());

drop policy if exists ng_notifications_update_own on public.ng_notifications;
create policy ng_notifications_update_own
  on public.ng_notifications for update to authenticated
  using (recipient_id = auth.uid())
  with check (recipient_id = auth.uid());

-- Création d'une notification par un administrateur uniquement.
create or replace function public.ng_admin_create_notification(
  p_recipient_id uuid,
  p_type text,
  p_title text,
  p_message text,
  p_data jsonb default '{}'::jsonb
) returns uuid
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_id uuid;
begin
  if auth.uid() is null or not public.has_role('admin') then
    raise exception 'Accès administrateur requis' using errcode = '42501';
  end if;
  if p_recipient_id is null then raise exception 'Destinataire requis'; end if;
  if p_type not in ('general','order','sale','payment','withdrawal','commission','security','system') then
    raise exception 'Type de notification invalide';
  end if;
  insert into public.ng_notifications(recipient_id,type,title,message,data)
  values (p_recipient_id,p_type,p_title,p_message,coalesce(p_data,'{}'::jsonb))
  returning id into v_id;
  return v_id;
end;
$$;

revoke all on function public.ng_admin_create_notification(uuid,text,text,text,jsonb) from public;
grant execute on function public.ng_admin_create_notification(uuid,text,text,text,jsonb) to authenticated;

-- Les administrateurs peuvent consulter le flux global dans leur écran de supervision.
drop policy if exists ng_notifications_admin_read on public.ng_notifications;
create policy ng_notifications_admin_read
  on public.ng_notifications for select to authenticated
  using (public.has_role('admin'));

-- Realtime : ajoute la table à la publication si elle existe déjà.
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (
       select 1 from pg_publication_tables
       where pubname = 'supabase_realtime'
         and schemaname = 'public'
         and tablename = 'ng_notifications'
     ) then
    alter publication supabase_realtime add table public.ng_notifications;
  end if;
end $$;

commit;
