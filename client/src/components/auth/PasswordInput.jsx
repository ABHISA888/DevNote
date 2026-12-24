import { useState, forwardRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AlertCircle, Eye, EyeOff } from 'lucide-react';
import { DN_EASE } from '../motion';

/**
 * PasswordInput — Midnight Studio password input with animated visibility
 * toggle, autofill support, and animated inline validation errors.
 */
const PasswordInput = forwardRef(
  ({ label, id, error, placeholder = '••••••••', className = '', ...props }, ref) => {
    const [showPassword, setShowPassword] = useState(false);
    const errorMessage = typeof error === 'string' ? error : error?.message;

    return (
      <div className="w-full space-y-1.5 text-left">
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
            className={`dn-input h-10 w-full rounded-[var(--dn-radius-md)] border bg-[var(--dn-bg-elevated)] px-3.5 pr-10 text-sm text-[var(--dn-text-primary)] placeholder:text-[var(--dn-text-muted)] transition-colors duration-[var(--dn-duration-fast)] focus-visible:bg-[var(--dn-bg-surface)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)] focus-visible:ring-offset-1 focus-visible:ring-offset-[var(--dn-bg-surface)] ${
              errorMessage
                ? 'border-[var(--dn-status-danger)] focus-visible:ring-[var(--dn-status-danger)]'
                : 'border-[var(--dn-border-default)] hover:border-[var(--dn-border-strong)]'
            } ${className}`.trim()}
            {...props}
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-[var(--dn-radius-sm)] p-1 text-[var(--dn-text-muted)] transition-colors hover:text-[var(--dn-text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            aria-pressed={showPassword}
          >
            <AnimatePresence mode="wait" initial={false}>
              {showPassword ? (
                <motion.span
                  key="eye-off"
                  initial={{ opacity: 0, scale: 0.85 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.85 }}
                  transition={{ duration: 0.12, ease: DN_EASE }}
                  className="inline-flex"
                >
                  <EyeOff size={15} aria-hidden="true" />
                </motion.span>
              ) : (
                <motion.span
                  key="eye"
                  initial={{ opacity: 0, scale: 0.85 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.85 }}
                  transition={{ duration: 0.12, ease: DN_EASE }}
                  className="inline-flex"
                >
                  <Eye size={15} aria-hidden="true" />
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </div>
        <AnimatePresence initial={false}>
          {errorMessage && (
            <motion.p
              key={`${id}-error`}
              id={`${id}-error`}
              role="alert"
              initial={{ opacity: 0, y: -3 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -3 }}
              transition={{ duration: 0.15, ease: DN_EASE }}
              className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--dn-status-danger)]"
            >
              <AlertCircle size={13} className="shrink-0" aria-hidden="true" />
              <span>{errorMessage}</span>
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    );
  }
);

PasswordInput.displayName = 'PasswordInput';

export default PasswordInput;
