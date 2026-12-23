import { forwardRef } from 'react';
import { AlertCircle } from 'lucide-react';

const TermsCheckbox = forwardRef(({ id, error, ...props }, ref) => {
  return (
    <div className="space-y-1.5 text-left w-full">
      <label htmlFor={id} className="flex cursor-pointer items-start gap-2.5">
        <input
          ref={ref}
          id={id}
          type="checkbox"
          className="mt-0.5 h-4 w-4 rounded-[var(--dn-radius-sm)] border-[var(--dn-border-strong)] accent-[var(--dn-brand-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
          {...props}
        />
        <span className="text-xs leading-relaxed text-[var(--dn-text-secondary)]">
          I agree to the{' '}
          <a
            href="#"
            className="font-semibold text-[var(--dn-brand-primary)] underline-offset-2 hover:underline"
          >
            Terms of Service
          </a>{' '}
          and{' '}
          <a
            href="#"
            className="font-semibold text-[var(--dn-brand-primary)] underline-offset-2 hover:underline"
          >
            Privacy Policy
          </a>
          .
        </span>
      </label>
      {error && (
        <p
          role="alert"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--dn-status-danger)]"
        >
          <AlertCircle size={13} className="shrink-0" aria-hidden="true" />
          <span>{error.message}</span>
        </p>
      )}
    </div>
  );
});

TermsCheckbox.displayName = 'TermsCheckbox';

export default TermsCheckbox;
