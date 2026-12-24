import { useNavigate } from 'react-router-dom';
import { ArrowUpRight, Pin, Star } from 'lucide-react';
import { SpotlightCard } from '../reactbits';

function getStatusStyles(status) {
  switch (status) {
    case 'Completed':
      return 'border-[var(--dn-status-success-border)] bg-[var(--dn-status-success-bg)] text-[var(--dn-status-success)]';
    case 'In Progress':
    case 'ACTIVE':
      return 'border-[var(--dn-border-subtle)] bg-[var(--dn-brand-primary-subtle)] text-[var(--dn-brand-primary)]';
    case 'In Review':
      return 'border-[var(--dn-status-warning-border)] bg-[var(--dn-status-warning-bg)] text-[var(--dn-status-warning)]';
    default:
      return 'border-[var(--dn-border-subtle)] bg-[var(--dn-bg-subtle)] text-[var(--dn-text-secondary)]';
  }
}

export default function ProjectCard({
  id,
  title,
  description,
  status = 'Todo',
  badges = [],
  updatedAt,
  progress,
  isPinned = false,
  isFavorite = false,
}) {
  const navigate = useNavigate();
  const formattedDate = updatedAt
    ? new Date(updatedAt).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : null;

  return (
    <SpotlightCard
      className="dn-card-lift flex h-full flex-col justify-between p-5"
      intensity={0.18}
      borderGlow={0.36}
      spotlightSize={210}
    >
      <div>
        {/* Header Metadata Row */}
        <div className="flex items-center justify-between gap-2">
          <span
            className={`inline-flex items-center rounded-[var(--dn-radius-sm)] border px-2 py-0.5 text-[11px] font-medium ${getStatusStyles(
              status
            )}`}
          >
            {status}
          </span>

          <div className="flex items-center gap-1.5 text-[var(--dn-text-muted)]">
            {isPinned && (
              <span title="Pinned project" aria-label="Pinned project">
                <Pin size={13} className="text-[var(--dn-brand-primary)]" />
              </span>
            )}
            {isFavorite && (
              <span title="Favorite project" aria-label="Favorite project">
                <Star
                  size={13}
                  className="fill-current text-[var(--dn-accent-champagne-text)]"
                />
              </span>
            )}
          </div>
        </div>

        {/* Title & Description */}
        <h3 className="mt-3.5 line-clamp-1 text-base font-semibold tracking-[-0.015em] text-[var(--dn-text-primary)]">
          {title}
        </h3>
        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[var(--dn-text-secondary)]">
          {description}
        </p>

        {/* Tech Stack */}
        {badges.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {badges.slice(0, 3).map((badge) => (
              <span
                key={badge}
                className="rounded-[var(--dn-radius-sm)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] px-2 py-0.5 font-mono text-[10px] font-medium text-[var(--dn-text-secondary)]"
              >
                {badge}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Footer Metadata & Action */}
      <div className="mt-5 space-y-3 border-t border-[var(--dn-border-subtle)] pt-3.5">
        {typeof progress === 'number' && (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between font-mono text-[10px] text-[var(--dn-text-muted)]">
              <span>Progress</span>
              <span>{progress}%</span>
            </div>
            <div className="h-1 w-full overflow-hidden rounded-full bg-[var(--dn-bg-muted)]">
              <div
                className="h-full rounded-full bg-[var(--dn-brand-primary)] transition-[width] duration-[var(--dn-motion-slow)] ease-[var(--dn-spring-snappy)]"
                style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
              />
            </div>
          </div>
        )}

        <div className="flex items-center justify-between gap-2">
          {formattedDate ? (
            <span className="font-mono text-[11px] text-[var(--dn-text-muted)]">
              Updated {formattedDate}
            </span>
          ) : (
            <span />
          )}

          <button
            type="button"
            onClick={() => id && navigate(`/project/${id}`)}
            className="inline-flex items-center gap-1 rounded-[var(--dn-radius-md)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--dn-text-primary)] transition-colors hover:border-[var(--dn-brand-primary)] hover:bg-[var(--dn-brand-primary-subtle)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
          >
            <span>Open Project</span>
            <ArrowUpRight size={13} aria-hidden="true" />
          </button>
        </div>
      </div>
    </SpotlightCard>
  );
}
