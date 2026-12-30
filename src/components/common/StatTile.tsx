import type { ReactNode } from 'react';
import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react';
import { cn } from '@/lib/cn';
import { Badge, type BadgeVariant } from './Badge';
import { Card } from './Card';

export interface StatTileProps {
  label: string;
  value: string;
  deltaText?: string;
  direction?: 'positive' | 'negative' | 'neutral';
  meta?: string;
  badgeText?: string;
  badgeVariant?: BadgeVariant;
  icon?: ReactNode;
  className?: string;
}

export function StatTile({
  label,
  value,
  deltaText,
  direction = 'neutral',
  meta,
  badgeText,
  badgeVariant = 'demo',
  icon,
  className,
}: StatTileProps) {
  return (
    <Card padding="md" className={cn('flex flex-col justify-between gap-3', className)}>
      <div className="flex items-start justify-between gap-2">
        <span className="text-xs font-medium text-text-secondary flex items-center gap-1.5">
          {icon}
          <span>{label}</span>
        </span>
        {badgeText ? <Badge variant={badgeVariant}>{badgeText}</Badge> : null}
      </div>

      <div className="flex items-baseline justify-between gap-2 flex-wrap">
        <span className="text-2xl font-semibold tracking-tight text-text-primary tabular-nums-strict">
          {value}
        </span>

        {deltaText ? (
          <span
            className={cn(
              'inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-xs font-semibold tabular-nums-strict',
              direction === 'positive' && 'bg-positive/15 text-positive',
              direction === 'negative' && 'bg-negative/15 text-negative',
              direction === 'neutral' && 'bg-panel-elevated text-text-secondary'
            )}
          >
            {direction === 'positive' ? (
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            ) : direction === 'negative' ? (
              <ArrowDownRight className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Minus className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{deltaText}</span>
          </span>
        ) : null}
      </div>

      {meta ? <p className="text-[11px] text-text-muted leading-snug">{meta}</p> : null}
    </Card>
  );
}

