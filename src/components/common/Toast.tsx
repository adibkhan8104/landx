import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { useToast } from '@/hooks/useToast';
import { cn } from '@/lib/cn';
import type { ToastVariant } from '@/types/ui';

const VARIANT_META: Record<
  ToastVariant,
  { border: string; iconColor: string; Icon: typeof Info }
> = {
  info: { border: 'border-info/40', iconColor: 'text-info', Icon: Info },
  success: { border: 'border-positive/40', iconColor: 'text-positive', Icon: CheckCircle2 },
  warning: { border: 'border-warning/40', iconColor: 'text-warning', Icon: AlertTriangle },
  error: { border: 'border-negative/40', iconColor: 'text-negative', Icon: XCircle },
};

export function ToastViewport() {
  const { toasts, dismissToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      aria-label="Notifications"
      className="fixed bottom-20 md:bottom-4 right-4 z-50 flex flex-col gap-2 w-[calc(100vw-2rem)] max-w-sm"
    >
      {toasts.map((toast) => {
        const meta = VARIANT_META[toast.variant];
        const Icon = meta.Icon;
        return (
          <div
            key={toast.id}
            role="status"
            className={cn(
              'flex items-start gap-2.5 rounded-terminal border bg-panel-elevated p-3.5 shadow-dropdown',
              meta.border
            )}
          >
            <Icon className={cn('h-4 w-4 mt-0.5 shrink-0', meta.iconColor)} aria-hidden="true" />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-text-primary">{toast.title}</p>
              {toast.description ? (
                <p className="mt-0.5 text-xs text-text-secondary leading-snug">{toast.description}</p>
              ) : null}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="rounded p-0.5 text-text-muted hover:text-text-primary"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </div>
  );
}

