import { forwardRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AlertCircle } from 'lucide-react';
import { DN_EASE } from '../motion';

const TermsCheckbox = forwardRef(({ id, error, ...props }, ref) => {
  const [showPolicyNote, setShowPolicyNote] = useState(false);

  return (
    <div className="w-full space-y-1.5 text-left">
      <label htmlFor={id} className="flex cursor-pointer items-start gap-2.5">
        <input
          ref={ref}
          id={id}
          type="checkbox"
          className="mt-0.5 h-4 w-4 rounded-[var(--dn-radius-sm)] border-[var(--dn-border-strong)] accent-[var(--dn-brand-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
          {...props}
        />
        <span className="text-xs leading-relaxed text-[var(--dn-text-secondary)]">
          I agree to the DevNote{' '}
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              setShowPolicyNote((v) => !v);
            }}
            aria-expanded={showPolicyNote}
            className="font-semibold text-[var(--dn-brand-primary-text)] underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)] rounded-[var(--dn-radius-sm)]"
          >
            Workspace Terms &amp; Privacy Policy
          </button>
          .
        </span>
      </label>

      <AnimatePresence initial={false}>
        {showPolicyNote && (
          <motion.p
            key="terms-summary"
            initial={{ opacity: 0, y: -3 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -3 }}
            transition={{ duration: 0.16, ease: DN_EASE }}
            className="rounded-[var(--dn-radius-md)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] px-3 py-2 text-[11px] leading-relaxed text-[var(--dn-text-muted)]"
          >
            DevNote stores account credentials, project metadata, tasks, Markdown notes, and AES-256-GCM encrypted secret values solely for workspace operation.
          </motion.p>
        )}
      </AnimatePresence>

      <AnimatePresence initial={false}>
        {error && (
          <motion.p
            key={`${id}-error`}
            role="alert"
            initial={{ opacity: 0, y: -3 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -3 }}
            transition={{ duration: 0.15, ease: DN_EASE }}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--dn-status-danger)]"
          >
            <AlertCircle size={13} className="shrink-0" aria-hidden="true" />
            <span>{error.message}</span>
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
});

TermsCheckbox.displayName = 'TermsCheckbox';

export default TermsCheckbox;
