import { forwardRef } from 'react';
import { AlertCircle } from 'lucide-react';

/**
 * TextInput component
 *
 * Wraps native input with accessible label association, >= 3:1 control borders,
 * autofill compatibility, and icon + text validation states.
 */
const TextInput = forwardRef(
  ({ label, id, error, placeholder, type = 'text', className = '', ...props }, ref) => {
    const errorMessage = typeof error === 'string' ? error : error?.message;

    return (
      <div className="space-y-1.5 w-full text-left">
        <label
          htmlFor={id}
          className="block text-xs font-semibold tracking-[0.01em] text-[var(--dn-text-secondary)]"
        >
          {label}
        </label>
        <input
          ref={ref}
          id={id}
          type={type}
          placeholder={placeholder}
          aria-invalid={errorMessage ? 'true' : 'false'}
          aria-describedby={errorMessage ? `${id}-error` : undefined}
          className={`dn-input w-full h-10 rounded-[var(--dn-radius-md)] border bg-[var(--dn-bg-surface)] px-3.5 text-sm text-[var(--dn-text-primary)] placeholder:text-[var(--dn-text-muted)] transition-colors duration-[var(--dn-duration-fast)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)] focus-visible:ring-offset-1 focus-visible:ring-offset-[var(--dn-bg-surface)] ${
            errorMessage
              ? 'border-[var(--dn-status-danger)] focus-visible:ring-[var(--dn-status-danger)]'
              : 'border-[var(--dn-border-strong)] hover:border-[var(--dn-text-muted)]'
          } ${className}`.trim()}
          {...props}
        />
        {errorMessage && (
          <p
            id={`${id}-error`}
            role="alert"
            className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--dn-status-danger)]"
          >
            <AlertCircle size={13} className="shrink-0" aria-hidden="true" />
            <span>{errorMessage}</span>
          </p>
        )}
      </div>
    );
  }
);

TextInput.displayName = 'TextInput';

export default TextInput;
