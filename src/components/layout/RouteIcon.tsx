import {
  Bookmark,
  BrainCircuit,
  BriefcaseBusiness,
  Building2,
  Calculator,
  FileSearch,
  GitCompareArrows,
  HardHat,
  KeyRound,
  LayoutDashboard,
  Map,
  MapPin,
  MessageSquareText,
  Settings,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import type { NavRouteItem } from '@/types/ui';

const ICON_MAP: Record<NavRouteItem['iconName'], typeof LayoutDashboard> = {
  LayoutDashboard,
  TrendingUp,
  MapPin,
  Building2,
  FileSearch,
  Calculator,
  GitCompareArrows,
  BrainCircuit,
  Map,
  KeyRound,
  HardHat,
  BriefcaseBusiness,
  Bookmark,
  MessageSquareText,
  Settings,
  ShieldCheck,
};

export function RouteIcon({
  name,
  className = 'h-4 w-4 shrink-0',
}: {
  name: NavRouteItem['iconName'];
  className?: string;
}) {
  const Icon = ICON_MAP[name];
  return <Icon className={className} aria-hidden="true" />;
}

