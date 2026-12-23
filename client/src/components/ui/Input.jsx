import React, { useId } from 'react';
import { AlertCircle } from 'lucide-react';

export const Input = React.forwardRef(function Input(
  {
    id,
    label,
    hint,
    error,
    leadingIcon = null,
    trailingElement = null,
    className = '',
    containerClassName = '',
    ...props
  },
  ref
) {
  const generatedId = useId();
  const inputId = id || generatedId;
  const hintId = hint ? `${inputId}-hint` : undefined;
  const errorId = error ? `${inputId}-error` : undefined;
  const describedBy = [errorId, hintId].filter(Boolean).join(' ') || undefined;

  return (
    <div className={`flex flex-col gap-1.5 ${containerClassName}`.trim()}>
      {label && (
        <label
          htmlFor={inputId}
          className="text-xs font-semibold tracking-[0.01em] text-[var(--dn-text-secondary)]"
        >
          {label}
        </label>
      )}
      <div className="relative flex items-center">
        {leadingIcon && (
          <span
            className="pointer-events-none absolute left-3 inline-flex items-center text-[var(--dn-text-muted)]"
            aria-hidden="true"
          >
            {leadingIcon}
          </span>
        )}
        <input
          ref={ref}
          id={inputId}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={describedBy}
          className={`dn-input w-full h-9 rounded-[var(--dn-radius-md)] border bg-[var(--dn-bg-surface)] text-sm text-[var(--dn-text-primary)] placeholder:text-[var(--dn-text-muted)] transition-colors duration-[var(--dn-duration-fast)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)] focus-visible:ring-offset-1 focus-visible:ring-offset-[var(--dn-bg-canvas)] disabled:opacity-55 disabled:cursor-not-allowed ${
            leadingIcon ? 'pl-9' : 'px-3'
          } ${trailingElement ? 'pr-9' : 'pr-3'} ${
            error
              ? 'border-[var(--dn-status-danger)] focus-visible:ring-[var(--dn-status-danger)]'
              : 'border-[var(--dn-border-strong)] hover:border-[var(--dn-text-muted)]'
          } ${className}`.trim()}
          {...props}
        />
        {trailingElement && (
          <span className="absolute right-2.5 inline-flex items-center text-[var(--dn-text-muted)]">
            {trailingElement}
          </span>
        )}
      </div>
      {error && (
        <p
          id={errorId}
          role="alert"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--dn-status-danger)]"
        >
          <AlertCircle size={13} className="shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}
      {!error && hint && (
        <p id={hintId} className="text-xs text-[var(--dn-text-muted)]">
          {hint}
        </p>
      )}
    </div>
  );
});

export const Textarea = React.forwardRef(function Textarea(
  {
    id,
    label,
    hint,
    error,
    rows = 3,
    className = '',
    containerClassName = '',
    ...props
  },
  ref
) {
  const generatedId = useId();
  const textareaId = id || generatedId;
  const hintId = hint ? `${textareaId}-hint` : undefined;
  const errorId = error ? `${textareaId}-error` : undefined;
  const describedBy = [errorId, hintId].filter(Boolean).join(' ') || undefined;

  return (
    <div className={`flex flex-col gap-1.5 ${containerClassName}`.trim()}>
      {label && (
        <label
          htmlFor={textareaId}
          className="text-xs font-semibold tracking-[0.01em] text-[var(--dn-text-secondary)]"
        >
          {label}
        </label>
      )}
      <textarea
        ref={ref}
        id={textareaId}
        rows={rows}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={describedBy}
        className={`dn-input w-full rounded-[var(--dn-radius-md)] border bg-[var(--dn-bg-surface)] px-3 py-2 text-sm text-[var(--dn-text-primary)] placeholder:text-[var(--dn-text-muted)] transition-colors duration-[var(--dn-duration-fast)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)] focus-visible:ring-offset-1 focus-visible:ring-offset-[var(--dn-bg-canvas)] disabled:opacity-55 disabled:cursor-not-allowed ${
          error
            ? 'border-[var(--dn-status-danger)] focus-visible:ring-[var(--dn-status-danger)]'
            : 'border-[var(--dn-border-strong)] hover:border-[var(--dn-text-muted)]'
        } ${className}`.trim()}
        {...props}
      />
      {error && (
        <p
          id={errorId}
          role="alert"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--dn-status-danger)]"
        >
          <AlertCircle size={13} className="shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}
      {!error && hint && (
        <p id={hintId} className="text-xs text-[var(--dn-text-muted)]">
          {hint}
        </p>
      )}
    </div>
  );
});

export default Input;
