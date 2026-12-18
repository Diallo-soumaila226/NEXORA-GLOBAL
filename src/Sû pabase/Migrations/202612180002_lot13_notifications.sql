-- LOT 13 : Notifications NEXORA GLOBAL
-- Vérifier le type de auth.users et le schéma avant exécution.
create table if not exists public.user_notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 180),
  message text not null check (char_length(message) between 1 and 2000),
  type text not null default 'info' check (type in ('info','success','warning','danger')),
  entity_type text,
  entity_id uuid,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists user_notifications_user_created_idx
  on public.user_notifications(user_id, created_at desc);
create index if not exists user_notifications_unread_idx
  on public.user_notifications(user_id, is_read) where is_read = false;
alter table public.user_notifications enable row level security;

drop policy if exists "Users read own notifications" on public.user_notifications;
create policy "Users read own notifications" on public.user_notifications
  for select to authenticated using (auth.uid() = user_id);
drop policy if exists "Users update own notifications" on public.user_notifications;
create policy "Users update own notifications" on public.user_notifications
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "Users delete own notifications" on public.user_notifications;
create policy "Users delete own notifications" on public.user_notifications
  for delete to authenticated using (auth.uid() = user_id);

-- Pas d'INSERT frontend : créer les notifications depuis une Edge Function ou un serveur
-- de confiance. Ne jamais exposer la clé Supabase service_role dans le navigateur.
