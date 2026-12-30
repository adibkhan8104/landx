# LANDX — Real Estate Market Intelligence & Property Marketplace

**LANDX** is a financial-terminal-inspired real estate market intelligence and property discovery platform focused on the **Mumbai Metropolitan Region (MMR)**, starting with a full **Kurla East & Kurla West** locality intelligence pilot and **Supabase + PostGIS** backend architecture.

---

## Implemented Phases

- **Phase 1 — Foundation:** React 18, TypeScript (strict), Vite, Tailwind CSS v3 dark terminal theme (`#101820` / `#17242C` / `#19B887` / `#E45B62`), 16 routes + Auth routes (`/login`, `/register`, `/reset-password`), reusable UI kit, and reactive investment yield calculator.
- **Phase 2 — Kurla Locality Intelligence Pilot:** Verified BMC L Ward geographical hierarchy (`MMR → Mumbai → BMC L Ward → Kurla → Kurla East / Kurla West → Neighbourhoods → Roads`), autocomplete search, Kurla East vs Kurla West TradingView Lightweight Charts comparison (`1Y/3Y/5Y/MAX`), Building & Project directory, MapLibre GL JS 2D Map Explorer, Admin CSV Importer, and documented real data source audit.
- **Phase 3 — Real Backend & Database Integration:**
  - PostgreSQL + PostGIS + RLS migrations `0001`–`0009` (`supabase/migrations/`).
  - Auto-provisioning `handle_new_user()` trigger defaulting all new users to `buyer_investor`.
  - Protected routes (`ProtectedRoute`), server-side `SECURITY DEFINER` RPCs for seller role requests, listing submission/moderation, and CSV observation verification.
  - Private storage buckets (`property-media` public 5 MB images, `property-documents` private 10 MB PDFs/images via signed URLs).
  - Connected services for Watchlist, Enquiries/Site Visits, Comparisons, Marketplace, Owner/Builder Portals, and Admin CSV Ingestion.
  - See [docs/SUPABASE_PHASE3_SETUP.md](docs/SUPABASE_PHASE3_SETUP.md) to configure `.env.local` and apply migrations.

---

## Commands to Run & Test

```bash
cp .env.example .env.local
npm install
npm run dev

# Verification checks
npm run typecheck
npm run lint
npm run test
npm run build

# Live Supabase & RLS audit (requires configured .env.local + applied migrations)
node scripts/verify-supabase-rls.mjs
```
