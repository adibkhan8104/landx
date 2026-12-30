-- LANDX Migration 0007: Property Media/Docs, Enquiries, Watchlists, Comparisons & State Guards

-- Extend properties with optional rich metadata fields used in UI
ALTER TABLE public.properties
  ADD COLUMN IF NOT EXISTS bhk integer CHECK (bhk IS NULL OR bhk BETWEEN 1 AND 15),
  ADD COLUMN IF NOT EXISTS furnishing text NOT NULL DEFAULT 'Unfurnished',
  ADD COLUMN IF NOT EXISTS possession_status text NOT NULL DEFAULT 'Ready to Move',
  ADD COLUMN IF NOT EXISTS seller_display_name text NOT NULL DEFAULT 'Verified Seller',
  ADD COLUMN IF NOT EXISTS highlights text[] NOT NULL DEFAULT '{}'::text[],
  ADD COLUMN IF NOT EXISTS risks text[] NOT NULL DEFAULT '{}'::text[];

CREATE INDEX IF NOT EXISTS idx_properties_status_geo ON public.properties(listing_status, geo_node_id);
CREATE INDEX IF NOT EXISTS idx_properties_seller ON public.properties(seller_user_id);

CREATE TABLE IF NOT EXISTS public.property_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id uuid NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  uploader_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  storage_path text NOT NULL,
  caption text NOT NULL DEFAULT '',
  display_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_property_images_prop ON public.property_images(property_id);

CREATE TABLE IF NOT EXISTS public.property_documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id uuid NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  uploader_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  document_type text NOT NULL CHECK (
    document_type IN ('index_ii', 'share_certificate', '7_12_extract', 'rera_certificate', 'title_deed', 'other')
  ),
  storage_path text NOT NULL,
  file_name text NOT NULL,
  mime_type text NOT NULL,
  file_size_bytes bigint NOT NULL CHECK (file_size_bytes > 0 AND file_size_bytes <= 10485760),
  review_status public.verification_status NOT NULL DEFAULT 'pending',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_property_documents_prop ON public.property_documents(property_id);

CREATE TABLE IF NOT EXISTS public.listing_status_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id uuid NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  from_status public.listing_status,
  to_status public.listing_status NOT NULL,
  changed_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  note text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_listing_history_prop ON public.listing_status_history(property_id, created_at DESC);

