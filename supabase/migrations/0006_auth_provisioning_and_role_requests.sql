-- LANDX Migration 0006: Auth User Provisioning, Seller Role Requests & Immutable Audit Logs

-- Ensure profiles extends cleanly with auth.users linkage and display preferences
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS preferred_area_unit public.area_unit NOT NULL DEFAULT 'sqft';

DO $$ BEGIN
  ALTER TABLE public.profiles
    ADD CONSTRAINT fk_profiles_auth_user
    FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Automatically provision profile + default buyer_investor role on every new signup.
-- Never trusts user-supplied role metadata for owner, builder, or admin.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email)
  VALUES (
    NEW.id,
    COALESCE(NULLIF(trim(NEW.raw_user_meta_data ->> 'full_name'), ''), split_part(COALESCE(NEW.email, ''), '@', 1)),
    NEW.email
  )
  ON CONFLICT (id) DO UPDATE
    SET email = EXCLUDED.email,
        updated_at = now();

  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'buyer_investor')
  ON CONFLICT (user_id, role) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Immutable audit trail for security-sensitive actions
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_user_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  action text NOT NULL,
  target_table text NOT NULL,
  target_id text NOT NULL,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON public.audit_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_actor ON public.audit_logs(actor_user_id);

-- Verification request queue for Property Owner and Builder/Developer elevations
CREATE TABLE IF NOT EXISTS public.seller_role_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  requested_role public.app_role NOT NULL CHECK (requested_role IN ('owner', 'builder')),
  organization_name text NOT NULL DEFAULT '',
  rera_registration_no text,
  evidence_notes text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  reviewed_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  reviewer_notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  reviewed_at timestamptz
);

CREATE INDEX IF NOT EXISTS idx_seller_role_requests_user ON public.seller_role_requests(user_id);
CREATE INDEX IF NOT EXISTS idx_seller_role_requests_status ON public.seller_role_requests(status);

-- Authenticated user requests owner or builder role (never admin)
CREATE OR REPLACE FUNCTION public.fn_request_seller_role(
  p_requested_role public.app_role,
  p_organization_name text DEFAULT '',
  p_rera_no text DEFAULT NULL,
  p_evidence_notes text DEFAULT ''
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_req_id uuid;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  IF p_requested_role NOT IN ('owner', 'builder') THEN
    RAISE EXCEPTION 'Only owner or builder roles can be requested; admin access is strictly restricted';
  END IF;

  IF EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = v_uid AND role = p_requested_role AND revoked_at IS NULL
  ) THEN
    RAISE EXCEPTION 'Role % is already granted to this account', p_requested_role;
  END IF;

  IF EXISTS (
    SELECT 1 FROM public.seller_role_requests
    WHERE user_id = v_uid AND requested_role = p_requested_role AND status = 'pending'
  ) THEN
    RAISE EXCEPTION 'A pending verification request for % already exists', p_requested_role;
  END IF;

  INSERT INTO public.seller_role_requests (
    user_id, requested_role, organization_name, rera_registration_no, evidence_notes
  )
  VALUES (
    v_uid, p_requested_role, COALESCE(trim(p_organization_name), ''), NULLIF(trim(p_rera_no), ''), COALESCE(trim(p_evidence_notes), '')
  )
  RETURNING id INTO v_req_id;

  INSERT INTO public.audit_logs (actor_user_id, action, target_table, target_id, metadata)
  VALUES (v_uid, 'role_request_submitted', 'seller_role_requests', v_req_id::text, jsonb_build_object('requested_role', p_requested_role));

  RETURN v_req_id;
END;
$$;

-- Admin-only approval/rejection of seller role requests
CREATE OR REPLACE FUNCTION public.fn_admin_review_role_request(
  p_request_id uuid,
  p_approve boolean,
  p_reviewer_notes text DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_req public.seller_role_requests%ROWTYPE;
BEGIN
  IF v_uid IS NULL OR NOT public.auth_has_role('admin') THEN
    RAISE EXCEPTION 'Admin role required';
  END IF;

  SELECT * INTO v_req FROM public.seller_role_requests WHERE id = p_request_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Role request not found';
  END IF;

  UPDATE public.seller_role_requests
  SET status = CASE WHEN p_approve THEN 'approved' ELSE 'rejected' END,
      reviewed_by = v_uid,
      reviewer_notes = NULLIF(trim(COALESCE(p_reviewer_notes, '')), ''),
      reviewed_at = now()
  WHERE id = p_request_id;

  IF p_approve THEN
    INSERT INTO public.user_roles (user_id, role, granted_by, revoked_at)
    VALUES (v_req.user_id, v_req.requested_role, v_uid, NULL)
    ON CONFLICT (user_id, role) DO UPDATE
      SET revoked_at = NULL,
          granted_by = v_uid,
          granted_at = now();
  END IF;

  INSERT INTO public.audit_logs (actor_user_id, action, target_table, target_id, metadata)
  VALUES (
    v_uid,
    CASE WHEN p_approve THEN 'role_request_approved' ELSE 'role_request_rejected' END,
    'seller_role_requests',
    p_request_id::text,
    jsonb_build_object('target_user', v_req.user_id, 'role', v_req.requested_role)
  );
END;
$$;
