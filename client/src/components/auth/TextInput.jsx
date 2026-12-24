import { forwardRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AlertCircle } from 'lucide-react';
import { DN_EASE } from '../motion';

/**
 * TextInput — Midnight Studio form input with accessible label association,
 * autofill support, and animated inline validation messages.
 */
const TextInput = forwardRef(
  ({ label, id, error, placeholder, type = 'text', className = '', ...props }, ref) => {
    const errorMessage = typeof error === 'string' ? error : error?.message;

    return (
      <div className="w-full space-y-1.5 text-left">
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
          className={`dn-input h-10 w-full rounded-[var(--dn-radius-md)] border bg-[var(--dn-bg-elevated)] px-3.5 text-sm text-[var(--dn-text-primary)] placeholder:text-[var(--dn-text-muted)] transition-colors duration-[var(--dn-duration-fast)] focus-visible:bg-[var(--dn-bg-surface)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)] focus-visible:ring-offset-1 focus-visible:ring-offset-[var(--dn-bg-surface)] ${
            errorMessage
              ? 'border-[var(--dn-status-danger)] focus-visible:ring-[var(--dn-status-danger)]'
              : 'border-[var(--dn-border-default)] hover:border-[var(--dn-border-strong)]'
          } ${className}`.trim()}
          {...props}
        />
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

TextInput.displayName = 'TextInput';

export default TextInput;
