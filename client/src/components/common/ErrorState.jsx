import { AlertTriangle } from 'lucide-react';

/**
 * Accessible failure state with retry action.
 * Preserves `{ message, onRetry }` interface across existing pages.
 */
export default function ErrorState({
  title = 'Connection Failed',
  message,
  onRetry,
  className = '',
}) {
  return (
    <div
      role="alert"
      className={`flex min-h-[360px] w-full flex-col items-center justify-center rounded-[var(--dn-radius-xl,10px)] border border-[var(--dn-status-danger-border)] bg-[var(--dn-status-danger-bg)] p-8 text-center shadow-[var(--dn-shadow-xs)] ${className}`.trim()}
    >
      <div
        aria-hidden="true"
        className="flex h-11 w-11 items-center justify-center rounded-[var(--dn-radius-lg,8px)] border border-[var(--dn-status-danger-border)] bg-[var(--dn-bg-surface)] text-[var(--dn-status-danger)]"
      >
        <AlertTriangle size={20} strokeWidth={1.9} />
      </div>
      <h3 className="mt-4 text-sm font-semibold uppercase tracking-[0.06em] text-[var(--dn-text-primary)]">
        {title}
      </h3>
      <p className="mt-2 max-w-sm text-xs font-medium leading-relaxed text-[var(--dn-text-secondary)]">
        {message || 'We ran into an issue connecting to the database server.'}
      </p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="dn-button mt-6 rounded-[var(--dn-radius-md,6px)] bg-[var(--dn-brand-primary-btn,#6741d9)] px-4 py-2 text-xs font-semibold text-[var(--dn-brand-primary-fg,#ffffff)] shadow-[var(--dn-shadow-xs)] transition-colors hover:bg-[var(--dn-brand-primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)] focus-visible:ring-offset-2"
        >
          Retry Connection
        </button>
      )}
    </div>
  );
}
