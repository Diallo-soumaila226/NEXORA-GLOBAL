-- NEXORA GLOBAL / LOT 17 — notifications et préférences
begin;

create table if not exists public.ng_notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  target_role text,
  type text not null default 'info' check (type in ('info','orders','sales','payments','products','system','success','warning')),
  title text not null,
  message text not null,
  link text,
  metadata jsonb not null default '{}'::jsonb,
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists ng_notifications_user_created_idx
  on public.ng_notifications(user_id, created_at desc);
create index if not exists ng_notifications_unread_idx
  on public.ng_notifications(user_id) where read_at is null;

alter table public.ng_notifications enable row level security;
drop policy if exists ng_notifications_read_own on public.ng_notifications;
create policy ng_notifications_read_own on public.ng_notifications
  for select to authenticated using (user_id = auth.uid());
drop policy if exists ng_notifications_update_own on public.ng_notifications;
create policy ng_notifications_update_own on public.ng_notifications
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- L'insertion est réservée au serveur/service role ou à des fonctions RPC sécurisées.
-- Ne créez jamais de politique INSERT publique pour les utilisateurs.
create table if not exists public.ng_notification_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  preferences jsonb not null default
    '{"orders":true,"sales":true,"payments":true,"products":true,"system":true}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.ng_notification_preferences enable row level security;
drop policy if exists ng_notification_preferences_read_own on public.ng_notification_preferences;
create policy ng_notification_preferences_read_own on public.ng_notification_preferences
  for select to authenticated using (user_id = auth.uid());
drop policy if exists ng_notification_preferences_insert_own on public.ng_notification_preferences;
create policy ng_notification_preferences_insert_own on public.ng_notification_preferences
  for insert to authenticated with check (user_id = auth.uid());
drop policy if exists ng_notification_preferences_update_own on public.ng_notification_preferences;
create policy ng_notification_preferences_update_own on public.ng_notification_preferences
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Realtime: activer ng_notifications dans la publication supabase_realtime
-- depuis le tableau de bord Supabase si les mises à jour en direct sont souhaitées.

commit;
