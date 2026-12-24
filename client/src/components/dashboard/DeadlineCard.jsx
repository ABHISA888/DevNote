import { Clock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function DeadlineCard({
  id,
  title,
  timeLabel,
  timeColor,
  progressPercent = 0,
}) {
  const navigate = useNavigate();

  return (
    <button
      type="button"
      onClick={() => id && navigate(`/project/${id}`)}
      className="dn-card-lift group flex w-full items-center gap-4 rounded-[var(--dn-radius-md)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] p-4 text-left transition-colors hover:border-[var(--dn-border-default)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
    >
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--dn-radius-md)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] text-[var(--dn-text-secondary)]">
        <Clock size={18} strokeWidth={2} aria-hidden="true" />
      </div>

      <div className="min-w-0 flex-1 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <h4 className="truncate text-sm font-semibold text-[var(--dn-text-primary)] transition-colors group-hover:text-[var(--dn-brand-primary)]">
            {title}
          </h4>
          <span className={`shrink-0 font-mono text-xs ${timeColor}`}>{timeLabel}</span>
        </div>

        <div className="flex items-center gap-3">
          <div className="h-1 flex-1 overflow-hidden rounded-full bg-[var(--dn-bg-muted)]">
            <div
              className="h-full rounded-full bg-[var(--dn-brand-primary)] transition-[width] duration-[var(--dn-motion-slow)] ease-[var(--dn-spring-snappy)]"
              style={{ width: `${Math.min(100, Math.max(0, progressPercent))}%` }}
            />
          </div>
          <span className="shrink-0 font-mono text-[11px] font-medium text-[var(--dn-text-muted)]">
            {progressPercent}%
          </span>
        </div>
      </div>
    </button>
  );
}
