import type { AreaBasis, ConfidenceLevel, PriceType } from '@/types/market';

export interface MarketObservationLike {
  priceType: PriceType;
  areaBasis: AreaBasis;
  isSyntheticDemo: boolean;
}

export function validateIndexSeriesIntegrity(
  records: MarketObservationLike[],
  allowSyntheticShowcase = false
): { valid: boolean; reason: string | null } {
  if (records.length === 0) {
    return { valid: false, reason: 'No observations available.' };
  }

  const hasSynthetic = records.some((r) => r.isSyntheticDemo || r.priceType === 'synthetic_demo');
  const hasReal = records.some((r) => !r.isSyntheticDemo && r.priceType !== 'synthetic_demo');

  if (hasSynthetic && hasReal) {
    return {
      valid: false,
      reason: 'Integrity violation: synthetic_demo records cannot be mixed with genuine market observations.',
    };
  }

  if (hasSynthetic && !allowSyntheticShowcase) {
    return {
      valid: false,
      reason: 'Synthetic demo records are excluded from official market index computations.',
    };
  }

  const distinctPriceTypes = new Set(records.map((r) => r.priceType));
  if (distinctPriceTypes.size > 1) {
    return {
      valid: false,
      reason: 'Integrity violation: transaction, asking, rental, and reference price types must remain separate.',
    };
  }

  const distinctAreaBases = new Set(records.map((r) => r.areaBasis));
  if (distinctAreaBases.size > 1) {
    return {
      valid: false,
      reason: 'Integrity violation: area bases (carpet, built_up, plot_area) cannot be blended without normalization.',
    };
  }

  return { valid: true, reason: null };
}

export function deriveConfidenceLevel(sampleCount: number): ConfidenceLevel {
  if (sampleCount <= 0) return 'Insufficient';
  if (sampleCount < 5) return 'Low';
  if (sampleCount < 15) return 'Medium';
  return 'High';
}

export const PRICE_TYPE_LABELS: Record<PriceType, string> = {
  transaction: 'Registered Transaction',
  asking: 'Asking Price',
  rental: 'Rental Observation',
  government_reference: 'Govt Reference (e-ASR / HPI)',
  synthetic_demo: 'DEMO DATA (Synthetic)',
};
