/**
 * AuthCard component
 *
 * Primary elevated container wrapper for credential forms.
 */
export default function AuthCard({ children }) {
  return (
    <div className="w-full rounded-[var(--dn-radius-xl)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)] p-6 shadow-[var(--dn-shadow-sm)] sm:p-8">
      {children}
    </div>
  );
}
