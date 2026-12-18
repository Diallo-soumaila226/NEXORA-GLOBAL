-- NEXORA GLOBAL - LOT 14 : support client
-- À vérifier avant exécution : les utilisateurs sont identifiés par auth.uid().
create table if not exists public.support_tickets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  subject text not null check (char_length(subject) between 1 and 140),
  category text not null default 'general',
  status text not null default 'open' check (status in ('open','in_progress','closed')),
  priority text not null default 'normal' check (priority in ('low','normal','high','urgent')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.support_messages (
  id uuid primary key default gen_random_uuid(),
  ticket_id uuid not null references public.support_tickets(id) on delete cascade,
  sender_id uuid not null references auth.users(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 5000),
  created_at timestamptz not null default now()
);

create index if not exists support_tickets_user_created_idx
  on public.support_tickets(user_id, created_at desc);
create index if not exists support_messages_ticket_created_idx
  on public.support_messages(ticket_id, created_at asc);

alter table public.support_tickets enable row level security;
alter table public.support_messages enable row level security;

drop policy if exists "support tickets select own" on public.support_tickets;
create policy "support tickets select own" on public.support_tickets
  for select to authenticated using (user_id = auth.uid());

drop policy if exists "support tickets insert own" on public.support_tickets;
create policy "support tickets insert own" on public.support_tickets
  for insert to authenticated with check (user_id = auth.uid());

drop policy if exists "support tickets update own" on public.support_tickets;
create policy "support tickets update own" on public.support_tickets
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "support messages select own ticket" on public.support_messages;
create policy "support messages select own ticket" on public.support_messages
  for select to authenticated using (
    exists (select 1 from public.support_tickets t
      where t.id = ticket_id and t.user_id = auth.uid())
  );

drop policy if exists "support messages insert own ticket" on public.support_messages;
create policy "support messages insert own ticket" on public.support_messages
  for insert to authenticated with check (
    sender_id = auth.uid() and exists (
      select 1 from public.support_tickets t
      where t.id = ticket_id and t.user_id = auth.uid() and t.status <> 'closed'
    )
  );

-- IMPORTANT : ajouter séparément les policies SELECT/UPDATE/INSERT administrateur
-- en réutilisant la table/fonction de rôles réelle de votre projet.
-- Ne pas exposer la clé service_role dans le navigateur.
