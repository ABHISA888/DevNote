/**
 * AuthCard — Primary elevated container for Midnight Studio credential forms.
 */
export default function AuthCard({ children }) {
  return (
    <div className="w-full rounded-[var(--dn-radius-xl)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)] p-6 shadow-[var(--dn-shadow-md)] sm:p-8">
      {children}
    </div>
  );
}
