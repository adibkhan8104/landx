import type { AreaBasis, AreaUnit } from '@/types/market';

const inrIntegerFormatter = new Intl.NumberFormat('en-IN', {
  maximumFractionDigits: 0,
});

const inrDecimalFormatter = new Intl.NumberFormat('en-IN', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatInr(amount: number | null | undefined, compact = false): string {
  if (amount === null || amount === undefined || !Number.isFinite(amount)) {
    return 'Insufficient Data';
  }

  const sign = amount < 0 ? '-' : '';
  const abs = Math.abs(amount);

  if (compact) {
    if (abs >= 1_00_00_000) {
      return `${sign}₹${inrDecimalFormatter.format(abs / 1_00_00_000)} Cr`;
    }
    if (abs >= 1_00_000) {
      return `${sign}₹${inrDecimalFormatter.format(abs / 1_00_000)} L`;
    }
  }

  return `${sign}₹${inrIntegerFormatter.format(Math.round(abs))}`;
}

export interface SignedMovement {
  text: string;
  direction: 'positive' | 'negative' | 'neutral';
}

export function formatSignedPercent(value: number | null | undefined): SignedMovement {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return { text: 'N/A', direction: 'neutral' };
  }
  if (Math.abs(value) < 0.005) {
    return { text: '0.00%', direction: 'neutral' };
  }
  const sign = value > 0 ? '+' : '-';
  return {
    text: `${sign}${Math.abs(value).toFixed(2)}%`,
    direction: value > 0 ? 'positive' : 'negative',
  };
}

export function formatIndexValue(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return 'Insufficient Data';
  }
  return value.toFixed(1);
}

const AREA_BASIS_LABELS: Record<AreaBasis, string> = {
  carpet: 'Carpet Area',
  built_up: 'Built-up Area',
  super_built_up: 'Super Built-up',
  plot_area: 'Plot Area',
  other: 'Other Basis',
};

const AREA_UNIT_LABELS: Record<AreaUnit, string> = {
  sqft: 'sq ft',
  sqm: 'sq m',
  acre: 'acres',
};

export function formatAreaBasis(basis: AreaBasis): string {
  return AREA_BASIS_LABELS[basis];
}

export function formatArea(value: number, unit: AreaUnit, basis?: AreaBasis): string {
  const formattedNumber = inrIntegerFormatter.format(value);
  const unitLabel = AREA_UNIT_LABELS[unit];
  return basis ? `${formattedNumber} ${unitLabel} (${AREA_BASIS_LABELS[basis]})` : `${formattedNumber} ${unitLabel}`;
}
