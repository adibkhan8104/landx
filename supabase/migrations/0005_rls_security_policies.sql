-- LANDX Migration 0005: Row Level Security (RLS) & Server-Side Role Guardrails

CREATE OR REPLACE FUNCTION public.auth_has_role(required_role public.app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles ur
    WHERE ur.user_id = auth.uid()
      AND ur.role = required_role
      AND ur.revoked_at IS NULL
  );
$$;

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.geo_nodes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.geo_roads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.geo_connectivity_pois ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects_buildings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.properties ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.property_private_details ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.price_sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.data_import_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.market_observations ENABLE ROW LEVEL SECURITY;

-- Public geographical & source metadata read access
DROP POLICY IF EXISTS "geo_nodes_public_read" ON public.geo_nodes;
CREATE POLICY "geo_nodes_public_read" ON public.geo_nodes FOR SELECT USING (true);

DROP POLICY IF EXISTS "geo_roads_public_read" ON public.geo_roads;
CREATE POLICY "geo_roads_public_read" ON public.geo_roads FOR SELECT USING (true);

DROP POLICY IF EXISTS "geo_pois_public_read" ON public.geo_connectivity_pois;
CREATE POLICY "geo_pois_public_read" ON public.geo_connectivity_pois FOR SELECT USING (true);

DROP POLICY IF EXISTS "price_sources_public_read" ON public.price_sources;
CREATE POLICY "price_sources_public_read" ON public.price_sources FOR SELECT USING (true);

DROP POLICY IF EXISTS "projects_public_read" ON public.projects_buildings;
CREATE POLICY "projects_public_read" ON public.projects_buildings FOR SELECT USING (true);

-- Public properties read only approved/published listings (never drafts)
DROP POLICY IF EXISTS "properties_public_read" ON public.properties;
CREATE POLICY "properties_public_read" ON public.properties
  FOR SELECT USING (listing_status = 'published' OR seller_user_id = auth.uid() OR public.auth_has_role('admin'));

-- Private property location details strictly limited to owner + admin
DROP POLICY IF EXISTS "property_private_owner_admin_read" ON public.property_private_details;
CREATE POLICY "property_private_owner_admin_read" ON public.property_private_details
  FOR SELECT USING (owner_user_id = auth.uid() OR public.auth_has_role('admin'));

-- Market observations: public reads verified non-synthetic rows; admins inspect/approve all
DROP POLICY IF EXISTS "market_obs_public_verified_read" ON public.market_observations;
CREATE POLICY "market_obs_public_verified_read" ON public.market_observations
  FOR SELECT USING (
    (verification_status = 'verified' AND is_synthetic_demo = false)
    OR public.auth_has_role('admin')
  );

DROP POLICY IF EXISTS "market_obs_admin_write" ON public.market_observations;
CREATE POLICY "market_obs_admin_write" ON public.market_observations
  FOR ALL USING (public.auth_has_role('admin'))
  WITH CHECK (public.auth_has_role('admin'));

DROP POLICY IF EXISTS "import_jobs_admin_only" ON public.data_import_jobs;
CREATE POLICY "import_jobs_admin_only" ON public.data_import_jobs
  FOR ALL USING (public.auth_has_role('admin'))
  WITH CHECK (public.auth_has_role('admin'));

-- Roles strictly locked down: users can read own roles, only admins/service can modify
DROP POLICY IF EXISTS "user_roles_self_or_admin_read" ON public.user_roles;
CREATE POLICY "user_roles_self_or_admin_read" ON public.user_roles
  FOR SELECT USING (user_id = auth.uid() OR public.auth_has_role('admin'));

DROP POLICY IF EXISTS "profiles_self_read_update" ON public.profiles;
CREATE POLICY "profiles_self_read_update" ON public.profiles
  FOR SELECT USING (id = auth.uid() OR public.auth_has_role('admin'));

DROP POLICY IF EXISTS "profiles_self_update" ON public.profiles;
CREATE POLICY "profiles_self_update" ON public.profiles
  FOR UPDATE USING (id = auth.uid()) WITH CHECK (id = auth.uid());
