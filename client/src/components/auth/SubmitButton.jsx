import { Loader2 } from 'lucide-react';

export default function SubmitButton({ children, isLoading, ...props }) {
  return (
    <button
      type="submit"
      disabled={isLoading}
      aria-busy={isLoading || undefined}
      className="dn-button flex h-10 w-full items-center justify-center rounded-[var(--dn-radius-md)] bg-[var(--dn-brand-primary)] text-sm font-medium text-[var(--dn-brand-primary-fg)] shadow-[var(--dn-shadow-xs)] transition-colors duration-[var(--dn-duration-fast)] hover:bg-[var(--dn-brand-primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--dn-bg-surface)] disabled:cursor-not-allowed disabled:opacity-60"
      {...props}
    >
      {isLoading ? (
        <span className="flex items-center justify-center gap-2">
          <Loader2 size={15} className="dn-spin" aria-hidden="true" />
          <span>Creating Account…</span>
        </span>
      ) : (
        children
      )}
    </button>
  );
}
