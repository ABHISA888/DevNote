import { useNavigate } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

export default function PinnedProjectCard({ id, title, badges = [], progressPercent = 0 }) {
  const navigate = useNavigate();

  return (
    <button
      type="button"
      onClick={() => id && navigate(`/project/${id}`)}
      className="dn-card-lift group w-full rounded-[var(--dn-radius-md)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] p-3.5 text-left transition-colors hover:border-[var(--dn-border-default)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1.5">
          <h4 className="truncate text-sm font-semibold text-[var(--dn-text-primary)] transition-colors group-hover:text-[var(--dn-brand-primary)]">
            {title}
          </h4>
          <ArrowUpRight
            size={13}
            aria-hidden="true"
            className="shrink-0 text-[var(--dn-text-muted)] opacity-0 transition-opacity group-hover:opacity-100"
          />
        </div>

        {badges.length > 0 && (
          <div className="flex shrink-0 gap-1">
            {badges.map((badge) => (
              <span
                key={badge}
                className="rounded-[var(--dn-radius-sm)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] px-1.5 py-0.5 font-mono text-[9px] font-medium uppercase tracking-wider text-[var(--dn-text-secondary)]"
              >
                {badge}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="mt-3 flex items-center justify-between gap-3">
        <div className="h-1 flex-1 overflow-hidden rounded-full bg-[var(--dn-bg-muted)]">
          <div
            className="h-full rounded-full bg-[var(--dn-brand-primary)] transition-[width] duration-[var(--dn-motion-slow)] ease-[var(--dn-spring-snappy)]"
            style={{ width: `${Math.min(100, Math.max(0, progressPercent))}%` }}
          />
        </div>
        <span className="font-mono text-[11px] font-medium text-[var(--dn-text-muted)]">
          {progressPercent}%
        </span>
      </div>
    </button>
  );
}
