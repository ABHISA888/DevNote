import { useState, forwardRef } from 'react';
import { Eye, EyeOff, AlertCircle } from 'lucide-react';

/**
 * PasswordInput component
 *
 * Accessible password input with keyboard-reachable visibility toggle,
 * autofill compatibility, and icon + text error states.
 */
const PasswordInput = forwardRef(
  ({ label, id, error, placeholder = '••••••••', className = '', ...props }, ref) => {
    const [showPassword, setShowPassword] = useState(false);
    const errorMessage = typeof error === 'string' ? error : error?.message;

    return (
      <div className="space-y-1.5 w-full text-left">
        <label
          htmlFor={id}
          className="block text-xs font-semibold tracking-[0.01em] text-[var(--dn-text-secondary)]"
        >
          {label}
        </label>
        <div className="relative">
          <input
            ref={ref}
            id={id}
            type={showPassword ? 'text' : 'password'}
            placeholder={placeholder}
            aria-invalid={errorMessage ? 'true' : 'false'}
            aria-describedby={errorMessage ? `${id}-error` : undefined}
            className={`dn-input w-full h-10 rounded-[var(--dn-radius-md)] border bg-[var(--dn-bg-surface)] px-3.5 pr-10 text-sm text-[var(--dn-text-primary)] placeholder:text-[var(--dn-text-muted)] transition-colors duration-[var(--dn-duration-fast)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)] focus-visible:ring-offset-1 focus-visible:ring-offset-[var(--dn-bg-surface)] ${
              errorMessage
                ? 'border-[var(--dn-status-danger)] focus-visible:ring-[var(--dn-status-danger)]'
                : 'border-[var(--dn-border-strong)] hover:border-[var(--dn-text-muted)]'
            } ${className}`.trim()}
            {...props}
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-[var(--dn-radius-sm)] p-1 text-[var(--dn-text-muted)] transition-colors hover:text-[var(--dn-text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? <EyeOff size={15} aria-hidden="true" /> : <Eye size={15} aria-hidden="true" />}
          </button>
        </div>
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

PasswordInput.displayName = 'PasswordInput';

export default PasswordInput;
