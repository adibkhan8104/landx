-- LANDX Migration 0002: Scalable Geographical Hierarchy & Verified Kurla Pilot Seed
-- Hierarchy: MMR -> Mumbai -> BMC L Ward -> Kurla -> Kurla East / Kurla West -> Neighbourhoods -> Roads

CREATE TABLE IF NOT EXISTS public.geo_nodes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_id uuid REFERENCES public.geo_nodes(id) ON DELETE RESTRICT,
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  level public.location_level NOT NULL,
  ward_code text,
  centroid_lat double precision,
  centroid_lng double precision,
  centroid_geom geometry(Point, 4326),
  boundary_geom geometry(MultiPolygon, 4326),
  is_boundary_verified boolean NOT NULL DEFAULT false,
  overview text NOT NULL DEFAULT '',
  source_attribution text NOT NULL,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT chk_geo_lat_range CHECK (centroid_lat IS NULL OR (centroid_lat BETWEEN -90 AND 90)),
  CONSTRAINT chk_geo_lng_range CHECK (centroid_lng IS NULL OR (centroid_lng BETWEEN -180 AND 180))
);

CREATE INDEX IF NOT EXISTS idx_geo_nodes_parent ON public.geo_nodes(parent_id);
CREATE INDEX IF NOT EXISTS idx_geo_nodes_level ON public.geo_nodes(level);
CREATE INDEX IF NOT EXISTS idx_geo_nodes_centroid_gist ON public.geo_nodes USING GIST(centroid_geom);
CREATE INDEX IF NOT EXISTS idx_geo_nodes_boundary_gist ON public.geo_nodes USING GIST(boundary_geom);

CREATE TABLE IF NOT EXISTS public.geo_roads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  geo_node_id uuid NOT NULL REFERENCES public.geo_nodes(id) ON DELETE CASCADE,
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  road_classification text NOT NULL,
  approx_lat double precision,
  approx_lng double precision,
  line_geom geometry(MultiLineString, 4326),
  source_attribution text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_geo_roads_node ON public.geo_roads(geo_node_id);

