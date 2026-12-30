export type MmrRegion = 'Mumbai' | 'Navi Mumbai' | 'Thane' | 'Other MMR';

export type PropertyCategory = 'Residential' | 'Commercial' | 'Land';

export type PriceType =
  | 'transaction'
  | 'asking'
  | 'rental'
  | 'government_reference'
  | 'synthetic_demo';

export type AreaBasis = 'carpet' | 'built_up' | 'super_built_up' | 'plot_area' | 'other';

export type AreaUnit = 'sqft' | 'sqm' | 'acre';

export type MarketSignalLabel =
  | 'Rising'
  | 'Declining'
  | 'Stable'
  | 'Mixed'
  | 'Insufficient data'
  | 'Demo data';

export type ConfidenceLevel = 'High' | 'Medium' | 'Low' | 'Insufficient';

export interface IndexSeriesPoint {
  date: string;
  value: number;
}

export interface MarketIndexSummary {
  seriesCode: string;
  title: string;
  region: MmrRegion | 'MMR Composite';
  category: PropertyCategory;
  priceType: PriceType;
  areaBasis: AreaBasis;
  currentIndex: number | null;
  changePct: number | null;
  observationPeriod: string;
  sampleCount: number;
  confidence: ConfidenceLevel;
  signal: MarketSignalLabel;
  sourceName: string;
  isSyntheticDemo: boolean;
  series: IndexSeriesPoint[];
}

export interface LocalitySegmentSnapshot {
  category: PropertyCategory;
  seriesCode: string;
  priceType: PriceType;
  areaBasis: AreaBasis;
  indexValue: number | null;
  change1YPct: number | null;
  medianRatePerSqftInr: number | null;
  grossRentalYieldPct: number | null;
  observationCount: number;
  observationPeriod: string;
  confidence: ConfidenceLevel;
  signal: MarketSignalLabel;
  sourceName: string;
  isSyntheticDemo: boolean;
}

export interface LocalityProfile {
  slug: string;
  name: string;
  region: MmrRegion;
  coordinates: {
    lat: number;
    lng: number;
  };
  overview: string;
  infrastructureDrivers: string[];
  riskIndicators: string[];
  segments: Record<PropertyCategory, LocalitySegmentSnapshot>;
  isSyntheticDemo: boolean;
}

export interface RentalYieldRow {
  id: string;
  localitySlug: string;
  localityName: string;
  region: MmrRegion;
  category: PropertyCategory;
  priceType: PriceType;
  areaBasis: AreaBasis;
  indicativeMonthlyRentPerSqftInr: number | null;
  grossYieldPct: number | null;
  netYieldEstimatePct: number | null;
  observationPeriod: string;
  confidence: ConfidenceLevel;
  isSyntheticDemo: boolean;
}

