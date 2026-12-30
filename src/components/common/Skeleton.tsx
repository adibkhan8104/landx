import { cn } from '@/lib/cn';

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn('animate-pulse rounded-md bg-panel-elevated/90', className)}
    />
  );
}

export function SkeletonCard() {
  return (
    <div className="rounded-terminal border border-border bg-panel p-4 space-y-3">
      <Skeleton className="h-3.5 w-1/3" />
      <Skeleton className="h-7 w-1/2" />
      <Skeleton className="h-3 w-2/3" />
    </div>
  );
}

export function SkeletonTable({ rows = 4 }: { rows?: number }) {
  return (
    <div className="rounded-terminal border border-border bg-panel p-4 space-y-2.5">
      <Skeleton className="h-4 w-full" />
      {Array.from({ length: rows }).map((_, idx) => (
        <Skeleton key={idx} className="h-9 w-full" />
      ))}
    </div>
  );
}

