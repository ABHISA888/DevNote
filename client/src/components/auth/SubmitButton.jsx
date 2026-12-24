import { Loader2 } from 'lucide-react';

export default function SubmitButton({ children, isLoading, loadingLabel = 'Creating Account…', ...props }) {
  return (
    <button
      type="submit"
      disabled={isLoading}
      aria-busy={isLoading || undefined}
      className="dn-button flex h-10 w-full items-center justify-center rounded-[var(--dn-radius-md)] bg-[var(--dn-brand-primary-btn)] text-sm font-medium text-[var(--dn-brand-primary-fg)] shadow-[var(--dn-shadow-xs)] transition-all duration-[var(--dn-duration-fast)] hover:bg-[var(--dn-brand-primary-hover)] active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--dn-bg-surface)] disabled:cursor-not-allowed disabled:opacity-60 disabled:active:scale-100"
      {...props}
    >
      {isLoading ? (
        <span className="flex items-center justify-center gap-2">
          <Loader2 size={15} className="dn-spin" aria-hidden="true" />
          <span>{loadingLabel}</span>
        </span>
      ) : (
        children
      )}
    </button>
  );
}
