import { forwardRef, useId, type SelectHTMLAttributes } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/cn';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  options: SelectOption[];
  hint?: string;
  error?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, options, hint, error, id, className, ...props }, ref) => {
    const generatedId = useId();
    const selectId = id ?? generatedId;
    const describedById = error || hint ? `${selectId}-desc` : undefined;

    return (
      <div className="space-y-1.5 w-full">
        {label ? (
          <label htmlFor={selectId} className="block text-xs font-medium text-text-secondary">
            {label}
          </label>
        ) : null}

        <div className="relative">
          <select
            ref={ref}
            id={selectId}
            aria-invalid={Boolean(error)}
            aria-describedby={describedById}
            className={cn(
              'w-full appearance-none rounded-lg border bg-canvas px-3 py-2 pr-9 text-sm text-text-primary',
              'focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed',
              error ? 'border-negative' : 'border-border-strong focus:border-info',
              className
            )}
            {...props}
          >
            {options.map((opt) => (
              <option
                key={opt.value}
                value={opt.value}
                disabled={opt.disabled}
                className="bg-panel text-text-primary"
              >
                {opt.label}
              </option>
            ))}
          </select>

          <ChevronDown
            className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted"
            aria-hidden="true"
          />
        </div>

        {error ? (
          <p id={describedById} className="text-xs text-negative" role="alert">
            {error}
          </p>
        ) : hint ? (
          <p id={describedById} className="text-[11px] text-text-muted">
            {hint}
          </p>
        ) : null}
      </div>
    );
  }
);

Select.displayName = 'Select';

