import { Archive, Clock, FileText, Pin, Plus, RotateCcw } from 'lucide-react';
import NoteCard from './NoteCard';

function NoteSection({
  title,
  count,
  Icon,
  iconClassName = 'text-[var(--dn-text-muted)]',
  notes,
  activeNoteId,
  onSelectNote,
  showProject,
  canEdit,
}) {
  if (!notes || notes.length === 0) return null;

  return (
    <div>
      <div className="mb-1.5 flex items-center gap-1.5 px-2">
        <Icon size={11} aria-hidden="true" className={iconClassName} />
        <h4 className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--dn-text-muted)]">
          {title}
        </h4>
        <span className="rounded-full border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] px-1.5 font-mono text-[9px] tabular-nums text-[var(--dn-text-muted)]">
          {count}
        </span>
      </div>
      <div className="space-y-1">
        {notes.map((note) => {
          const id = note._id || note.id;
          return (
            <NoteCard
              key={id}
              note={note}
              isActive={id === activeNoteId}
              onSelect={onSelectNote}
              showProject={showProject}
              canEdit={canEdit}
            />
          );
        })}
      </div>
    </div>
  );
}

/**
 * Reusable Notes collection list with Midnight Studio loading skeletons,
 * filter-aware empty state, and grouped Pinned/Recent/Archived sections.
 */
export default function NotesList({
  notes = [],
  activeNoteId = null,
  onSelectNote,
  onNoteSelect,
  loading = false,
  showProject = false,
  hasActiveFilters = false,
  canEdit = true,
  emptyTitle,
  emptyDescription,
  onCreateNote,
  onClearFilters,
  className = '',
}) {
  const handleSelect = onSelectNote || onNoteSelect;

  if (loading) {
    return (
      <div
        role="status"
        aria-label="Loading notes"
        className={`flex-1 space-y-2.5 overflow-hidden py-1 ${className}`.trim()}
      >
        {[1, 2, 3, 4].map((slot) => (
          <div
            key={slot}
            className="h-20 w-full animate-pulse rounded-[var(--dn-radius-lg)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)]"
          />
        ))}
      </div>
    );
  }

  if (!Array.isArray(notes) || notes.length === 0) {
    const resolvedTitle =
      emptyTitle ||
      (hasActiveFilters ? 'No matching notes' : 'No notes yet');
    const resolvedDescription =
      emptyDescription ||
      (hasActiveFilters
        ? 'Adjust your search terms, project filter, or tag filter to see notes.'
        : 'Capture technical docs, architecture decisions, and project snippets in Markdown.');

    return (
      <div
        className={`flex flex-1 flex-col items-center justify-center rounded-[var(--dn-radius-lg)] border border-dashed border-[var(--dn-border-subtle)] px-4 py-10 text-center ${className}`.trim()}
      >
        <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] text-[var(--dn-text-muted)]">
          <FileText size={18} aria-hidden="true" />
        </div>
        <h3 className="text-xs font-semibold text-[var(--dn-text-primary)]">
          {resolvedTitle}
        </h3>
        <p className="mt-1 max-w-[230px] text-[11px] leading-relaxed text-[var(--dn-text-secondary)]">
          {resolvedDescription}
        </p>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          {hasActiveFilters && onClearFilters && (
            <button
              type="button"
              onClick={onClearFilters}
              className="inline-flex items-center gap-1 rounded-[var(--dn-radius-md)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--dn-text-primary)] transition-colors hover:bg-[var(--dn-bg-subtle)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
            >
              <RotateCcw size={11} aria-hidden="true" />
              <span>Reset filters</span>
            </button>
          )}
          {canEdit && onCreateNote && !hasActiveFilters && (
            <button
              type="button"
              onClick={onCreateNote}
              className="inline-flex items-center gap-1 rounded-[var(--dn-radius-md)] bg-[var(--dn-brand-primary-btn)] px-3 py-1.5 text-xs font-semibold text-[var(--dn-brand-primary-fg)] transition-colors hover:bg-[var(--dn-brand-primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
            >
              <Plus size={12} aria-hidden="true" />
              <span>New Note</span>
            </button>
          )}
        </div>
      </div>
    );
  }

  const pinnedNotes = notes.filter((n) => n.isPinned && !n.isArchived);
  const recentNotes = notes.filter((n) => !n.isPinned && !n.isArchived);
  const archivedNotes = notes.filter((n) => n.isArchived);

  return (
    <div
      className={`flex-1 space-y-5 overflow-y-auto pr-1 ${className}`.trim()}
    >
      <NoteSection
        title="Pinned"
        count={pinnedNotes.length}
        Icon={Pin}
        iconClassName="text-[var(--dn-brand-primary-text)]"
        notes={pinnedNotes}
        activeNoteId={activeNoteId}
        onSelectNote={handleSelect}
        showProject={showProject}
        canEdit={canEdit}
      />

      <NoteSection
        title="Recent"
        count={recentNotes.length}
        Icon={Clock}
        notes={recentNotes}
        activeNoteId={activeNoteId}
        onSelectNote={handleSelect}
        showProject={showProject}
        canEdit={canEdit}
      />

      <NoteSection
        title="Archived"
        count={archivedNotes.length}
        Icon={Archive}
        notes={archivedNotes}
        activeNoteId={activeNoteId}
        onSelectNote={handleSelect}
        showProject={showProject}
        canEdit={canEdit}
      />
    </div>
  );
}
