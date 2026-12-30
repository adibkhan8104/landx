import { createContext, useContext } from 'react';
import type { UserRoleContext } from '@/types/auth';
import type { NotificationItem } from '@/types/ui';

export interface DemoSessionContextValue {
  user: UserRoleContext;
  watchlistPropertyIds: string[];
  watchlistLocalitySlugs: string[];
  comparePropertyIds: string[];
  notifications: NotificationItem[];
  unreadNotificationsCount: number;
  toggleWatchProperty: (propertyId: string) => boolean;
  toggleWatchLocality: (slug: string) => boolean;
  toggleCompareProperty: (propertyId: string) => { added: boolean; limitReached: boolean };
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
}

export const DemoSessionContext = createContext<DemoSessionContextValue | null>(null);

export function useDemoSession(): DemoSessionContextValue {
  const ctx = useContext(DemoSessionContext);
  if (!ctx) {
    throw new Error('useDemoSession must be used within a DemoSessionProvider.');
  }
  return ctx;
}

