-- LANDX Migration 0001: Extensions and Core Domain Enums
-- Prepares PostGIS spatial indexing and strict data integrity enums.

CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE EXTENSION IF NOT EXISTS postgis;

DO $$ BEGIN
  CREATE TYPE public.app_role AS ENUM ('buyer_investor', 'owner', 'builder', 'admin');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.location_level AS ENUM (
    'mmr',
    'city',
    'administrative_area',
    'locality',
    'sub_locality',
    'neighbourhood',
    'road',
    'building_project',
    'parcel'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.property_category AS ENUM ('Residential', 'Commercial', 'Land');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.price_type AS ENUM (
    'transaction',
    'asking',
    'rental',
    'government_reference',
    'synthetic_demo'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.area_basis AS ENUM (
    'carpet',
    'built_up',
    'super_built_up',
    'plot_area',
    'other'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.area_unit AS ENUM ('sqft', 'sqm', 'acre');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.verification_status AS ENUM (
    'unverified',
    'pending',
    'verified',
    'rejected'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.confidence_level AS ENUM (
    'High',
    'Medium',
    'Low',
    'Insufficient'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.listing_intent AS ENUM ('buy', 'rent');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.listing_status AS ENUM (
    'draft',
    'submitted',
    'under_review',
    'approved',
    'rejected',
    'published',
    'suspended',
    'withdrawn'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
