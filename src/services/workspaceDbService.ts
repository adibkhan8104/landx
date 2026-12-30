import { getSupabaseClient } from '@/lib/supabase';

export interface DbEnquiryRecord {
  id: string;
  propertyId: string;
  buyerUserId: string;
  buyerName: string;
  buyerContact: string;
  preferredChannel: 'email' | 'phone' | 'either';
  message: string;
  siteVisitRequested: boolean;
  preferredVisitDate: string | null;
  status: string;
  createdAt: string;
}

export interface DbSavedComparisonRecord {
  id: string;
  title: string;
  propertyIds: string[];
  createdAt: string;
}

export async function fetchUserWatchlist(userId: string): Promise<{
  propertyIds: string[];
  localitySlugs: string[];
}> {
  const client = getSupabaseClient();
  if (!client) return { propertyIds: [], localitySlugs: [] };

  const [watchRes, geoRes] = await Promise.all([
    client.from('watchlists').select('*').eq('user_id', userId),
    client.from('geo_nodes').select('id, slug'),
  ]);

  if (watchRes.error) return { propertyIds: [], localitySlugs: [] };

  const slugById = new Map((geoRes.data ?? []).map((g) => [g.id, g.slug]));
  const propertyIds: string[] = [];
  const localitySlugs: string[] = [];

  for (const row of watchRes.data ?? []) {
    if (row.item_type === 'property' && row.property_id) {
      propertyIds.push(row.property_id);
    } else if (row.item_type === 'locality' && row.geo_node_id) {
      const slug = slugById.get(row.geo_node_id);
      if (slug) localitySlugs.push(slug);
    }
  }

  return { propertyIds, localitySlugs };
}

export async function toggleWatchPropertyInDb(
  userId: string,
  propertyId: string,
  currentlySaved: boolean
): Promise<{ ok: boolean; error?: string }> {
  const client = getSupabaseClient();
  if (!client) return { ok: false, error: 'Supabase not configured.' };

  if (currentlySaved) {
    const { error } = await client
      .from('watchlists')
      .delete()
      .eq('user_id', userId)
      .eq('property_id', propertyId);
    return error ? { ok: false, error: error.message } : { ok: true };
  }

  const { error } = await client.from('watchlists').insert({
    user_id: userId,
    item_type: 'property',
    property_id: propertyId,
  });
  return error ? { ok: false, error: error.message } : { ok: true };
}

export async function toggleWatchLocalityInDb(
  userId: string,
  geoSlug: string,
  currentlySaved: boolean
): Promise<{ ok: boolean; error?: string }> {
  const client = getSupabaseClient();
  if (!client) return { ok: false, error: 'Supabase not configured.' };

  const geoRes = await client.from('geo_nodes').select('id').eq('slug', geoSlug).maybeSingle();
  if (geoRes.error || !geoRes.data) {
    return { ok: false, error: geoRes.error?.message ?? 'Locality not found in database.' };
  }

  if (currentlySaved) {
    const { error } = await client
      .from('watchlists')
      .delete()
      .eq('user_id', userId)
      .eq('geo_node_id', geoRes.data.id);
    return error ? { ok: false, error: error.message } : { ok: true };
  }

  const { error } = await client.from('watchlists').insert({
    user_id: userId,
    item_type: 'locality',
    geo_node_id: geoRes.data.id,
  });
  return error ? { ok: false, error: error.message } : { ok: true };
}

export async function saveComparisonInDb(
  userId: string,
  title: string,
  propertyIds: string[]
): Promise<{ ok: boolean; message: string }> {
  const client = getSupabaseClient();
  if (!client) return { ok: false, message: 'Supabase not configured.' };
  if (propertyIds.length === 0 || propertyIds.length > 3) {
    return { ok: false, message: 'Comparisons must contain 1 to 3 properties.' };
  }

  const { error } = await client.from('saved_comparisons').insert({
    user_id: userId,
    title: title.trim() || 'Property Comparison',
    property_ids: propertyIds,
  });

  if (error) return { ok: false, message: error.message };
  return { ok: true, message: 'Comparison saved to your Investor Workspace.' };
}

export async function fetchSavedComparisonsInDb(
  userId: string
): Promise<DbSavedComparisonRecord[]> {
  const client = getSupabaseClient();
  if (!client) return [];

  const { data, error } = await client
    .from('saved_comparisons')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error || !data) return [];
  return data.map((row) => ({
    id: row.id,
    title: row.title,
    propertyIds: row.property_ids,
    createdAt: row.created_at,
  }));
}

export async function submitEnquiryAndOptionalVisitInDb(input: {
  propertyId: string;
  buyerUserId: string;
  buyerName: string;
  buyerContact: string;
  preferredChannel: 'email' | 'phone' | 'either';
  message: string;
  siteVisitRequested: boolean;
  preferredVisitDate?: string;
}): Promise<{ ok: boolean; message: string }> {
  const client = getSupabaseClient();
  if (!client) {
    return {
      ok: false,
      message: 'Supabase is not configured. Enquiries cannot be saved offline.',
    };
  }

  const enqRes = await client
    .from('enquiries')
    .insert({
      property_id: input.propertyId,
      buyer_user_id: input.buyerUserId,
      buyer_name: input.buyerName.trim(),
      buyer_contact: input.buyerContact.trim(),
      preferred_channel: input.preferredChannel,
      message: input.message.trim(),
      site_visit_requested: input.siteVisitRequested,
      preferred_visit_date: input.preferredVisitDate || null,
    })
    .select('id')
    .single();

  if (enqRes.error || !enqRes.data) {
    return { ok: false, message: enqRes.error?.message ?? 'Enquiry rejected by database RLS.' };
  }

  if (input.siteVisitRequested && input.preferredVisitDate) {
    await client.from('site_visits').insert({
      enquiry_id: enqRes.data.id,
      property_id: input.propertyId,
      buyer_user_id: input.buyerUserId,
      requested_date: input.preferredVisitDate,
    });
  }

  return {
    ok: true,
    message: input.siteVisitRequested
      ? 'Enquiry and site visit request saved securely.'
      : 'Enquiry sent to listing owner.',
  };
}

export async function fetchScopedEnquiriesInDb(): Promise<DbEnquiryRecord[]> {
  const client = getSupabaseClient();
  if (!client) return [];

  const { data, error } = await client
    .from('enquiries')
    .select('*')
    .order('created_at', { ascending: false });

  if (error || !data) return [];
  return data.map((row) => ({
    id: row.id,
    propertyId: row.property_id,
    buyerUserId: row.buyer_user_id,
    buyerName: row.buyer_name,
    buyerContact: row.buyer_contact,
    preferredChannel: row.preferred_channel,
    message: row.message,
    siteVisitRequested: row.site_visit_requested,
    preferredVisitDate: row.preferred_visit_date,
    status: row.status,
    createdAt: row.created_at,
  }));
}
