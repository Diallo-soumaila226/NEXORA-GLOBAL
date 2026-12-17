-- LOT 5: role-based access foundation for Supabase.
-- Roles are assigned only by trusted server/admin tooling, never by the browser client.

create table if not exists public.user_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('admin', 'manager', 'user')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.user_roles enable row level security;

-- A signed-in user may read their own role only.
drop policy if exists "Users can read their own role" on public.user_roles;
create policy "Users can read their own role"
  on public.user_roles for select
  to authenticated
  using (auth.uid() = user_id);

-- Intentionally no INSERT/UPDATE/DELETE policy for authenticated users.
-- Assign roles from a trusted backend using the Supabase service-role key.
-- NEVER expose the service-role key in a browser application.

create or replace function public.has_role(required_role text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.user_roles ur
    where ur.user_id = (select auth.uid())
      and ur.role = required_role
  );
$$;

revoke all on function public.has_role(text) from public;
grant execute on function public.has_role(text) to authenticated;

-- Example policy for a future protected table:
-- create policy "Admins can manage records" on public.example_table
--   for all to authenticated
--   using (public.has_role('admin'))
--   with check (public.has_role('admin'));
