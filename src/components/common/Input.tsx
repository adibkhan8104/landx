import { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
  prefixNode?: ReactNode;
  suffixNode?: ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, hint, error, prefixNode, suffixNode, id, className, ...props }, ref) => {
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const describedById = error || hint ? `${inputId}-desc` : undefined;

    return (
      <div className="space-y-1.5 w-full">
        {label ? (
          <label htmlFor={inputId} className="block text-xs font-medium text-text-secondary">
            {label}
          </label>
        ) : null}

        <div
          className={cn(
            'flex items-center rounded-lg border bg-canvas transition-colors',
            error
              ? 'border-negative focus-within:border-negative'
              : 'border-border-strong focus-within:border-info'
          )}
        >
          {prefixNode ? (
            <span className="pl-3 pr-1 text-xs text-text-muted select-none">{prefixNode}</span>
          ) : null}

          <input
            ref={ref}
            id={inputId}
            aria-invalid={Boolean(error)}
            aria-describedby={describedById}
            className={cn(
              'w-full bg-transparent px-3 py-2 text-sm text-text-primary placeholder:text-text-muted',
              'focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed',
              prefixNode && 'pl-1.5',
              suffixNode && 'pr-1.5',
              className
            )}
            {...props}
          />

          {suffixNode ? (
            <span className="pr-3 pl-1 text-xs text-text-muted select-none">{suffixNode}</span>
          ) : null}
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

Input.displayName = 'Input';
