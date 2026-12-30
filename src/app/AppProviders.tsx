import { useCallback, useMemo, useState, type ReactNode } from 'react';
import type { UserRoleContext } from '@/types/auth';
import type { MarketObservationRecord } from '@/types/kurla';
import type { NotificationItem, ToastMessage } from '@/types/ui';
import { parseMarketObservationCsv } from '@/lib/csvImporter';
import { DATA_SOURCES_CATALOG } from '@/services/dataSourcesCatalog';
import { INITIAL_SYSTEM_NOTIFICATIONS } from '@/services/demoData';
import {
  INITIAL_VERIFIED_OBSERVATIONS,
  KURLA_DEMO_SHOWCASE_OBSERVATIONS,
  KURLA_GEO_HIERARCHY,
} from '@/services/kurlaData';
import { DemoSessionContext, type DemoSessionContextValue } from '@/hooks/useDemoSession';
import {
  MarketObservationsContext,
  type ImportJobSummary,
  type MarketObservationsContextValue,
} from '@/hooks/useMarketObservations';
import { ToastContext, type ToastInput } from '@/hooks/useToast';

const DEFAULT_USER: UserRoleContext = {
  id: 'guest-demo-buyer',
  displayName: 'Guest Investor',
  email: null,
  baseRole: 'buyer_investor',
  activeRole: 'buyer_investor',
  ownerApproval: 'none',
  builderApproval: 'none',
  isAuthenticated: false,
  isDemoSession: true,
};

function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const pushToast = useCallback(
    ({ title, description, variant = 'info' }: ToastInput) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, title, description, variant }]);
      window.setTimeout(() => {
        dismissToast(id);
      }, 4500);
    },
    [dismissToast]
  );

  const value = useMemo(
    () => ({ toasts, pushToast, dismissToast }),
    [toasts, pushToast, dismissToast]
  );

  return <ToastContext.Provider value={value}>{children}</ToastContext.Provider>;
}

function DemoSessionProvider({ children }: { children: ReactNode }) {
  const [watchlistPropertyIds, setWatchlistPropertyIds] = useState<string[]>(['demo-kurla-01']);
  const [watchlistLocalitySlugs, setWatchlistLocalitySlugs] = useState<string[]>([
    'kurla-east',
    'kurla-west',
  ]);
  const [comparePropertyIds, setComparePropertyIds] = useState<string[]>([
    'demo-kurla-01',
    'demo-kurla-02',
  ]);
  const [notifications, setNotifications] = useState<NotificationItem[]>(
    INITIAL_SYSTEM_NOTIFICATIONS
  );

  const toggleWatchProperty = useCallback((propertyId: string): boolean => {
    let exists = false;
    setWatchlistPropertyIds((prev) => {
      exists = prev.includes(propertyId);
      return exists ? prev.filter((id) => id !== propertyId) : [...prev, propertyId];
    });
    return !exists;
  }, []);

  const toggleWatchLocality = useCallback((slug: string): boolean => {
    let exists = false;
    setWatchlistLocalitySlugs((prev) => {
      exists = prev.includes(slug);
      return exists ? prev.filter((item) => item !== slug) : [...prev, slug];
    });
    return !exists;
  }, []);

  const toggleCompareProperty = useCallback(
    (propertyId: string): { added: boolean; limitReached: boolean } => {
      if (comparePropertyIds.includes(propertyId)) {
        setComparePropertyIds((prev) => prev.filter((id) => id !== propertyId));
        return { added: false, limitReached: false };
      }
      if (comparePropertyIds.length >= 3) {
        return { added: false, limitReached: true };
      }
      setComparePropertyIds((prev) => [...prev, propertyId]);
      return { added: true, limitReached: false };
    },
    [comparePropertyIds]
  );

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) =>
      prev.map((item) => (item.id === id ? { ...item, read: true } : item))
    );
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((item) => ({ ...item, read: true })));
  }, []);

  const unreadNotificationsCount = useMemo(
    () => notifications.filter((item) => !item.read).length,
    [notifications]
  );

  const value = useMemo<DemoSessionContextValue>(
    () => ({
      user: DEFAULT_USER,
      watchlistPropertyIds,
      watchlistLocalitySlugs,
      comparePropertyIds,
      notifications,
      unreadNotificationsCount,
      toggleWatchProperty,
      toggleWatchLocality,
      toggleCompareProperty,
      markNotificationRead,
      markAllNotificationsRead,
    }),
    [
      watchlistPropertyIds,
      watchlistLocalitySlugs,
      comparePropertyIds,
      notifications,
      unreadNotificationsCount,
      toggleWatchProperty,
      toggleWatchLocality,
      toggleCompareProperty,
      markNotificationRead,
      markAllNotificationsRead,
    ]
  );

  return <DemoSessionContext.Provider value={value}>{children}</DemoSessionContext.Provider>;
}

