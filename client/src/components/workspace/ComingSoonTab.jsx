import { ArrowLeft } from 'lucide-react';

export default function ComingSoonTab({
  title,
  description,
  features = [],
  icon: Icon,
  onBackToOverview,
}) {
  return (
    <div className="mx-auto flex min-h-[460px] max-w-4xl items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
      <div className="w-full text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-[var(--dn-radius-xl)] border border-[var(--dn-brand-primary)]/30 bg-[var(--dn-brand-primary-subtle)] text-[var(--dn-brand-primary-text)]">
          <Icon size={28} strokeWidth={1.8} />
        </div>

        <h2 className="mt-5 text-2xl font-semibold tracking-tight text-[var(--dn-text-primary)]">{title}</h2>
        <p className="mt-1 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--dn-brand-primary-text)]">
          Planned Module
        </p>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[var(--dn-text-secondary)]">
          {description}
        </p>

        {features.length > 0 && (
          <div className="mx-auto mt-7 max-w-md rounded-[var(--dn-radius-xl)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] p-5 text-left shadow-[var(--dn-shadow-xs)]">
            <div className="flex items-center justify-between gap-4">
              <h3 className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--dn-text-muted)]">
                Scoped Capabilities
              </h3>
              <span className="inline-flex items-center rounded-[var(--dn-radius-sm)] border border-[var(--dn-status-warning-border)] bg-[var(--dn-status-warning-bg)] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-[var(--dn-status-warning)]">
                Planned
              </span>
            </div>

            <ul className="mt-4 space-y-2">
              {features.map((feature) => (
                <li key={feature} className="flex items-center gap-2 text-xs font-medium text-[var(--dn-text-secondary)]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--dn-brand-primary)]" />
                  {feature}
                </li>
              ))}
            </ul>
          </div>
        )}

        <button
          type="button"
          onClick={onBackToOverview}
          className="mt-7 inline-flex items-center justify-center gap-2 rounded-[var(--dn-radius-md)] bg-[var(--dn-brand-primary-btn)] px-5 py-2.5 text-xs font-semibold text-[var(--dn-brand-primary-fg)] transition-colors hover:bg-[var(--dn-brand-primary-hover)]"
        >
          <ArrowLeft size={14} />
          Back to Overview
        </button>
      </div>
    </div>
  );
}
