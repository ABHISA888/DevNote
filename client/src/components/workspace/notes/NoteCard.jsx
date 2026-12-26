import { Archive, FileText, Folder, Lock, Pin, User } from 'lucide-react';
import {
  formatNoteRelativeDate,
  getNoteAuthorLabel,
  getNotePreviewText,
} from './noteUtils';

/**
 * Reusable Note Card styled with Midnight Studio tokens.
 * Preserves backward compatibility with both `onSelect` and `onClick` callbacks.
 * Never makes API calls; treats `canEdit` / `note.canEdit` cleanly as presentation props.
 */
export default function NoteCard({
  note,
  isActive = false,
  onSelect,
  onClick,
  canEdit,
  showProject = false,
  className = '',
}) {
  if (!note) return null;

  const title = note.title?.trim() || 'Untitled Note';
  const previewText = getNotePreviewText(note.content);
  const updatedLabel = formatNoteRelativeDate(note.updatedAt || note.createdAt);
  const authorLabel = getNoteAuthorLabel(note);
  const projectName = note.project?.name || '';
  const tags = Array.isArray(note.tags) ? note.tags.filter(Boolean) : [];
  const effectiveCanEdit =
    typeof canEdit === 'boolean'
      ? canEdit
      : typeof note.canEdit === 'boolean'
        ? note.canEdit
        : true;

  const handleActivate = () => {
    const cb = onSelect || onClick;
    if (cb) cb(note);
  };

  return (
    <button
      type="button"
      onClick={handleActivate}
      aria-current={isActive ? 'true' : undefined}
      className={`group flex w-full flex-col rounded-[var(--dn-radius-lg)] border p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)] ${
        isActive
          ? 'border-[var(--dn-brand-primary)]/45 bg-[var(--dn-brand-primary-subtle)]'
          : 'border-transparent bg-transparent hover:border-[var(--dn-border-subtle)] hover:bg-[var(--dn-bg-elevated)]'
      } ${className}`.trim()}
    >
      {/* Top Row: Icon + Title + Status indicators */}
      <div className="flex w-full items-start justify-between gap-2">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <FileText
            size={14}
            aria-hidden="true"
            className={`shrink-0 ${
              isActive
                ? 'text-[var(--dn-brand-primary-text)]'
                : 'text-[var(--dn-text-muted)] group-hover:text-[var(--dn-text-secondary)]'
            }`}
          />
          <span
            className={`truncate text-xs font-semibold ${
              isActive
                ? 'text-[var(--dn-text-primary)]'
                : 'text-[var(--dn-text-primary)]'
            }`}
          >
            {title}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {!effectiveCanEdit && (
            <span
              title="Read-only access"
              aria-label="Read-only note"
              className="inline-flex items-center gap-0.5 rounded-[var(--dn-radius-sm)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] px-1.5 py-0.5 font-mono text-[9px] font-medium uppercase text-[var(--dn-text-muted)]"
            >
              <Lock size={9} aria-hidden="true" />
              <span>View</span>
            </span>
          )}
          {note.isArchived && (
            <Archive
              size={12}
              aria-label="Archived note"
              title="Archived"
              className="text-[var(--dn-status-warning)]"
            />
          )}
          {note.isPinned && (
            <Pin
              size={12}
              aria-label="Pinned note"
              className="text-[var(--dn-brand-primary-text)]"
            />
          )}
        </div>
      </div>

      {/* Content snippet */}
      <p className="mt-1.5 pl-[22px] text-[11px] leading-relaxed text-[var(--dn-text-secondary)] line-clamp-2">
        {previewText}
      </p>

      {/* Project chip & tags */}
      {(showProject && projectName) || tags.length > 0 ? (
        <div className="mt-2 flex flex-wrap items-center gap-1 pl-[22px]">
          {showProject && projectName && (
            <span className="inline-flex max-w-[140px] items-center gap-1 truncate rounded-[var(--dn-radius-sm)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] px-1.5 py-0.5 font-mono text-[9px] font-medium text-[var(--dn-text-secondary)]">
              <Folder
                size={9}
                aria-hidden="true"
                className="shrink-0 text-[var(--dn-brand-primary-text)]"
              />
              <span className="truncate">{projectName}</span>
            </span>
          )}
          {tags.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="rounded-[var(--dn-radius-sm)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] px-1.5 py-0.5 font-mono text-[9px] font-medium text-[var(--dn-text-muted)]"
            >
              #{tag}
            </span>
          ))}
          {tags.length > 3 && (
            <span className="font-mono text-[9px] text-[var(--dn-text-muted)]">
              +{tags.length - 3}
            </span>
          )}
        </div>
      ) : null}

      {/* Footer: Timestamp & optional Author */}
      <div className="mt-2.5 flex w-full items-center justify-between gap-2 pl-[22px] font-mono text-[10px] text-[var(--dn-text-muted)]">
        <span>{updatedLabel}</span>
        {authorLabel && (
          <span className="inline-flex max-w-[110px] items-center gap-1 truncate">
            <User size={9} aria-hidden="true" className="shrink-0" />
            <span className="truncate">{authorLabel}</span>
          </span>
        )}
      </div>
    </button>
  );
}
