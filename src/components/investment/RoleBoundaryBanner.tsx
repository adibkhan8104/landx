import { ShieldAlert } from 'lucide-react';
import { Badge } from '@/components/common';

export function RoleBoundaryBanner({
  requiredRole,
  currentRole = 'buyer_investor',
  explanation,
}: {
  requiredRole: string;
  currentRole?: string;
  explanation: string;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-terminal border border-info/35 bg-info/10 px-4 py-3">
      <div className="flex items-start gap-2.5">
        <ShieldAlert className="h-4 w-4 text-info shrink-0 mt-0.5" aria-hidden="true" />
        <div className="space-y-0.5">
          <p className="text-xs font-semibold text-text-primary">
            Role Access Boundary: {requiredRole}
          </p>
          <p className="text-xs text-text-secondary leading-relaxed">{explanation}</p>
        </div>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        <Badge variant="neutral">Current: {currentRole}</Badge>
        <Badge variant="warning">Server RBAC</Badge>
      </div>
    </div>
  );
}
