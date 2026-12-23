import { Check } from 'lucide-react';

export default function PasswordStrengthIndicator({ value = '' }) {
  const hasMinLength = value.length >= 8;
  const hasSymbol = /[^A-Za-z0-9]/.test(value);
  const hasUpper = /[A-Z]/.test(value);
  const hasLower = /[a-z]/.test(value);
  const hasNumber = /[0-9]/.test(value);

  let score = 0;
  if (value.length > 0) {
    if (hasMinLength) score++;
    if (hasSymbol) score++;
    if (hasUpper && hasLower) score++;
    if (hasNumber) score++;
  }

  const getBarColor = (index) => {
    if (score === 0) return 'bg-[var(--dn-bg-muted)]';
    if (score === 1) return index < 1 ? 'bg-[var(--dn-status-danger)]' : 'bg-[var(--dn-bg-muted)]';
    if (score === 2) return index < 2 ? 'bg-[var(--dn-status-warning)]' : 'bg-[var(--dn-bg-muted)]';
    if (score === 3) return index < 3 ? 'bg-[var(--dn-brand-primary)] opacity-75' : 'bg-[var(--dn-bg-muted)]';
    return 'bg-[var(--dn-brand-primary)]';
  };

  return (
    <div className="space-y-2 mt-2">
      <div className="flex gap-1 h-1 w-full" aria-hidden="true">
        {[0, 1, 2, 3].map((index) => (
          <div
            key={index}
            className={`h-full flex-1 rounded-full transition-colors duration-[var(--dn-duration-base)] ${getBarColor(
              index
            )}`}
          />
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px]">
        <div
          className={`flex items-center gap-1.5 transition-colors ${
            hasMinLength
              ? 'text-[var(--dn-brand-primary)] font-semibold'
              : 'text-[var(--dn-text-muted)]'
          }`}
        >
          <span
            aria-hidden="true"
            className={`flex h-3.5 w-3.5 items-center justify-center rounded-full border transition-colors ${
              hasMinLength
                ? 'border-[var(--dn-brand-primary)] bg-[var(--dn-brand-primary-subtle)] text-[var(--dn-brand-primary)]'
                : 'border-[var(--dn-border-strong)] bg-transparent text-transparent'
            }`}
          >
            <Check size={9} strokeWidth={3} />
          </span>
          <span>8+ characters</span>
        </div>

        <div
          className={`flex items-center gap-1.5 transition-colors ${
            hasSymbol
              ? 'text-[var(--dn-brand-primary)] font-semibold'
              : 'text-[var(--dn-text-muted)]'
          }`}
        >
          <span
            aria-hidden="true"
            className={`flex h-3.5 w-3.5 items-center justify-center rounded-full border transition-colors ${
              hasSymbol
                ? 'border-[var(--dn-brand-primary)] bg-[var(--dn-brand-primary-subtle)] text-[var(--dn-brand-primary)]'
                : 'border-[var(--dn-border-strong)] bg-transparent text-transparent'
            }`}
          >
            <Check size={9} strokeWidth={3} />
          </span>
          <span>One symbol</span>
        </div>
      </div>
    </div>
  );
}
