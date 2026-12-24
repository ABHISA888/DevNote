import { motion } from 'motion/react';
import { Check } from 'lucide-react';
import { DN_EASE } from '../motion';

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

  const getSegmentFillClass = () => {
    if (score <= 1) return 'bg-[var(--dn-status-danger)]';
    if (score === 2) return 'bg-[var(--dn-status-warning)]';
    return 'bg-[var(--dn-brand-primary)]';
  };

  return (
    <div className="mt-2 space-y-2">
      <div className="flex h-1 w-full gap-1" aria-hidden="true">
        {[0, 1, 2, 3].map((index) => {
          const active = index < score;
          return (
            <div
              key={index}
              className="relative h-full flex-1 overflow-hidden rounded-full bg-[var(--dn-bg-muted)]"
            >
              <motion.div
                initial={false}
                animate={{ scaleX: active ? 1 : 0 }}
                transition={{ duration: 0.2, ease: DN_EASE }}
                style={{ transformOrigin: 'left center' }}
                className={`h-full w-full ${getSegmentFillClass()}`}
              />
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px]">
        <div
          className={`flex items-center gap-1.5 transition-colors ${
            hasMinLength
              ? 'font-semibold text-[var(--dn-brand-primary-text)]'
              : 'text-[var(--dn-text-muted)]'
          }`}
        >
          <span
            aria-hidden="true"
            className={`flex h-3.5 w-3.5 items-center justify-center rounded-full border transition-colors ${
              hasMinLength
                ? 'border-[var(--dn-brand-primary)] bg-[var(--dn-brand-primary-subtle)] text-[var(--dn-brand-primary-text)]'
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
              ? 'font-semibold text-[var(--dn-brand-primary-text)]'
              : 'text-[var(--dn-text-muted)]'
          }`}
        >
          <span
            aria-hidden="true"
            className={`flex h-3.5 w-3.5 items-center justify-center rounded-full border transition-colors ${
              hasSymbol
                ? 'border-[var(--dn-brand-primary)] bg-[var(--dn-brand-primary-subtle)] text-[var(--dn-brand-primary-text)]'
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
