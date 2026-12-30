-- LANDX Migration 0008: Seed Verified Price Sources & Kurla Reference Roads / Landmarks

INSERT INTO public.price_sources (
  code, name, source_category, official_url, geographic_coverage,
  access_method, api_availability, license_restrictions, update_frequency,
  limitations, is_permitted_for_live_index
)
VALUES
  (
    'IGR_EASR',
    'Maharashtra IGR & e-ASR (Ready Reckoner)',
    'Government Reference & Stamp Valuation',
    'https://igrmaharashtra.gov.in',
    'Maharashtra statewide, including Mumbai Suburban / Kurla taluka zones.',
    'Manual web lookup via CAPTCHA-gated e-ASR & Sub-Registrar portals.',
    'No public REST/JSON API for e-ASR tables or bulk deed exports.',
    'Proprietary state portal terms; automated scraping and commercial redistribution prohibited.',
    'Annual (financial year ASR revision on April 1).',
    'Government reference rates often lag actual clearing prices.',
    true
  ),
  (
    'MAHARERA',
    'MahaRERA Public Project Registry',
    'Regulatory Project & Promoter Registry',
    'https://maharera.mahaonline.gov.in',
    'Maharashtra statewide; searchable by Mumbai Suburban / Kurla East / Kurla West.',
    'Manual official portal search per project/registration ID.',
    'No official open developer REST API for bulk synchronization.',
    'Portal terms restrict bulk automated harvesting.',
    'Quarterly (QPR updates) plus project extensions.',
    'Covers RERA-applicable new/redevelopment projects only.',
    true
  ),
  (
    'RBI_HPI',
    'RBI House Price Index (DBIE)',
    'Macro City Price Index',
    'https://data.rbi.org.in',
    '18 major Indian cities including Mumbai and Thane.',
    'Public download from RBI DBIE portal.',
    'Downloadable CSV/Excel tables via DBIE web portal; no micro-locality API.',
    'Public official central bank statistical publication with attribution.',
    'Quarterly (~1 quarter reporting lag).',
    'City-wide Mumbai composite only; does not separate Kurla East vs West.',
    true
  ),
  (
    'NHB_RESIDEX',
    'NHB RESIDEX Housing Price Index',
    'Lender Assessment & Market Survey Index',
    'https://residex.nhbonline.org.in',
    '50 Indian cities including Mumbai micro-markets.',
    'Public web tables & downloadable historical CSV/XLS spreadsheets.',
    'Web table downloads; no supported real-time JSON API.',
    'Public institutional publication by NHB with attribution.',
    'Quarterly (FY 2024-25 base).',
    'Residential apartments only at quarterly macro/micro-zone lag.',
    true
  ),
  (
    'BMC_MCGM',
    'BMC / MCGM Ward & Civic GIS Portal',
    'Municipal Boundaries & Civic Infrastructure',
    'https://dm.mcgm.gov.in',
    'Greater Mumbai wards (L Ward covers Kurla).',
    'Official PDF reference maps and civic portals.',
    'Fragmented municipal viewers; no single open GeoJSON API.',
    'Municipal public reference notices.',
    'Periodic / event-driven.',
    'Official bulk GeoJSON polygons not consistently exposed via open APIs.',
    false
  ),
  (
    'OSM_ODBL',
    'OpenStreetMap (OSM) & Permitted Open Civic Datasets',
    'Open Spatial Roads, Transit & Landmarks',
    'https://www.openstreetmap.org',
    'Detailed Kurla East & Kurla West street grids.',
    'Overpass API / BBBike extracts / GeoJSON export.',
    'Public Overpass API (rate-limited) and bulk extracts.',
    'Open Database License (ODbL): requires attribution and Share-Alike.',
    'Continuous community edits.',
    'Spatial geometry only — contains zero price or legal title data.',
    false
  ),
  (
    'LICENSED_PROVIDERS',
    'Commercial Property Data Providers (CRE Matrix, PropEquity, Zapkey)',
    'Licensed Commercial Transaction & Lease Feeds',
    NULL,
    'Mumbai / MMR micro-markets including Kurla & BKC fringe.',
    'Paid enterprise licensing agreement.',
    'Commercial REST APIs available only under active paid license.',
    'Strict commercial NDA/redistribution limits.',
    'Daily to Monthly depending on tier.',
    'Unavailable without paid subscription.',
    true
  ),
  (
    'OWNER_BUILDER_PORTAL',
    'LANDX Verified Owner & Builder Submissions',
    'First-Party Platform Asking & Unit Inventory',
    NULL,
    'Submitted properties across Kurla East, Kurla West, and MMR.',
    'Authenticated Owner & Builder Portals backed by Supabase RLS.',
    'Internal Supabase PostgreSQL + Storage.',
    'Private ownership docs restricted to uploader & admins.',
    'Real-time upon admin verification approval.',
    'Asking/supply expectations only — segregated from transaction indices.',
    true
  )
ON CONFLICT (code) DO UPDATE
  SET name = EXCLUDED.name,
      limitations = EXCLUDED.limitations;

