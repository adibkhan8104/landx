import { createContext, useContext } from 'react';
import type { CsvImportSummary, MarketObservationRecord } from '@/types/kurla';

export interface ImportJobSummary {
  id: string;
  fileName: string;
  totalRows: number;
  acceptedCount: number;
  rejectedCount: number;
  duplicateCount: number;
  importedAt: string;
}

export interface MarketObservationsContextValue {
  verifiedObservations: MarketObservationRecord[];
  pendingObservations: MarketObservationRecord[];
  demoObservations: MarketObservationRecord[];
  importJobs: ImportJobSummary[];
  showDemoShowcase: boolean;
  setShowDemoShowcase: (value: boolean) => void;
  importCsvObservations: (csvText: string, fileName: string) => CsvImportSummary;
  submitManualObservation: (
    obs: Omit<MarketObservationRecord, 'id' | 'collectionDate' | 'verificationStatus' | 'isSyntheticDemo'>
  ) => { ok: boolean; message: string };
  approveObservation: (id: string) => void;
  rejectObservation: (id: string) => void;
  approveAllPending: () => number;
}

export const MarketObservationsContext = createContext<MarketObservationsContextValue | null>(null);

export function useMarketObservations(): MarketObservationsContextValue {
  const ctx = useContext(MarketObservationsContext);
  if (!ctx) {
    throw new Error('useMarketObservations must be used within AppProviders.');
  }
  return ctx;
}
