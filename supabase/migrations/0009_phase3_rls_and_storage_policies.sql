-- LANDX Migration 0009: Complete RLS Policies, Property Write Rules, & Private Storage Buckets

ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.seller_role_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.property_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.property_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.listing_status_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_visits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.watchlists ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_comparisons ENABLE ROW LEVEL SECURITY;

-- Profiles: allow user to insert own profile if missing (fallback alongside trigger)
DROP POLICY IF EXISTS "profiles_self_insert" ON public.profiles;
CREATE POLICY "profiles_self_insert" ON public.profiles
  FOR INSERT WITH CHECK (id = auth.uid());

-- Audit logs: read-only for admins; writes only via SECURITY DEFINER functions
DROP POLICY IF EXISTS "audit_logs_admin_read" ON public.audit_logs;
CREATE POLICY "audit_logs_admin_read" ON public.audit_logs
  FOR SELECT USING (public.auth_has_role('admin'));

-- Seller role requests: user sees own requests; admin sees all (mutations go via RPC)
DROP POLICY IF EXISTS "seller_requests_self_or_admin_read" ON public.seller_role_requests;
CREATE POLICY "seller_requests_self_or_admin_read" ON public.seller_role_requests
  FOR SELECT USING (user_id = auth.uid() OR public.auth_has_role('admin'));

-- Properties: verified owners/builders/admins can insert drafts for themselves only
DROP POLICY IF EXISTS "properties_seller_insert_draft" ON public.properties;
CREATE POLICY "properties_seller_insert_draft" ON public.properties
  FOR INSERT WITH CHECK (
    seller_user_id = auth.uid()
    AND listing_status = 'draft'
    AND verification_status = 'unverified'
    AND is_synthetic_demo = false
    AND (
      public.auth_has_role('owner')
      OR public.auth_has_role('builder')
      OR public.auth_has_role('admin')
    )
  );

DROP POLICY IF EXISTS "properties_seller_update_own" ON public.properties;
CREATE POLICY "properties_seller_update_own" ON public.properties
  FOR UPDATE USING (
    seller_user_id = auth.uid() OR public.auth_has_role('admin')
  )
  WITH CHECK (
    seller_user_id = auth.uid() OR public.auth_has_role('admin')
  );

DROP POLICY IF EXISTS "properties_seller_delete_draft" ON public.properties;
CREATE POLICY "properties_seller_delete_draft" ON public.properties
  FOR DELETE USING (
    (seller_user_id = auth.uid() AND listing_status = 'draft')
    OR public.auth_has_role('admin')
  );

