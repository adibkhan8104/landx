import { getBackendAvailability } from '@/lib/supabase';
import type { PropertyFilterState, PropertyListing } from '@/types/property';
import type { DataEnvelope } from '@/types/ui';
import { DEMO_DISCLAIMER, DEMO_LISTINGS } from './demoData';

export function searchDemoProperties(
  filters: PropertyFilterState
): DataEnvelope<PropertyListing[]> {
  const query = filters.search.trim().toLowerCase();

  const filtered = DEMO_LISTINGS.filter((item) => {
    if (filters.intent !== 'all' && item.intent !== filters.intent) return false;
    if (filters.category !== 'all' && item.category !== filters.category) return false;
    if (filters.region !== 'all' && item.region !== filters.region) return false;
    if (filters.localitySlug && item.localitySlug !== filters.localitySlug) return false;
    if (filters.maxBudgetInr !== null && item.askingPriceInr > filters.maxBudgetInr) return false;
    if (filters.verificationOnly && item.verificationStatus !== 'verified') return false;

    if (query) {
      const haystack = `${item.title} ${item.localityName} ${item.region} ${item.category} ${item.approxLocationLabel}`.toLowerCase();
      if (!haystack.includes(query)) return false;
    }

    return true;
  });

  return {
    data: filtered,
    mode: 'demo',
    isSyntheticDemo: true,
    disclaimer: DEMO_DISCLAIMER,
    fetchedAt: new Date().toISOString(),
  };
}

export function getPropertyById(id: string | undefined): DataEnvelope<PropertyListing | null> {
  const match = id
    ? DEMO_LISTINGS.find((item) => item.id === id) ?? null
    : DEMO_LISTINGS[0] ?? null;

  return {
    data: match,
    mode: 'demo',
    isSyntheticDemo: true,
    disclaimer: DEMO_DISCLAIMER,
    fetchedAt: new Date().toISOString(),
  };
}

export interface BackendMutationResult {
  ok: boolean;
  message: string;
}

export function submitEnquiryAttempt(_propertyId: string): BackendMutationResult {
  const backend = getBackendAvailability();
  if (!backend.canPersistWrites) {
    return {
      ok: false,
      message:
        'Live enquiry persistence requires Supabase Auth & RLS activation. Offline pilot mode never pretends enquiries were saved.',
    };
  }
  return {
    ok: false,
    message: 'Enquiry submission requires authenticated endpoint activation.',
  };
}
