# LANDX — Real Estate Market Intelligence & Property Marketplace (Kurla East & Kurla West Pilot)

**LANDX** is a stock-market-terminal-inspired real estate intelligence and property discovery platform focused on the **Mumbai Metropolitan Region (MMR)**, launching with a scalable locality intelligence pilot for **Kurla East** and **Kurla West** (BMC L Ward, Mumbai).

---

## Key Capabilities Implemented (Phase 1 Foundation + Phase 2 Kurla Pilot)

1. **Scalable Geographical Hierarchy (`supabase/migrations/0002` + `src/services/kurlaData.ts`):**
   - `MMR → Mumbai → BMC L Ward → Kurla → Kurla East / Kurla West → Verified Neighbourhoods → Arterial Roads → Buildings & Projects → Property Listings`
   - Verified neighbourhoods seeded from public OpenStreetMap ODbL & BMC L Ward references: *Nehru Nagar, Kamgar Nagar, Qureshi Nagar, Tilak Nagar (East border), Bail Bazar, Kalina/Vidyanagari border, Kirol/Vidyavihar West*.
   - Verified arterial corridors: *LBS Marg, CST Road / SCLR, S.G. Barve Marg, Kirol Road*.
2. **Advanced Kurla & MMR Autocomplete Search (`src/components/forms/SearchCommandBar.tsx`):**
   - Searching `"Kurla"` returns Kurla East, Kurla West, verified neighbourhoods, roads, building/project directory items, and demo listings.
3. **Market Overview & Historical Comparisons (`/market-overview` & `ComparisonHistoryChart.tsx`):**
   - Kurla East vs Kurla West multi-series charts via TradingView `lightweight-charts` with `1Y`, `3Y`, `5Y`, and `MAX` windows.
   - Strict isolation between `transaction`, `asking`, `rental`, `government_reference`, and `synthetic_demo` series (never mixed; missing periods never interpolated or fabricated).
4. **Detailed Locality Profiles (`/localities/kurla-east`, `/localities/kurla-west`, etc.):**
   - Location breadcrumbs, Residential / Commercial / Land segment tabs, rental yield calculations (only when matching rent & rate exist), infrastructure & nearby facilities, building directory, and `Insufficient Data` fallback whenever verified observations are absent.
5. **Building & Project Directory (`src/components/marketplace/ProjectDirectoryPanel.tsx`):**
   - Public Kurla landmarks/complexes (*Equinox Business Park, Phoenix Marketcity Mumbai, Kohinoor City, Nehru Nagar Redevelopment Cluster*) with explicit verification boundary notes (never auto-marked verified without MahaRERA/document proof).
6. **2D Kurla Map Explorer (`/map` & `KurlaMapExplorer.tsx`):**
   - MapLibre GL JS 2D explorer with corridor polygons, layer filters, verified centroids, and automatic calibrated 2D fallback when WebGL is unavailable.
7. **Admin CSV Importer, Manual Entry & Source Provenance (`/admin` & `src/lib/csvImporter.ts`):**
   - Validates CSV headers, ISO dates, known `geo_slug`/`source_code`, duplicates, and blocks `synthetic_demo` rows from live queues.
   - Full researched data source catalog (`src/services/dataSourcesCatalog.ts`) documenting Maharashtra IGR/e-ASR, MahaRERA, RBI HPI, NHB RESIDEX, BMC/MCGM, OpenStreetMap, and commercial providers.
8. **PostgreSQL + PostGIS + RLS Migrations (`supabase/migrations/0001..0005`):**
   - Relational schema with `geo_nodes`, `geo_roads`, `geo_connectivity_pois`, `projects_buildings`, `properties`, isolated `property_private_details`, `price_sources`, `data_import_jobs`, `market_observations`, `v_verified_locality_observations`, and `auth_has_role()` RLS policies.

---

## Commands to Run & Test

```bash
cp .env.example .env.local
npm install
npm run dev
npm run typecheck
npm run lint
npm run test
npm run build
```