-- Verified Kurla Roads
INSERT INTO public.geo_roads (geo_node_id, slug, name, road_classification, approx_lat, approx_lng, line_geom, source_attribution)
SELECT g.id, r.slug, r.name, r.road_classification, r.lat, r.lng, NULL, 'OpenStreetMap ODbL'
FROM (VALUES
  ('kurla-west', 'lbs-marg-kurla', 'LBS Marg (Lal Bahadur Shastri Marg)', 'Primary Arterial Corridor', 19.0850, 72.8890),
  ('kurla-west', 'cst-road-sclr', 'CST Road / Santacruz-Chembur Link Road (SCLR)', 'East-West Arterial & BKC Connector', 19.0765, 72.8680),
  ('kurla-east', 'sg-barve-marg', 'S.G. Barve Marg', 'Kurla East-West Main Connector', 19.0710, 72.8850),
  ('kurla-west', 'kirol-road', 'Kirol Road', 'Sub-arterial Mixed-Use Street', 19.0819, 72.8939)
) AS r(geo_slug, slug, name, road_classification, lat, lng)
JOIN public.geo_nodes g ON g.slug = r.geo_slug
ON CONFLICT (slug) DO NOTHING;

-- Verified Kurla Transit & Civic POIs
INSERT INTO public.geo_connectivity_pois (geo_node_id, name, poi_category, approx_lat, approx_lng, geom, source_attribution)
SELECT g.id, p.name, p.poi_category, p.lat, p.lng, ST_SetSRID(ST_MakePoint(p.lng, p.lat), 4326), p.source_attr
FROM (VALUES
  ('kurla-east', 'Lokmanya Tilak Terminus (LTT)', 'rail_station', 19.0806, 72.9050, 'Central Railway / OpenStreetMap ODbL'),
  ('kurla-east', 'Tilak Nagar Harbour Line Station', 'rail_station', 19.0658, 72.8899, 'Central Railway / OpenStreetMap ODbL'),
  ('kurla-west', 'BMC L Ward Office', 'civic', 19.0712, 72.8685, 'BMC L-Ward Public Reference'),
  ('kurla-west', 'Equinox Business Park (LBS Marg / BKC Adjunct)', 'commercial_hub', 19.0714, 72.8763, 'Public Spatial Reference'),
  ('kurla-west', 'Phoenix Marketcity (LBS Marg)', 'commercial_hub', 19.0863, 72.8887, 'Public Spatial Reference')
) AS p(geo_slug, name, poi_category, lat, lng, source_attr)
JOIN public.geo_nodes g ON g.slug = p.geo_slug
WHERE NOT EXISTS (
  SELECT 1 FROM public.geo_connectivity_pois existing WHERE existing.name = p.name
);

-- Public Kurla Building & Project Directory Reference Seeds (never marked verified without evidence)
INSERT INTO public.projects_buildings (
  geo_node_id, slug, name, developer_name, property_category,
  verification_status, verification_evidence_note, approx_lat, approx_lng, geom, specs, is_public_landmark
)
SELECT g.id, b.slug, b.name, b.dev_name, b.cat::public.property_category,
       b.ver::public.verification_status, b.note, b.lat, b.lng,
       ST_SetSRID(ST_MakePoint(b.lng, b.lat), 4326), b.specs::jsonb, true
FROM (VALUES
  ('kurla-west', 'equinox-business-park', 'Equinox Business Park', 'Institutional Commercial Asset (Public Reference)', 'Commercial', 'unverified',
   'Public commercial office landmark on LBS Marg; private lease rolls & unit RERA proofs require verified upload.',
   19.0714, 72.8763, '{"developmentType":"Grade-A Commercial Office Campus","occupancyStatus":"Operational / Established","areaBasisNote":"Leasable vs RERA carpet ratio must be verified per unit"}'),
  ('kurla-west', 'phoenix-marketcity-kurla', 'Phoenix Marketcity Mumbai', 'The Phoenix Mills Ltd. (Public Commercial Hub)', 'Commercial', 'unverified',
   'Public retail landmark; private inline retail lease metrics are not published openly.',
   19.0863, 72.8887, '{"developmentType":"Regional Retail & Commercial Center","occupancyStatus":"Operational / Established","areaBasisNote":"Retail mall complex"}'),
  ('kurla-west', 'kohinoor-city-kurla-west', 'Kohinoor City (Kurla West)', 'Kohinoor Group (Public Reference)', 'Residential', 'pending',
   'Multi-phase complex; individual phase MahaRERA P518 registration certificates must be cross-checked on maharera.mahaonline.gov.in.',
   19.0819, 72.8939, '{"developmentType":"Integrated Residential, Commercial & Institutional Township","occupancyStatus":"Mixed Operational / Phased","areaBasisNote":"Carpet area basis required for index comparability"}'),
  ('kurla-east', 'nehru-nagar-redevelopment-cluster', 'Nehru Nagar Society Redevelopment Cluster', 'Multiple Society Redevelopments (Verify per Building)', 'Residential', 'unverified',
   'Micro-market cluster marker only; builders must submit individual MahaRERA P518 certificates via Builder Portal.',
   19.0650, 72.8870, '{"developmentType":"MHADA / Co-op Housing Redevelopment Zone","occupancyStatus":"Phased Construction & Existing Societies","areaBasisNote":"Verify RERA carpet vs society allotment area"}')
) AS b(geo_slug, slug, name, dev_name, cat, ver, note, lat, lng, specs)
JOIN public.geo_nodes g ON g.slug = b.geo_slug
ON CONFLICT (slug) DO NOTHING;