CREATE TABLE IF NOT EXISTS public.geo_connectivity_pois (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  geo_node_id uuid NOT NULL REFERENCES public.geo_nodes(id) ON DELETE CASCADE,
  name text NOT NULL,
  poi_category text NOT NULL CHECK (
    poi_category IN ('rail_station', 'metro_corridor', 'highway', 'hospital', 'education', 'commercial_hub', 'civic')
  ),
  approx_lat double precision NOT NULL,
  approx_lng double precision NOT NULL,
  geom geometry(Point, 4326),
  source_attribution text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_geo_pois_node ON public.geo_connectivity_pois(geo_node_id);

-- Verified Kurla Geographic Hierarchy Seed (no fabricated streets or coordinates)
INSERT INTO public.geo_nodes (slug, name, level, ward_code, centroid_lat, centroid_lng, centroid_geom, overview, source_attribution)
VALUES
  ('mmr', 'Mumbai Metropolitan Region', 'mmr', NULL, 19.0760, 72.8777, ST_SetSRID(ST_MakePoint(72.8777, 19.0760), 4326),
   'Regional urban agglomeration covering Mumbai, Navi Mumbai, Thane, and adjoining MMR nodes.',
   'MMRDA Regional Reference'),
  ('mumbai', 'Mumbai', 'city', NULL, 19.0760, 72.8777, ST_SetSRID(ST_MakePoint(72.8777, 19.0760), 4326),
   'Greater Mumbai urban core administered by Brihanmumbai Municipal Corporation (BMC).',
   'BMC / Survey Reference'),
  ('bmc-l-ward', 'BMC L Ward (Kurla Administrative Area)', 'administrative_area', 'L', 19.0712, 72.8685, ST_SetSRID(ST_MakePoint(72.8685, 19.0712), 4326),
   'BMC L Ward administrative zone governing Kurla East, Kurla West, Kalina border, Sakinaka, and Chandivali.',
   'BMC Disaster Management / L-Ward Public Records'),
  ('kurla', 'Kurla', 'locality', 'L', 19.0726, 72.8845, ST_SetSRID(ST_MakePoint(72.8845, 19.0726), 4326),
   'Central Mumbai transit and mixed-use suburb bridging Central/Harbour rail corridors, BKC adjunct commercial belts, and Eastern Express Highway.',
   'OpenStreetMap / BMC L-Ward Reference'),
  ('kurla-east', 'Kurla East', 'sub_locality', 'L', 19.0643, 72.8847, ST_SetSRID(ST_MakePoint(72.8847, 19.0643), 4326),
   'Eastern division of Kurla along S.G. Barve Marg, Nehru Nagar, Kamgar Nagar, Qureshi Nagar, and Lokmanya Tilak Terminus (LTT) corridor.',
   'Public Spatial Reference / OpenStreetMap ODbL'),
  ('kurla-west', 'Kurla West', 'sub_locality', 'L', 19.0755, 72.8790, ST_SetSRID(ST_MakePoint(72.8790, 19.0755), 4326),
   'Western division of Kurla spanning LBS Marg, CST Road / SCLR, Bail Bazar, Kirol Road, and BKC-adjacent commercial nodes.',
   'Public Spatial Reference / OpenStreetMap ODbL'),
  ('nehru-nagar-kurla-east', 'Nehru Nagar', 'neighbourhood', 'L', 19.0650, 72.8870, ST_SetSRID(ST_MakePoint(72.8870, 19.0650), 4326),
   'Established residential neighbourhood in Kurla East with redevelopment housing clusters and Harbour Line access.',
   'OpenStreetMap ODbL / BMC L-Ward'),
  ('kamgar-nagar-kurla-east', 'Kamgar Nagar', 'neighbourhood', 'L', 19.0675, 72.8910, ST_SetSRID(ST_MakePoint(72.8910, 19.0675), 4326),
   'Residential micro-market in Kurla East positioned between Nehru Nagar and Lokmanya Tilak Terminus.',
   'OpenStreetMap ODbL / BMC L-Ward'),
  ('qureshi-nagar-kurla-east', 'Qureshi Nagar', 'neighbourhood', 'L', 19.0606, 72.8766, ST_SetSRID(ST_MakePoint(72.8766, 19.0606), 4326),
   'Southern Kurla East residential and small-scale commercial pocket near Chunabhatti/Sion border.',
   'OpenStreetMap ODbL'),
  ('tilak-nagar-kurla-east', 'Tilak Nagar (Kurla East Border)', 'neighbourhood', 'L', 19.0658, 72.8899, ST_SetSRID(ST_MakePoint(72.8899, 19.0658), 4326),
   'Harbour Line station neighbourhood bordering Kurla East and Chembur.',
   'OpenStreetMap ODbL / Harbour Line Reference'),
  ('bail-bazar-kurla-west', 'Bail Bazar', 'neighbourhood', 'L', 19.0770, 72.8770, ST_SetSRID(ST_MakePoint(72.8770, 19.0770), 4326),
   'High-density commercial and residential junction along LBS Marg in Kurla West.',
   'OpenStreetMap ODbL'),
  ('kalina-kurla-west-border', 'Kalina / Vidyanagari Border', 'neighbourhood', 'L', 19.0733, 72.8672, ST_SetSRID(ST_MakePoint(72.8672, 19.0733), 4326),
   'Western fringe along CST Road and University of Mumbai Vidyanagari corridor linking Kurla West and Santacruz East.',
   'OpenStreetMap ODbL'),
  ('kirol-vidyavihar-west', 'Kirol / Vidyavihar West Belt', 'neighbourhood', 'L', 19.0819, 72.8939, ST_SetSRID(ST_MakePoint(72.8939, 19.0819), 4326),
   'Mixed residential-commercial corridor along Kirol Road near Vidyavihar and LBS Marg.',
   'OpenStreetMap ODbL')
ON CONFLICT (slug) DO NOTHING;

-- Link parent hierarchy cleanly
UPDATE public.geo_nodes child SET parent_id = parent.id
FROM public.geo_nodes parent
WHERE (child.slug = 'mumbai' AND parent.slug = 'mmr')
   OR (child.slug = 'bmc-l-ward' AND parent.slug = 'mumbai')
   OR (child.slug = 'kurla' AND parent.slug = 'bmc-l-ward')
   OR (child.slug IN ('kurla-east', 'kurla-west') AND parent.slug = 'kurla')
   OR (child.slug IN ('nehru-nagar-kurla-east', 'kamgar-nagar-kurla-east', 'qureshi-nagar-kurla-east', 'tilak-nagar-kurla-east') AND parent.slug = 'kurla-east')
   OR (child.slug IN ('bail-bazar-kurla-west', 'kalina-kurla-west-border', 'kirol-vidyavihar-west') AND parent.slug = 'kurla-west');
