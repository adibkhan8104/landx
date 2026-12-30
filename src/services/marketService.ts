import { getBackendAvailability } from '@/lib/supabase';
import type { LocalityProfile, MarketIndexSummary, RentalYieldRow } from '@/types/market';
import type { DataEnvelope } from '@/types/ui';
import {
  DEMO_DISCLAIMER,
  DEMO_LOCALITIES,
  DEMO_MARKET_INDICES,
  DEMO_RENTAL_YIELDS,
} from './demoData';

export function getMarketIndices(): DataEnvelope<MarketIndexSummary[]> {
  const backend = getBackendAvailability();
  return {
    data: DEMO_MARKET_INDICES,
    mode: backend.isConfigured ? 'demo' : 'demo',
    isSyntheticDemo: true,
    disclaimer: DEMO_DISCLAIMER,
    fetchedAt: new Date().toISOString(),
  };
}

export function getLocalityProfiles(): DataEnvelope<LocalityProfile[]> {
  return {
    data: DEMO_LOCALITIES,
    mode: 'demo',
    isSyntheticDemo: true,
    disclaimer: DEMO_DISCLAIMER,
    fetchedAt: new Date().toISOString(),
  };
}

export function getLocalityBySlug(slug: string | undefined): DataEnvelope<LocalityProfile | null> {
  const match = slug
    ? DEMO_LOCALITIES.find((loc) => loc.slug === slug) ?? null
    : DEMO_LOCALITIES[0] ?? null;

  return {
    data: match,
    mode: 'demo',
    isSyntheticDemo: true,
    disclaimer: DEMO_DISCLAIMER,
    fetchedAt: new Date().toISOString(),
  };
}

export function getRentalYieldComparisons(): DataEnvelope<RentalYieldRow[]> {
  return {
    data: DEMO_RENTAL_YIELDS,
    mode: 'demo',
    isSyntheticDemo: true,
    disclaimer: DEMO_DISCLAIMER,
    fetchedAt: new Date().toISOString(),
  };
}

