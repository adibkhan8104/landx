import type { AreaBasis, PriceType, PropertyCategory } from '@/types/market';
import type { MarketObservationRecord, TimeRangeKey } from '@/types/kurla';

export interface SeriesPoint {
  time: string;
  value: number;
  sampleCount: number;
  sourceName: string;
}

export interface ComparisonSeriesResult {
  geoSlug: string;
  geoName: string;
  priceType: PriceType;
  category: PropertyCategory;
  areaBasis: AreaBasis | null;
  isSyntheticDemo: boolean;
  points: SeriesPoint[];
  latestValue: number | null;
  periodChangePct: number | null;
}

function yearsForRange(range: TimeRangeKey): number | null {
  if (range === '1Y') return 1;
  if (range === '3Y') return 3;
  if (range === '5Y') return 5;
  return null;
}

/**
 * Filters a sorted series strictly by observation timestamps without inventing missing periods.
 */
export function filterPointsByTimeRange<T extends { time: string }>(
  points: T[],
  range: TimeRangeKey
): T[] {
  if (points.length === 0 || range === 'MAX') return points;
  const years = yearsForRange(range);
  if (!years) return points;

  const latest = points[points.length - 1]!.time;
  const latestDate = new Date(`${latest}T00:00:00Z`);
  if (Number.isNaN(latestDate.getTime())) return points;

  const cutoff = new Date(latestDate);
  cutoff.setUTCFullYear(cutoff.getUTCFullYear() - years);
  const cutoffIso = cutoff.toISOString().slice(0, 10);

  return points.filter((p) => p.time >= cutoffIso);
}

/**
 * Builds clean, segregated time series per locality/category/priceType.
 * NEVER mixes synthetic_demo records with verified genuine observations.
 * NEVER interpolates missing quarters or pads missing dates with zero.
 */
export function buildSegregatedSeries(
  observations: MarketObservationRecord[],
  options: {
    geoSlug: string;
    geoName: string;
    category: PropertyCategory;
    priceType: PriceType;
    metric: 'price' | 'rent';
    timeRange: TimeRangeKey;
    allowSyntheticShowcase: boolean;
  }
): ComparisonSeriesResult {
  const isDemoRequest = options.priceType === 'synthetic_demo';

  // Strict guardrail: never emit synthetic rows unless synthetic_demo is explicitly requested AND showcase is enabled
  if (isDemoRequest && !options.allowSyntheticShowcase) {
    return {
      geoSlug: options.geoSlug,
      geoName: options.geoName,
      priceType: options.priceType,
      category: options.category,
      areaBasis: null,
      isSyntheticDemo: true,
      points: [],
      latestValue: null,
      periodChangePct: null,
    };
  }

  const matching = observations.filter((obs) => {
    if (obs.geoSlug !== options.geoSlug) return false;
    if (obs.category !== options.category) return false;
    if (obs.priceType !== options.priceType) return false;
    if (isDemoRequest) {
      if (!obs.isSyntheticDemo) return false;
    } else {
      if (obs.isSyntheticDemo || obs.verificationStatus !== 'verified') return false;
    }
    const val = options.metric === 'rent' ? obs.monthlyRentPerSqftInr : obs.pricePerSqftInr;
    return val !== null && Number.isFinite(val) && val > 0;
  });

  if (matching.length === 0) {
    return {
      geoSlug: options.geoSlug,
      geoName: options.geoName,
      priceType: options.priceType,
      category: options.category,
      areaBasis: null,
      isSyntheticDemo: isDemoRequest,
      points: [],
      latestValue: null,
      periodChangePct: null,
    };
  }

  // Group by unique observationDate (weighted by sampleCount)
  const grouped = new Map<
    string,
    { weightedSum: number; totalSamples: number; sources: Set<string>; areaBasis: AreaBasis }
  >();

  for (const row of matching) {
    const val = options.metric === 'rent' ? row.monthlyRentPerSqftInr! : row.pricePerSqftInr!;
    const existing = grouped.get(row.observationDate);
    if (!existing) {
      grouped.set(row.observationDate, {
        weightedSum: val * row.sampleCount,
        totalSamples: row.sampleCount,
        sources: new Set([row.sourceName]),
        areaBasis: row.areaBasis,
      });
    } else {
      existing.weightedSum += val * row.sampleCount;
      existing.totalSamples += row.sampleCount;
      existing.sources.add(row.sourceName);
    }
  }

  const allSortedPoints: SeriesPoint[] = Array.from(grouped.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, agg]) => ({
      time: date,
      value: Math.round(agg.weightedSum / agg.totalSamples),
      sampleCount: agg.totalSamples,
      sourceName: Array.from(agg.sources).join(', '),
    }));

  const rangedPoints = filterPointsByTimeRange(allSortedPoints, options.timeRange);
  const firstPoint = rangedPoints[0] ?? null;
  const lastPoint = rangedPoints[rangedPoints.length - 1] ?? null;
  const periodChangePct =
    firstPoint && lastPoint && rangedPoints.length >= 2 && firstPoint.value > 0
      ? ((lastPoint.value - firstPoint.value) / firstPoint.value) * 100
      : null;

  return {
    geoSlug: options.geoSlug,
    geoName: options.geoName,
    priceType: options.priceType,
    category: options.category,
    areaBasis: matching[0]?.areaBasis ?? null,
    isSyntheticDemo: isDemoRequest,
    points: rangedPoints,
    latestValue: lastPoint ? lastPoint.value : null,
    periodChangePct,
  };
}

/**
 * Computes gross rental yield strictly when matching price & rent observations exist
 * for the same locality, category, and non-mixed data mode.
 */
export function computeGrossRentalYieldPct(
  monthlyRentPerSqft: number | null,
  capitalRatePerSqft: number | null
): number | null {
  if (
    monthlyRentPerSqft === null ||
    capitalRatePerSqft === null ||
    capitalRatePerSqft <= 0 ||
    monthlyRentPerSqft < 0
  ) {
    return null;
  }
  return ((monthlyRentPerSqft * 12) / capitalRatePerSqft) * 100;
}