CREATE TABLE IF NOT EXISTS public.enquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id uuid NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  buyer_user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  buyer_name text NOT NULL,
  buyer_contact text NOT NULL,
  preferred_channel text NOT NULL DEFAULT 'email' CHECK (preferred_channel IN ('email', 'phone', 'either')),
  message text NOT NULL,
  site_visit_requested boolean NOT NULL DEFAULT false,
  preferred_visit_date date,
  status text NOT NULL DEFAULT 'submitted' CHECK (status IN ('submitted', 'acknowledged', 'scheduled', 'closed')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_enquiries_property ON public.enquiries(property_id);
CREATE INDEX IF NOT EXISTS idx_enquiries_buyer ON public.enquiries(buyer_user_id);

CREATE TABLE IF NOT EXISTS public.site_visits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  enquiry_id uuid REFERENCES public.enquiries(id) ON DELETE CASCADE,
  property_id uuid NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  buyer_user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  requested_date date NOT NULL,
  time_slot text NOT NULL DEFAULT 'Morning (10:00 - 13:00)',
  status text NOT NULL DEFAULT 'requested' CHECK (status IN ('requested', 'confirmed', 'completed', 'cancelled')),
  seller_notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_site_visits_buyer ON public.site_visits(buyer_user_id);
CREATE INDEX IF NOT EXISTS idx_site_visits_property ON public.site_visits(property_id);

CREATE TABLE IF NOT EXISTS public.watchlists (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  item_type text NOT NULL CHECK (item_type IN ('property', 'locality')),
  property_id uuid REFERENCES public.properties(id) ON DELETE CASCADE,
  geo_node_id uuid REFERENCES public.geo_nodes(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT chk_watchlist_target CHECK (
    (item_type = 'property' AND property_id IS NOT NULL AND geo_node_id IS NULL)
    OR (item_type = 'locality' AND geo_node_id IS NOT NULL AND property_id IS NULL)
  )
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_watchlist_user_property
  ON public.watchlists(user_id, property_id) WHERE property_id IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS uq_watchlist_user_locality
  ON public.watchlists(user_id, geo_node_id) WHERE geo_node_id IS NOT NULL;

CREATE TABLE IF NOT EXISTS public.saved_comparisons (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title text NOT NULL DEFAULT 'Property Comparison',
  property_ids uuid[] NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT chk_comparison_max_three CHECK (
    array_length(property_ids, 1) >= 1 AND array_length(property_ids, 1) <= 3
  )
);

CREATE INDEX IF NOT EXISTS idx_saved_comparisons_user ON public.saved_comparisons(user_id);

-- Security Trigger: prevent non-admin sellers from self-approving or self-publishing properties
CREATE OR REPLACE FUNCTION public.trg_guard_property_listing_mutation()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NOT NULL AND NOT public.auth_has_role('admin') THEN
    IF TG_OP = 'INSERT' THEN
      NEW.verification_status := 'unverified';
      NEW.listing_status := 'draft';
      NEW.is_synthetic_demo := false;
      NEW.seller_user_id := auth.uid();
    ELSIF TG_OP = 'UPDATE' THEN
      IF NEW.verification_status IS DISTINCT FROM OLD.verification_status THEN
        RAISE EXCEPTION 'Only administrators can change property verification_status';
      END IF;
      IF NEW.listing_status IN ('approved', 'published', 'suspended') AND NEW.listing_status IS DISTINCT FROM OLD.listing_status THEN
        RAISE EXCEPTION 'Only administrators can approve, publish, or suspend listings';
      END IF;
      IF OLD.listing_status IN ('approved', 'published') AND NEW.listing_status <> 'withdrawn' THEN
        RAISE EXCEPTION 'Approved or published listings cannot be arbitrarily edited without re-review; withdraw first';
      END IF;
    END IF;
  END IF;
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS guard_property_mutation ON public.properties;
CREATE TRIGGER guard_property_mutation
  BEFORE INSERT OR UPDATE ON public.properties
  FOR EACH ROW EXECUTE FUNCTION public.trg_guard_property_listing_mutation();

-- Seller RPC: submit draft listing for admin review
CREATE OR REPLACE FUNCTION public.fn_submit_property_listing(p_property_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_prop public.properties%ROWTYPE;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  SELECT * INTO v_prop FROM public.properties WHERE id = p_property_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Property not found';
  END IF;

  IF v_prop.seller_user_id <> v_uid AND NOT public.auth_has_role('admin') THEN
    RAISE EXCEPTION 'Forbidden: you do not own this listing';
  END IF;

  IF v_prop.listing_status NOT IN ('draft', 'rejected') THEN
    RAISE EXCEPTION 'Only draft or rejected listings can be submitted for review';
  END IF;

  UPDATE public.properties
  SET listing_status = 'submitted', updated_at = now()
  WHERE id = p_property_id;

  INSERT INTO public.listing_status_history (property_id, from_status, to_status, changed_by, note)
  VALUES (p_property_id, v_prop.listing_status, 'submitted', v_uid, 'Submitted for verification review');
END;
$$;

-- Seller RPC: withdraw own listing
CREATE OR REPLACE FUNCTION public.fn_withdraw_property_listing(p_property_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_prop public.properties%ROWTYPE;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  SELECT * INTO v_prop FROM public.properties WHERE id = p_property_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Property not found';
  END IF;

  IF v_prop.seller_user_id <> v_uid AND NOT public.auth_has_role('admin') THEN
    RAISE EXCEPTION 'Forbidden';
  END IF;

  UPDATE public.properties
  SET listing_status = 'withdrawn', updated_at = now()
  WHERE id = p_property_id;

  INSERT INTO public.listing_status_history (property_id, from_status, to_status, changed_by, note)
  VALUES (p_property_id, v_prop.listing_status, 'withdrawn', v_uid, 'Withdrawn by seller');
END;
$$;

-- Admin RPC: approve/publish/reject/suspend a property listing
CREATE OR REPLACE FUNCTION public.fn_admin_review_property(
  p_property_id uuid,
  p_decision public.listing_status,
  p_note text DEFAULT ''
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_prop public.properties%ROWTYPE;
BEGIN
  IF v_uid IS NULL OR NOT public.auth_has_role('admin') THEN
    RAISE EXCEPTION 'Admin role required';
  END IF;

  IF p_decision NOT IN ('under_review', 'approved', 'published', 'rejected', 'suspended') THEN
    RAISE EXCEPTION 'Invalid admin listing decision: %', p_decision;
  END IF;

  SELECT * INTO v_prop FROM public.properties WHERE id = p_property_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Property not found';
  END IF;

  UPDATE public.properties
  SET listing_status = p_decision,
      verification_status = CASE
        WHEN p_decision IN ('approved', 'published') THEN 'verified'::public.verification_status
        WHEN p_decision = 'rejected' THEN 'rejected'::public.verification_status
        ELSE verification_status
      END,
      updated_at = now()
  WHERE id = p_property_id;

  INSERT INTO public.listing_status_history (property_id, from_status, to_status, changed_by, note)
  VALUES (p_property_id, v_prop.listing_status, p_decision, v_uid, COALESCE(p_note, ''));

  INSERT INTO public.audit_logs (actor_user_id, action, target_table, target_id, metadata)
  VALUES (v_uid, 'listing_reviewed', 'properties', p_property_id::text, jsonb_build_object('decision', p_decision, 'note', p_note));
END;
$$;

-- Admin RPC: approve or reject a pending market observation (CSV or manual)
CREATE OR REPLACE FUNCTION public.fn_admin_review_observation(
  p_observation_id uuid,
  p_approve boolean
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_obs public.market_observations%ROWTYPE;
BEGIN
  IF v_uid IS NULL OR NOT public.auth_has_role('admin') THEN
    RAISE EXCEPTION 'Admin role required';
  END IF;

  SELECT * INTO v_obs FROM public.market_observations WHERE id = p_observation_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Observation not found';
  END IF;

  IF v_obs.is_synthetic_demo THEN
    RAISE EXCEPTION 'Synthetic demo records cannot be approved into verified market indices';
  END IF;

  UPDATE public.market_observations
  SET verification_status = CASE WHEN p_approve THEN 'verified'::public.verification_status ELSE 'rejected'::public.verification_status END,
      reviewed_by = v_uid,
      reviewed_at = now()
  WHERE id = p_observation_id;

  INSERT INTO public.audit_logs (actor_user_id, action, target_table, target_id, metadata)
  VALUES (
    v_uid,
    CASE WHEN p_approve THEN 'observation_approved' ELSE 'observation_rejected' END,
    'market_observations',
    p_observation_id::text,
    jsonb_build_object('geo_node_id', v_obs.geo_node_id, 'observation_date', v_obs.observation_date)
  );
END;
$$;
