-- NEXORA GLOBAL — LOT 10 : DELIVERY & LOGISTICS
-- Supabase / PostgreSQL
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS public.delivery_zones (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  country text NOT NULL DEFAULT 'Burkina Faso',
  city text NOT NULL,
  area text,
  delivery_fee numeric(12,2) NOT NULL DEFAULT 0 CHECK (delivery_fee >= 0),
  estimated_days integer NOT NULL DEFAULT 2 CHECK (estimated_days >= 0),
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.delivery_addresses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  phone text NOT NULL,
  country text NOT NULL DEFAULT 'Burkina Faso',
  city text NOT NULL,
  area text NOT NULL,
  address_details text,
  landmark text,
  latitude double precision,
  longitude double precision,
  is_default boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.deliveries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL UNIQUE,
  customer_id uuid NOT NULL REFERENCES auth.users(id),
  seller_id uuid NOT NULL REFERENCES auth.users(id),
  courier_id uuid REFERENCES auth.users(id),
  address_id uuid REFERENCES public.delivery_addresses(id) ON DELETE SET NULL,
  zone_id uuid REFERENCES public.delivery_zones(id) ON DELETE SET NULL,
  tracking_number text NOT NULL UNIQUE DEFAULT
    ('NG-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 12))),
  delivery_method text NOT NULL DEFAULT 'standard'
    CHECK (delivery_method IN ('standard','express','pickup')),
  status text NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending','confirmed','preparing','ready_for_pickup',
      'picked_up','in_transit','out_for_delivery','delivered','failed',
      'cancelled','returned')),
  delivery_fee numeric(12,2) NOT NULL DEFAULT 0 CHECK (delivery_fee >= 0),
  recipient_name text,
  recipient_phone text,
  estimated_delivery_at timestamptz,
  shipped_at timestamptz,
  delivered_at timestamptz,
  delivery_notes text,
  proof_of_delivery text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.delivery_tracking (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  delivery_id uuid NOT NULL REFERENCES public.deliveries(id) ON DELETE CASCADE,
  status text NOT NULL,
  description text,
  location text,
  latitude double precision,
  longitude double precision,
  updated_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_delivery_customer ON public.deliveries(customer_id);
CREATE INDEX IF NOT EXISTS idx_delivery_seller ON public.deliveries(seller_id);
CREATE INDEX IF NOT EXISTS idx_delivery_courier ON public.deliveries(courier_id);
CREATE INDEX IF NOT EXISTS idx_delivery_status ON public.deliveries(status);
CREATE INDEX IF NOT EXISTS idx_tracking_delivery ON public.delivery_tracking(delivery_id, created_at);
CREATE INDEX IF NOT EXISTS idx_addresses_user ON public.delivery_addresses(user_id);

CREATE OR REPLACE FUNCTION public.delivery_set_updated_at()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS delivery_updated_at ON public.deliveries;
CREATE TRIGGER delivery_updated_at BEFORE UPDATE ON public.deliveries
FOR EACH ROW EXECUTE FUNCTION public.delivery_set_updated_at();

DROP TRIGGER IF EXISTS address_updated_at ON public.delivery_addresses;
CREATE TRIGGER address_updated_at BEFORE UPDATE ON public.delivery_addresses
FOR EACH ROW EXECUTE FUNCTION public.delivery_set_updated_at();

ALTER TABLE public.delivery_zones ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.delivery_addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.deliveries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.delivery_tracking ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Active zones are readable" ON public.delivery_zones;
CREATE POLICY "Active zones are readable" ON public.delivery_zones
FOR SELECT TO anon, authenticated USING (is_active = true);

DROP POLICY IF EXISTS "Users manage own addresses" ON public.delivery_addresses;
CREATE POLICY "Users manage own addresses" ON public.delivery_addresses
FOR ALL TO authenticated USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "Delivery participants can read" ON public.deliveries;
CREATE POLICY "Delivery participants can read" ON public.deliveries
FOR SELECT TO authenticated USING (
  customer_id = auth.uid() OR seller_id = auth.uid() OR courier_id = auth.uid()
  OR (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
);

DROP POLICY IF EXISTS "Tracking participants can read" ON public.delivery_tracking;
CREATE POLICY "Tracking participants can read" ON public.delivery_tracking
FOR SELECT TO authenticated USING (
  EXISTS (
    SELECT 1 FROM public.deliveries d WHERE d.id = delivery_id
    AND (d.customer_id = auth.uid() OR d.seller_id = auth.uid()
      OR d.courier_id = auth.uid()
      OR (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  )
);

-- IMPORTANT:
-- order_id is intentionally not linked by FK until the real orders table
-- and its primary-key type are verified in the existing NEXORA project.
-- Insert/update policies are intentionally not opened to clients. Perform
-- privileged status changes through trusted server-side code / Edge Functions.
