import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

export type BadgeVariant =
  | 'neutral'
  | 'positive'
  | 'negative'
  | 'warning'
  | 'demo'
  | 'info'
  | 'insufficient';

export interface BadgeProps {
  variant?: BadgeVariant;
  children: ReactNode;
  icon?: ReactNode;
  className?: string;
}

const BADGE_VARIANTS: Record<BadgeVariant, string> = {
  neutral: 'bg-panel-elevated text-text-secondary border-border-strong',
  positive: 'bg-positive/15 text-positive border-positive/35',
  negative: 'bg-negative/15 text-negative border-negative/35',
  warning: 'bg-warning/15 text-warning border-warning/35',
  demo: 'bg-warning/15 text-warning border-warning/40 font-semibold tracking-wide',
  info: 'bg-info/15 text-info border-info/35',
  insufficient: 'bg-panel-elevated text-text-muted border-border border-dashed',
};

export function Badge({ variant = 'neutral', icon, children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium leading-tight whitespace-nowrap',
        BADGE_VARIANTS[variant],
        className
      )}
    >
      {icon}
      <span>{children}</span>
    </span>
  );
}

