-- LANDX Migration 0003: Auth Roles, Buildings/Projects Directory & Privacy-Split Properties

CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY,
  full_name text NOT NULL DEFAULT '',
  email text,
  phone text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.user_roles (
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  role public.app_role NOT NULL DEFAULT 'buyer_investor',
  granted_by uuid,
  granted_at timestamptz NOT NULL DEFAULT now(),
  revoked_at timestamptz,
  PRIMARY KEY (user_id, role)
);

CREATE TABLE IF NOT EXISTS public.projects_buildings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  geo_node_id uuid NOT NULL REFERENCES public.geo_nodes(id) ON DELETE RESTRICT,
  road_id uuid REFERENCES public.geo_roads(id) ON DELETE SET NULL,
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  developer_name text,
  property_category public.property_category NOT NULL,
  rera_registration_no text,
  rera_verification_url text,
  verification_status public.verification_status NOT NULL DEFAULT 'unverified',
  verification_evidence_note text NOT NULL DEFAULT 'No verified RERA certificate attached yet.',
  approx_lat double precision,
  approx_lng double precision,
  geom geometry(Point, 4326),
  specs jsonb NOT NULL DEFAULT '{}'::jsonb,
  is_public_landmark boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_projects_geo_node ON public.projects_buildings(geo_node_id);

CREATE TABLE IF NOT EXISTS public.properties (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  geo_node_id uuid NOT NULL REFERENCES public.geo_nodes(id) ON DELETE RESTRICT,
  project_id uuid REFERENCES public.projects_buildings(id) ON DELETE SET NULL,
  seller_user_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  title text NOT NULL,
  intent public.listing_intent NOT NULL,
  category public.property_category NOT NULL,
  asking_price_inr numeric(16, 2) NOT NULL CHECK (asking_price_inr >= 0),
  monthly_rent_inr numeric(14, 2) CHECK (monthly_rent_inr IS NULL OR monthly_rent_inr >= 0),
  area_value numeric(12, 2) NOT NULL CHECK (area_value > 0),
  area_unit public.area_unit NOT NULL DEFAULT 'sqft',
  area_sqft numeric(12, 2) NOT NULL CHECK (area_sqft > 0),
  area_basis public.area_basis NOT NULL,
  approx_location_label text NOT NULL,
  approx_lat double precision,
  approx_lng double precision,
  seller_type text NOT NULL CHECK (seller_type IN ('owner', 'builder', 'broker')),
  verification_status public.verification_status NOT NULL DEFAULT 'unverified',
  listing_status public.listing_status NOT NULL DEFAULT 'draft',
  is_synthetic_demo boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Sensitive owner details isolated from public properties table
CREATE TABLE IF NOT EXISTS public.property_private_details (
  property_id uuid PRIMARY KEY REFERENCES public.properties(id) ON DELETE CASCADE,
  owner_user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  exact_address text NOT NULL,
  unit_number text,
  exact_lat double precision,
  exact_lng double precision,
  created_at timestamptz NOT NULL DEFAULT now()
);