function MarketObservationsProvider({ children }: { children: ReactNode }) {
  const [verifiedObservations, setVerifiedObservations] = useState<MarketObservationRecord[]>(
    INITIAL_VERIFIED_OBSERVATIONS
  );
  const [pendingObservations, setPendingObservations] = useState<MarketObservationRecord[]>([]);
  const [importJobs, setImportJobs] = useState<ImportJobSummary[]>([]);
  const [showDemoShowcase, setShowDemoShowcase] = useState(false);

  const validGeoNodes = useMemo(
    () => new Map(KURLA_GEO_HIERARCHY.map((n) => [n.slug, n.name])),
    []
  );
  const validSources = useMemo(
    () => new Map(DATA_SOURCES_CATALOG.map((s) => [s.code, s.name])),
    []
  );

  const importCsvObservations = useCallback(
    (csvText: string, fileName: string) => {
      const summary = parseMarketObservationCsv(csvText, {
        fileName,
        validGeoNodes,
        validSources,
        existingRecords: [...verifiedObservations, ...pendingObservations],
        allowSyntheticRows: false,
      });

      if (summary.accepted.length > 0) {
        setPendingObservations((prev) => [...summary.accepted, ...prev]);
      }

      setImportJobs((prev) => [
        {
          id: `job-${Date.now()}`,
          fileName,
          totalRows: summary.totalRows,
          acceptedCount: summary.accepted.length,
          rejectedCount: summary.errors.length,
          duplicateCount: summary.duplicateCount,
          importedAt: new Date().toISOString().slice(0, 19).replace('T', ' '),
        },
        ...prev,
      ]);

      return summary;
    },
    [pendingObservations, validGeoNodes, validSources, verifiedObservations]
  );

  const submitManualObservation: MarketObservationsContextValue['submitManualObservation'] =
    useCallback(
      (obs) => {
        if (obs.priceType === 'synthetic_demo') {
          return {
            ok: false,
            message: 'Synthetic demo observations cannot be entered into the genuine verification queue.',
          };
        }
        const hasValue =
          (obs.pricePerSqftInr !== null && obs.pricePerSqftInr > 0) ||
          (obs.monthlyRentPerSqftInr !== null && obs.monthlyRentPerSqftInr > 0);
        if (!hasValue) {
          return {
            ok: false,
            message: 'Provide a positive capital rate or monthly rent per sq ft.',
          };
        }

        const record: MarketObservationRecord = {
          ...obs,
          id: `obs-manual-${Date.now()}`,
          collectionDate: new Date().toISOString().slice(0, 10),
          verificationStatus: 'pending',
          isSyntheticDemo: false,
        };
        setPendingObservations((prev) => [record, ...prev]);
        return {
          ok: true,
          message: 'Manual observation queued for Admin review before index inclusion.',
        };
      },
      []
    );

  const approveObservation = useCallback((id: string) => {
    setPendingObservations((prev) => {
      const target = prev.find((item) => item.id === id);
      if (target) {
        setVerifiedObservations((curr) => [
          { ...target, verificationStatus: 'verified' },
          ...curr,
        ]);
      }
      return prev.filter((item) => item.id !== id);
    });
  }, []);

  const rejectObservation = useCallback((id: string) => {
    setPendingObservations((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const approveAllPending = useCallback(() => {
    let count = 0;
    setPendingObservations((prev) => {
      count = prev.length;
      if (prev.length > 0) {
        setVerifiedObservations((curr) => [
          ...prev.map((item) => ({ ...item, verificationStatus: 'verified' as const })),
          ...curr,
        ]);
      }
      return [];
    });
    return count;
  }, []);

  const value = useMemo<MarketObservationsContextValue>(
    () => ({
      verifiedObservations,
      pendingObservations,
      demoObservations: KURLA_DEMO_SHOWCASE_OBSERVATIONS,
      importJobs,
      showDemoShowcase,
      setShowDemoShowcase,
      importCsvObservations,
      submitManualObservation,
      approveObservation,
      rejectObservation,
      approveAllPending,
    }),
    [
      verifiedObservations,
      pendingObservations,
      importJobs,
      showDemoShowcase,
      importCsvObservations,
      submitManualObservation,
      approveObservation,
      rejectObservation,
      approveAllPending,
    ]
  );

  return (
    <MarketObservationsContext.Provider value={value}>
      {children}
    </MarketObservationsContext.Provider>
  );
}

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <ToastProvider>
      <DemoSessionProvider>
        <MarketObservationsProvider>{children}</MarketObservationsProvider>
      </DemoSessionProvider>
    </ToastProvider>
  );
}