-- Property private details: strictly isolated to listing owner or admin
DROP POLICY IF EXISTS "property_private_owner_admin_insert" ON public.property_private_details;
CREATE POLICY "property_private_owner_admin_insert" ON public.property_private_details
  FOR INSERT WITH CHECK (
    owner_user_id = auth.uid()
    AND EXISTS (
      SELECT 1 FROM public.properties p
      WHERE p.id = property_id AND p.seller_user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "property_private_owner_admin_update" ON public.property_private_details;
CREATE POLICY "property_private_owner_admin_update" ON public.property_private_details
  FOR UPDATE USING (owner_user_id = auth.uid() OR public.auth_has_role('admin'))
  WITH CHECK (owner_user_id = auth.uid() OR public.auth_has_role('admin'));

-- Property images: public read for published properties (or owner/admin)
DROP POLICY IF EXISTS "property_images_read" ON public.property_images;
CREATE POLICY "property_images_read" ON public.property_images
  FOR SELECT USING (
    uploader_id = auth.uid()
    OR public.auth_has_role('admin')
    OR EXISTS (
      SELECT 1 FROM public.properties p
      WHERE p.id = property_id AND p.listing_status = 'published'
    )
  );

DROP POLICY IF EXISTS "property_images_seller_insert" ON public.property_images;
CREATE POLICY "property_images_seller_insert" ON public.property_images
  FOR INSERT WITH CHECK (
    uploader_id = auth.uid()
    AND EXISTS (
      SELECT 1 FROM public.properties p
      WHERE p.id = property_id AND p.seller_user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "property_images_seller_delete" ON public.property_images;
CREATE POLICY "property_images_seller_delete" ON public.property_images
  FOR DELETE USING (uploader_id = auth.uid() OR public.auth_has_role('admin'));

-- Private property documents: NEVER public; strictly uploader + admin
DROP POLICY IF EXISTS "property_documents_private_read" ON public.property_documents;
CREATE POLICY "property_documents_private_read" ON public.property_documents
  FOR SELECT USING (
    uploader_id = auth.uid()
    OR public.auth_has_role('admin')
    OR EXISTS (
      SELECT 1 FROM public.properties p
      WHERE p.id = property_id AND p.seller_user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "property_documents_owner_insert" ON public.property_documents;
CREATE POLICY "property_documents_owner_insert" ON public.property_documents
  FOR INSERT WITH CHECK (
    uploader_id = auth.uid()
    AND EXISTS (
      SELECT 1 FROM public.properties p
      WHERE p.id = property_id AND p.seller_user_id = auth.uid()
    )
  );

-- Listing status history: seller + admin only
DROP POLICY IF EXISTS "listing_history_read" ON public.listing_status_history;
CREATE POLICY "listing_history_read" ON public.listing_status_history
  FOR SELECT USING (
    public.auth_has_role('admin')
    OR EXISTS (
      SELECT 1 FROM public.properties p
      WHERE p.id = property_id AND p.seller_user_id = auth.uid()
    )
  );

-- Enquiries: buyer reads own; seller reads ONLY enquiries on their own listings; admin reads all
DROP POLICY IF EXISTS "enquiries_insert_buyer" ON public.enquiries;
CREATE POLICY "enquiries_insert_buyer" ON public.enquiries
  FOR INSERT WITH CHECK (
    buyer_user_id = auth.uid()
    AND EXISTS (
      SELECT 1 FROM public.properties p
      WHERE p.id = property_id AND p.listing_status = 'published'
    )
  );

DROP POLICY IF EXISTS "enquiries_read_scoped" ON public.enquiries;
CREATE POLICY "enquiries_read_scoped" ON public.enquiries
  FOR SELECT USING (
    buyer_user_id = auth.uid()
    OR public.auth_has_role('admin')
    OR EXISTS (
      SELECT 1 FROM public.properties p
      WHERE p.id = property_id AND p.seller_user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "enquiries_seller_update" ON public.enquiries;
CREATE POLICY "enquiries_seller_update" ON public.enquiries
  FOR UPDATE USING (
    public.auth_has_role('admin')
    OR EXISTS (
      SELECT 1 FROM public.properties p
      WHERE p.id = property_id AND p.seller_user_id = auth.uid()
    )
  );

-- Site visits: buyer + listing seller + admin
DROP POLICY IF EXISTS "site_visits_insert_buyer" ON public.site_visits;
CREATE POLICY "site_visits_insert_buyer" ON public.site_visits
  FOR INSERT WITH CHECK (buyer_user_id = auth.uid());

DROP POLICY IF EXISTS "site_visits_read_scoped" ON public.site_visits;
CREATE POLICY "site_visits_read_scoped" ON public.site_visits
  FOR SELECT USING (
    buyer_user_id = auth.uid()
    OR public.auth_has_role('admin')
    OR EXISTS (
      SELECT 1 FROM public.properties p
      WHERE p.id = property_id AND p.seller_user_id = auth.uid()
    )
  );

-- Watchlists: strictly isolated per authenticated user
DROP POLICY IF EXISTS "watchlists_user_all" ON public.watchlists;
CREATE POLICY "watchlists_user_all" ON public.watchlists
  FOR ALL USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- Saved comparisons: strictly isolated per authenticated user
DROP POLICY IF EXISTS "saved_comparisons_user_all" ON public.saved_comparisons;
CREATE POLICY "saved_comparisons_user_all" ON public.saved_comparisons
  FOR ALL USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- Storage Buckets: public property-media (5MB images) & private property-documents (10MB PDF/images)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('property-media', 'property-media', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp']),
  ('property-documents', 'property-documents', false, 10485760, ARRAY['application/pdf', 'image/jpeg', 'image/png', 'image/webp'])
ON CONFLICT (id) DO NOTHING;

-- Storage RLS for property-media (idempotent wrapper for safe re-runs)
DO $$ BEGIN
  CREATE POLICY "storage_media_public_read" ON storage.objects
    FOR SELECT USING (bucket_id = 'property-media');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "storage_media_owner_upload" ON storage.objects
    FOR INSERT WITH CHECK (
      bucket_id = 'property-media'
      AND auth.uid() IS NOT NULL
      AND (storage.foldername(name))[1] = auth.uid()::text
    );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "storage_media_owner_delete" ON storage.objects
    FOR DELETE USING (
      bucket_id = 'property-media'
      AND (
        (storage.foldername(name))[1] = auth.uid()::text
        OR public.auth_has_role('admin')
      )
    );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Storage RLS for private property-documents (NEVER public; uploader or admin only)
DO $$ BEGIN
  CREATE POLICY "storage_docs_private_read" ON storage.objects
    FOR SELECT USING (
      bucket_id = 'property-documents'
      AND (
        (storage.foldername(name))[1] = auth.uid()::text
        OR public.auth_has_role('admin')
      )
    );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "storage_docs_owner_upload" ON storage.objects
    FOR INSERT WITH CHECK (
      bucket_id = 'property-documents'
      AND auth.uid() IS NOT NULL
      AND (storage.foldername(name))[1] = auth.uid()::text
    );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "storage_docs_owner_delete" ON storage.objects
    FOR DELETE USING (
      bucket_id = 'property-documents'
      AND (
        (storage.foldername(name))[1] = auth.uid()::text
        OR public.auth_has_role('admin')
      )
    );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
