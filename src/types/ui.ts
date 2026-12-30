export type DataSourceMode = 'demo' | 'supabase' | 'unconfigured';

export interface DataEnvelope<T> {
  data: T;
  mode: DataSourceMode;
  isSyntheticDemo: boolean;
  disclaimer: string;
  fetchedAt: string;
}

export interface NavRouteItem {
  id: string;
  path: string;
  navPath: string;
  label: string;
  shortLabel: string;
  group: 'Markets' | 'Analytics' | 'Marketplace' | 'Workspace' | 'Portals & Admin';
  description: string;
  iconName:
    | 'LayoutDashboard'
    | 'TrendingUp'
    | 'MapPin'
    | 'Building2'
    | 'FileSearch'
    | 'Calculator'
    | 'GitCompareArrows'
    | 'BrainCircuit'
    | 'Map'
    | 'KeyRound'
    | 'HardHat'
    | 'BriefcaseBusiness'
    | 'Bookmark'
    | 'MessageSquareText'
    | 'Settings'
    | 'ShieldCheck';
  roleNote?: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  detail: string;
  category: 'system' | 'data' | 'security';
  timestamp: string;
  read: boolean;
}

export type ToastVariant = 'info' | 'success' | 'warning' | 'error';

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant: ToastVariant;
}

