import { AlertTriangle, Database } from 'lucide-react';
import { Badge } from '@/components/common';

export function DemoNoticeBanner({
  title = 'Offline Showcase — Synthetic Demo Data Segregated',
  message = 'Values marked DEMO DATA are illustrative only and are strictly excluded from verified IGR, NHB RESIDEX, RBI, or MahaRERA observations.',
}: {
  title?: string;
  message?: string;
}) {
  return (
    <div
      role="note"
      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-terminal border border-warning/35 bg-warning/10 px-4 py-3"
    >
      <div className="flex items-start gap-2.5">
        <AlertTriangle className="h-4 w-4 text-warning shrink-0 mt-0.5" aria-hidden="true" />
        <div className="space-y-0.5">
          <p className="text-xs font-semibold text-text-primary">{title}</p>
          <p className="text-xs text-text-secondary leading-relaxed">{message}</p>
        </div>
      </div>

      <Badge variant="demo" icon={<Database className="h-3 w-3" aria-hidden="true" />}>
        DEMO DATA
      </Badge>
    </div>
  );
}
