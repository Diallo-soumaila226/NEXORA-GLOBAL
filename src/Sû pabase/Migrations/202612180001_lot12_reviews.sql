-- LOT 12 : avis et signalements. Vérifier le type réel de products.id avant exécution.
create table if not exists public.product_reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null,
  seller_id uuid,
  user_id uuid not null references auth.users(id) on delete cascade,
  rating smallint not null check (rating between 1 and 5),
  title varchar(120) not null default '',
  comment varchar(2000) not null,
  status text not null default 'pending' check (status in ('pending','approved','rejected','hidden')),
  moderation_note varchar(500) not null default '',
  moderated_by uuid references auth.users(id),
  moderated_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists product_reviews_product_status_idx
  on public.product_reviews(product_id,status,created_at desc);

create table if not exists public.review_reports (
  id uuid primary key default gen_random_uuid(),
  review_id uuid not null references public.product_reviews(id) on delete cascade,
  reporter_id uuid not null references auth.users(id) on delete cascade,
  reason varchar(500) not null,
  status text not null default 'open' check (status in ('open','reviewed','dismissed')),
  created_at timestamptz not null default now(),
  unique(review_id,reporter_id)
);

alter table public.product_reviews enable row level security;
alter table public.review_reports enable row level security;

create policy "Public reads approved reviews" on public.product_reviews
  for select using (status = 'approved');
create policy "Users submit own pending reviews" on public.product_reviews
  for insert to authenticated with check (auth.uid() = user_id and status = 'pending');
create policy "Users submit own review reports" on public.review_reports
  for insert to authenticated with check (auth.uid() = reporter_id);

-- IMPORTANT : ajoutez une politique SELECT/UPDATE réservée aux admins selon
-- le mécanisme de rôle déjà utilisé par NEXORA GLOBAL avant d'activer la modération.
