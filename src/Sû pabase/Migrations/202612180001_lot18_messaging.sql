-- LOT 18 — NEXORA GLOBAL : messagerie interne
create table if not exists public.ng_conversations (
  id uuid primary key default gen_random_uuid(),
  subject text not null default 'Nouvelle conversation',
  created_by uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.ng_conversation_members (
  conversation_id uuid not null references public.ng_conversations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (conversation_id, user_id)
);
create table if not exists public.ng_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.ng_conversations(id) on delete cascade,
  sender_id uuid not null references auth.users(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 5000),
  created_at timestamptz not null default now(),
  read_at timestamptz
);
create table if not exists public.ng_message_reports (
  id uuid primary key default gen_random_uuid(),
  message_id uuid not null references public.ng_messages(id) on delete cascade,
  reporter_id uuid not null references auth.users(id) on delete cascade,
  reason text not null check (char_length(reason) between 1 and 500),
  status text not null default 'pending' check (status in ('pending','reviewed','dismissed','action_taken')),
  created_at timestamptz not null default now()
);
create index if not exists ng_messages_conversation_created_idx on public.ng_messages(conversation_id, created_at);
create index if not exists ng_reports_status_created_idx on public.ng_message_reports(status, created_at desc);

create or replace function public.ng_is_conversation_member(target uuid)
returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.ng_conversation_members m where m.conversation_id = target and m.user_id = auth.uid()) $$;

alter table public.ng_conversations enable row level security;
alter table public.ng_conversation_members enable row level security;
alter table public.ng_messages enable row level security;
alter table public.ng_message_reports enable row level security;

drop policy if exists ng_conversations_member_select on public.ng_conversations;
create policy ng_conversations_member_select on public.ng_conversations for select to authenticated using (public.ng_is_conversation_member(id));
drop policy if exists ng_conversations_creator_insert on public.ng_conversations;
create policy ng_conversations_creator_insert on public.ng_conversations for insert to authenticated with check (created_by = auth.uid());
drop policy if exists ng_members_member_select on public.ng_conversation_members;
create policy ng_members_member_select on public.ng_conversation_members for select to authenticated using (public.ng_is_conversation_member(conversation_id));
drop policy if exists ng_members_creator_insert on public.ng_conversation_members;
create policy ng_members_creator_insert on public.ng_conversation_members for insert to authenticated with check (user_id = auth.uid() or exists (select 1 from public.ng_conversations c where c.id = conversation_id and c.created_by = auth.uid()));
drop policy if exists ng_messages_member_select on public.ng_messages;
create policy ng_messages_member_select on public.ng_messages for select to authenticated using (public.ng_is_conversation_member(conversation_id));
drop policy if exists ng_messages_member_insert on public.ng_messages;
create policy ng_messages_member_insert on public.ng_messages for insert to authenticated with check (sender_id = auth.uid() and public.ng_is_conversation_member(conversation_id));
drop policy if exists ng_messages_member_update_read on public.ng_messages;
create policy ng_messages_member_update_read on public.ng_messages for update to authenticated using (public.ng_is_conversation_member(conversation_id) and sender_id <> auth.uid()) with check (public.ng_is_conversation_member(conversation_id) and sender_id <> auth.uid());
drop policy if exists ng_reports_member_insert on public.ng_message_reports;
create policy ng_reports_member_insert on public.ng_message_reports for insert to authenticated with check (reporter_id = auth.uid() and exists (select 1 from public.ng_messages m where m.id = message_id and public.ng_is_conversation_member(m.conversation_id)));
-- Les lectures et changements de statut des signalements sont réservés à un rôle admin.
-- Adapter la condition à la fonction de rôles réellement installée (ex. public.has_role('admin')).
drop policy if exists ng_reports_admin_select on public.ng_message_reports;
create policy ng_reports_admin_select on public.ng_message_reports for select to authenticated using (coalesce((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false));
drop policy if exists ng_reports_admin_update on public.ng_message_reports;
create policy ng_reports_admin_update on public.ng_message_reports for update to authenticated using (coalesce((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false)) with check (coalesce((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false));
