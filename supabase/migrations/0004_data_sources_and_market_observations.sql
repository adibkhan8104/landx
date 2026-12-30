-- LANDX Migration 0004: Provenance-First Data Sources, Market Observations & CSV Import Jobs

CREATE TABLE IF NOT EXISTS public.price_sources (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  name text NOT NULL,
  source_category text NOT NULL,
  official_url text,
  geographic_coverage text NOT NULL,
  access_method text NOT NULL,
  api_availability text NOT NULL,
  license_restrictions text NOT NULL,
  update_frequency text NOT NULL,
  limitations text NOT NULL,
  is_permitted_for_live_index boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.data_import_jobs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source_id uuid NOT NULL REFERENCES public.price_sources(id) ON DELETE RESTRICT,
  imported_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  file_name text NOT NULL,
  total_rows integer NOT NULL DEFAULT 0 CHECK (total_rows >= 0),
  accepted_rows integer NOT NULL DEFAULT 0 CHECK (accepted_rows >= 0),
  rejected_rows integer NOT NULL DEFAULT 0 CHECK (rejected_rows >= 0),
  validation_errors jsonb NOT NULL DEFAULT '[]'::jsonb,
  status text NOT NULL DEFAULT 'pending_review' CHECK (
    status IN ('pending_review', 'approved', 'partially_approved', 'rejected')
  ),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.market_observations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  geo_node_id uuid NOT NULL REFERENCES public.geo_nodes(id) ON DELETE RESTRICT,
  project_id uuid REFERENCES public.projects_buildings(id) ON DELETE SET NULL,
  source_id uuid NOT NULL REFERENCES public.price_sources(id) ON DELETE RESTRICT,
  import_job_id uuid REFERENCES public.data_import_jobs(id) ON DELETE SET NULL,
  observation_date date NOT NULL,
  collection_date date NOT NULL DEFAULT CURRENT_DATE,
  location_level public.location_level NOT NULL,
  property_category public.property_category NOT NULL,
  price_type public.price_type NOT NULL,
  area_basis public.area_basis NOT NULL,
  price_per_sqft_inr numeric(12, 2) CHECK (price_per_sqft_inr IS NULL OR price_per_sqft_inr > 0),
  monthly_rent_per_sqft_inr numeric(10, 2) CHECK (monthly_rent_per_sqft_inr IS NULL OR monthly_rent_per_sqft_inr > 0),
  sample_count integer NOT NULL DEFAULT 1 CHECK (sample_count >= 1),
  verification_status public.verification_status NOT NULL DEFAULT 'pending',
  confidence_level public.confidence_level NOT NULL DEFAULT 'Low',
  is_synthetic_demo boolean NOT NULL DEFAULT false,
  notes text,
  reviewed_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  reviewed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT chk_synthetic_type_consistency CHECK (
    (price_type = 'synthetic_demo' AND is_synthetic_demo = true)
    OR (price_type <> 'synthetic_demo' AND is_synthetic_demo = false)
  ),
  CONSTRAINT chk_at_least_one_metric CHECK (
    price_per_sqft_inr IS NOT NULL OR monthly_rent_per_sqft_inr IS NOT NULL
  )
);

CREATE INDEX IF NOT EXISTS idx_obs_geo_cat_type_date
  ON public.market_observations(geo_node_id, property_category, price_type, observation_date);

-- Strict view excluding synthetic_demo and unverified rows from live analytical series
CREATE OR REPLACE VIEW public.v_verified_locality_observations AS
SELECT
  o.id,
  o.geo_node_id,
  g.slug AS geo_slug,
  g.name AS geo_name,
  o.project_id,
  s.code AS source_code,
  s.name AS source_name,
  o.observation_date,
  o.collection_date,
  o.location_level,
  o.property_category,
  o.price_type,
  o.area_basis,
  o.price_per_sqft_inr,
  o.monthly_rent_per_sqft_inr,
  o.sample_count,
  o.confidence_level
FROM public.market_observations o
JOIN public.geo_nodes g ON g.id = o.geo_node_id
JOIN public.price_sources s ON s.id = o.source_id
WHERE o.verification_status = 'verified'
  AND o.is_synthetic_demo = false
  AND o.price_type <> 'synthetic_demo';
