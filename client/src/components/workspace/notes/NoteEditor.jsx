import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Archive,
  ArchiveRestore,
  CheckCircle2,
  Columns2,
  Edit3,
  Eye,
  Folder,
  Lock,
  PanelLeft,
  Pin,
  Plus,
  RefreshCw,
  Save,
  Trash2,
  User,
  X,
} from 'lucide-react';
import MarkdownToolbar from './MarkdownToolbar';
import MarkdownRenderer from './MarkdownRenderer';
import {
  computeMarkdownFormat,
  computeNoteMetrics,
  formatSavedTimestamp,
  getNoteAuthorLabel,
} from './noteUtils';

const MAX_TAGS = 15;
const MAX_TAG_LENGTH = 32;

/**
 * Controlled Midnight Studio Markdown Note Editor.
 * Supports Write / Split (lg+) / Preview modes, Stage 2 Toolbar + safe MarkdownRenderer,
 * tag management, explicit save lifecycle states, keyboard shortcuts, and Viewer read-only mode.
 */
export default function NoteEditor({
  note,
  draft,
  projectName = '',
  canEdit = true,
  saveState = 'saved',
  saveError = null,
  lastSavedAt = null,
  isPinning = false,
  isArchiving = false,
  onDraftChange,
  onSaveNow,
  onRetrySave,
  onTogglePin,
  onToggleArchive,
  onRequestDelete,
  onOpenMobileList,
}) {
  const noteId = note?._id || note?.id || '';
  const [viewMode, setViewMode] = useState(canEdit ? 'split' : 'preview');
  const [tagInput, setTagInput] = useState('');
  const textareaRef = useRef(null);

  const currentTitle = draft?.title ?? note?.title ?? '';
  const currentContent = draft?.content ?? note?.content ?? '';
  const currentTags = useMemo(
    () =>
      Array.isArray(draft?.tags)
        ? draft.tags
        : Array.isArray(note?.tags)
          ? note.tags
          : [],
    [draft?.tags, note?.tags]
  );

  // Reset transient view/tag input state when switching notes or permissions
  useEffect(() => {
    setTagInput('');
    setViewMode(canEdit ? 'split' : 'preview');
  }, [noteId, canEdit]);

  const metrics = useMemo(() => computeNoteMetrics(currentContent), [currentContent]);
  const authorLabel = useMemo(() => getNoteAuthorLabel(note), [note]);
  const savedTimeText = useMemo(
    () => formatSavedTimestamp(lastSavedAt || note?.updatedAt),
    [lastSavedAt, note?.updatedAt]
  );

  if (!note) return null;

  const emitDraftPatch = (patch) => {
    if (!canEdit) return;
    onDraftChange?.(noteId, {
      title: patch.title !== undefined ? patch.title : currentTitle,
      content: patch.content !== undefined ? patch.content : currentContent,
      tags: patch.tags !== undefined ? patch.tags : currentTags,
    });
  };

  const applyFormat = (actionId) => {
    if (!canEdit) return;
    const textarea = textareaRef.current;
    const start = textarea ? textarea.selectionStart : currentContent.length;
    const end = textarea ? textarea.selectionEnd : start;

    const { nextText, selectionStart, selectionEnd } = computeMarkdownFormat(
      currentContent,
      start,
      end,
      actionId
    );

    emitDraftPatch({ content: nextText });

    requestAnimationFrame(() => {
      if (textareaRef.current) {
        textareaRef.current.focus();
        textareaRef.current.setSelectionRange(selectionStart, selectionEnd);
      }
    });
  };

  const handleEditorKeyDown = (e) => {
    if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
    const key = e.key.toLowerCase();

    if (key === 's') {
      e.preventDefault();
      if (canEdit) {
        onSaveNow?.(noteId);
      }
      return;
    }

    // Formatting shortcuts scoped strictly to the Markdown textarea
    if (!canEdit || e.target !== textareaRef.current) return;

    if (key === 'b') {
      e.preventDefault();
      applyFormat('bold');
    } else if (key === 'i') {
      e.preventDefault();
      applyFormat('italic');
    } else if (key === 'k') {
      e.preventDefault();
      applyFormat('link');
    }
  };

  const addTag = (raw) => {
    if (!canEdit) return;
    const clean = String(raw || '')
      .replace(/,/g, '')
      .trim()
      .slice(0, MAX_TAG_LENGTH);
    if (!clean) return;
    if (currentTags.length >= MAX_TAGS) return;
    if (currentTags.some((t) => t.toLowerCase() === clean.toLowerCase())) {
      setTagInput('');
      return;
    }
    emitDraftPatch({ tags: [...currentTags, clean] });
    setTagInput('');
  };

  const handleTagKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      if (tagInput.trim()) {
        e.preventDefault();
        addTag(tagInput);
      }
    } else if (e.key === 'Backspace' && !tagInput && currentTags.length > 0) {
      emitDraftPatch({ tags: currentTags.slice(0, -1) });
    }
  };

  const removeTag = (target) => {
    if (!canEdit) return;
    emitDraftPatch({ tags: currentTags.filter((t) => t !== target) });
  };

  // On viewports < lg, 'split' collapses to Write pane cleanly so Preview & Write never crush horizontally
  const showWritePane = viewMode === 'write' || viewMode === 'split';
  const showPreviewPane = viewMode === 'preview' || viewMode === 'split';

  return (
    <div
      onKeyDown={handleEditorKeyDown}
      className="flex h-full min-h-0 flex-col overflow-hidden bg-[var(--dn-bg-surface)]"
    >
      {/* Top Action & Save Status Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)]/40 px-4 py-2.5 sm:px-5">
        <div className="flex min-w-0 items-center gap-2">
          {onOpenMobileList && (
            <button
              type="button"
              onClick={onOpenMobileList}
              aria-label="Open notes list"
              className="inline-flex h-8 items-center gap-1.5 rounded-[var(--dn-radius-md)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)] px-2.5 text-xs font-medium text-[var(--dn-text-primary)] transition-colors hover:bg-[var(--dn-bg-subtle)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)] md:hidden"
            >
              <PanelLeft size={13} aria-hidden="true" />
              <span>Notes</span>
            </button>
          )}

          {projectName && (
            <span className="inline-flex max-w-[180px] items-center gap-1.5 truncate rounded-[var(--dn-radius-md)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] px-2.5 py-1 font-mono text-[11px] font-medium text-[var(--dn-text-secondary)]">
              <Folder
                size={11}
                aria-hidden="true"
                className="shrink-0 text-[var(--dn-brand-primary-text)]"
              />
              <span className="truncate">{projectName}</span>
            </span>
          )}

          {note.isArchived && (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-[var(--dn-radius-sm)] border border-[var(--dn-status-warning-border)] bg-[var(--dn-status-warning-bg)] px-2 py-0.5 font-mono text-[10px] font-medium text-[var(--dn-status-warning)]">
              <Archive size={10} aria-hidden="true" />
              <span>Archived</span>
            </span>
          )}

          {!canEdit ? (
            <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-[var(--dn-radius-pill)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)] px-2.5 py-0.5 font-mono text-[10px] font-medium text-[var(--dn-text-muted)]">
              <Lock size={10} aria-hidden="true" />
              <span>Read-only (Viewer)</span>
            </span>
          ) : (
            <div
              role="status"
              aria-live="polite"
              className="flex flex-wrap items-center gap-2 text-xs"
            >
              {saveState === 'saving' && (
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium text-[var(--dn-brand-primary-text)]">
                  <RefreshCw size={12} className="animate-spin" aria-hidden="true" />
                  <span>Saving...</span>
                </span>
              )}

              {saveState === 'unsaved' && (
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium text-[var(--dn-status-warning)]">
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rounded-full bg-[var(--dn-status-warning)]"
                  />
                  <span>Unsaved changes</span>
                </span>
              )}

              {saveState === 'error' && (
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold text-[var(--dn-status-danger)]">
                  <AlertCircle size={12} aria-hidden="true" />
                  <span>Save failed</span>
                </span>
              )}

              {saveState === 'saved' && (
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium text-[var(--dn-status-success)]">
                  <CheckCircle2 size={12} aria-hidden="true" />
                  <span>Saved{savedTimeText ? ` at ${savedTimeText}` : ''}</span>
                </span>
              )}
            </div>
          )}
        </div>

        {/* Right Controls: Save/Retry, View Mode Switch, Pin, Delete */}
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          {canEdit && saveState === 'error' && onRetrySave && (
            <button
              type="button"
              onClick={() => onRetrySave(noteId)}
              className="inline-flex h-8 items-center gap-1 rounded-[var(--dn-radius-md)] border border-[var(--dn-status-danger-border)] bg-[var(--dn-status-danger-bg)] px-2.5 text-xs font-semibold text-[var(--dn-status-danger)] transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-status-danger)]"
            >
              <RefreshCw size={12} aria-hidden="true" />
              <span>Retry</span>
            </button>
          )}

          {canEdit && onSaveNow && (
            <button
              type="button"
              disabled={saveState === 'saving' || saveState === 'saved'}
              onClick={() => onSaveNow(noteId)}
              title="Save immediately (Ctrl+S)"
              aria-label="Save note immediately"
              className="inline-flex h-8 items-center gap-1.5 rounded-[var(--dn-radius-md)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)] px-2.5 text-xs font-medium text-[var(--dn-text-primary)] transition-colors hover:bg-[var(--dn-bg-subtle)] disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
            >
              <Save size={12} aria-hidden="true" />
              <span className="hidden sm:inline">Save</span>
            </button>
          )}

          {/* Write / Split (lg+) / Preview Mode Switch */}
          <div
            role="group"
            aria-label="Editor view mode"
            className="inline-flex items-center rounded-[var(--dn-radius-md)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] p-0.5"
          >
            {canEdit && (
              <button
                type="button"
                aria-pressed={viewMode === 'write'}
                onClick={() => setViewMode('write')}
                className={`inline-flex items-center gap-1 rounded-[var(--dn-radius-sm)] px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)] ${
                  viewMode === 'write'
                    ? 'bg-[var(--dn-brand-primary-btn)] text-[var(--dn-brand-primary-fg)]'
                    : 'text-[var(--dn-text-secondary)] hover:text-[var(--dn-text-primary)]'
                }`}
              >
                <Edit3 size={12} aria-hidden="true" />
                <span>Write</span>
              </button>
            )}

            {canEdit && (
              <button
                type="button"
                aria-pressed={viewMode === 'split'}
                onClick={() => setViewMode('split')}
                className={`hidden items-center gap-1 rounded-[var(--dn-radius-sm)] px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)] lg:inline-flex ${
                  viewMode === 'split'
                    ? 'bg-[var(--dn-brand-primary-btn)] text-[var(--dn-brand-primary-fg)]'
                    : 'text-[var(--dn-text-secondary)] hover:text-[var(--dn-text-primary)]'
                }`}
              >
                <Columns2 size={12} aria-hidden="true" />
                <span>Split</span>
              </button>
            )}

            <button
              type="button"
              aria-pressed={viewMode === 'preview'}
              onClick={() => setViewMode('preview')}
              className={`inline-flex items-center gap-1 rounded-[var(--dn-radius-sm)] px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)] ${
                viewMode === 'preview'
                  ? 'bg-[var(--dn-brand-primary-btn)] text-[var(--dn-brand-primary-fg)]'
                  : 'text-[var(--dn-text-secondary)] hover:text-[var(--dn-text-primary)]'
              }`}
            >
              <Eye size={12} aria-hidden="true" />
              <span>Preview</span>
            </button>
          </div>

          {canEdit && (
            <>
              <button
                type="button"
                disabled={isPinning}
                onClick={() => onTogglePin?.(note, !note.isPinned)}
                aria-pressed={Boolean(note.isPinned)}
                aria-label={note.isPinned ? 'Unpin note' : 'Pin note'}
                title={note.isPinned ? 'Unpin note' : 'Pin note'}
                className={`inline-flex h-8 w-8 items-center justify-center rounded-[var(--dn-radius-md)] border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)] disabled:opacity-50 ${
                  note.isPinned
                    ? 'border-[var(--dn-brand-primary)]/40 bg-[var(--dn-brand-primary-subtle)] text-[var(--dn-brand-primary-text)]'
                    : 'border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] text-[var(--dn-text-muted)] hover:text-[var(--dn-text-primary)]'
                }`}
              >
                <Pin size={14} aria-hidden="true" />
              </button>

              {onToggleArchive && (
                <button
                  type="button"
                  disabled={isArchiving}
                  onClick={() => onToggleArchive(note, !note.isArchived)}
                  aria-pressed={Boolean(note.isArchived)}
                  aria-label={note.isArchived ? 'Unarchive note' : 'Archive note'}
                  title={note.isArchived ? 'Restore from archive' : 'Archive note'}
                  className={`inline-flex h-8 w-8 items-center justify-center rounded-[var(--dn-radius-md)] border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)] disabled:opacity-50 ${
                    note.isArchived
                      ? 'border-[var(--dn-status-warning-border)] bg-[var(--dn-status-warning-bg)] text-[var(--dn-status-warning)]'
                      : 'border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] text-[var(--dn-text-muted)] hover:text-[var(--dn-text-primary)]'
                  }`}
                >
                  {note.isArchived ? (
                    <ArchiveRestore size={14} aria-hidden="true" />
                  ) : (
                    <Archive size={14} aria-hidden="true" />
                  )}
                </button>
              )}

              <button
                type="button"
                onClick={() => onRequestDelete?.(note)}
                aria-label="Delete note"
                title="Delete note"
                className="inline-flex h-8 w-8 items-center justify-center rounded-[var(--dn-radius-md)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] text-[var(--dn-text-muted)] transition-colors hover:border-[var(--dn-status-danger-border)] hover:bg-[var(--dn-status-danger-bg)] hover:text-[var(--dn-status-danger)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-status-danger)]"
              >
                <Trash2 size={14} aria-hidden="true" />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Inline Error Banner when Save Fails */}
      {canEdit && saveState === 'error' && saveError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--dn-status-danger-border)] bg-[var(--dn-status-danger-bg)] px-4 py-2 text-xs text-[var(--dn-status-danger)] sm:px-5"
        >
          <span>{saveError}</span>
          {onRetrySave && (
            <button
              type="button"
              onClick={() => onRetrySave(noteId)}
              className="font-semibold underline underline-offset-2 hover:opacity-80"
            >
              Retry now
            </button>
          )}
        </div>
      )}

      {/* Title & Tags Header */}
      <div className="shrink-0 border-b border-[var(--dn-border-subtle)] px-4 py-4 sm:px-6">
        <input
          type="text"
          value={currentTitle}
          onChange={(e) => emitDraftPatch({ title: e.target.value })}
          readOnly={!canEdit}
          maxLength={200}
          aria-label="Note title"
          placeholder={canEdit ? 'Untitled Note' : 'Untitled Note'}
          className="w-full bg-transparent text-xl font-semibold tracking-[-0.02em] text-[var(--dn-text-primary)] placeholder:text-[var(--dn-text-muted)] outline-none sm:text-2xl"
        />

        {/* Tags Editor */}
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          {currentTags.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center gap-1 rounded-full border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] py-0.5 pl-2.5 pr-1.5 font-mono text-[11px] font-medium text-[var(--dn-text-secondary)]"
            >
              <span>#{tag}</span>
              {canEdit && (
                <button
                  type="button"
                  onClick={() => removeTag(tag)}
                  aria-label={`Remove tag ${tag}`}
                  className="rounded-full p-0.5 text-[var(--dn-text-muted)] transition-colors hover:text-[var(--dn-status-danger)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
                >
                  <X size={11} aria-hidden="true" />
                </button>
              )}
            </span>
          ))}

          {canEdit && currentTags.length < MAX_TAGS && (
            <div className="inline-flex items-center gap-1">
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={handleTagKeyDown}
                maxLength={MAX_TAG_LENGTH}
                aria-label="Add tag"
                placeholder="Add tag..."
                className="h-6 w-24 rounded-full border border-dashed border-[var(--dn-border-default)] bg-transparent px-2.5 font-mono text-[11px] text-[var(--dn-text-primary)] placeholder:text-[var(--dn-text-muted)] outline-none transition-colors focus:w-32 focus:border-[var(--dn-border-focus)]"
              />
              {tagInput.trim() && (
                <button
                  type="button"
                  onClick={() => addTag(tagInput)}
                  aria-label="Confirm add tag"
                  className="inline-flex h-6 items-center gap-0.5 rounded-full border border-[var(--dn-border-default)] bg-[var(--dn-bg-elevated)] px-2 font-mono text-[10px] font-medium text-[var(--dn-text-primary)] hover:bg-[var(--dn-bg-subtle)]"
                >
                  <Plus size={10} aria-hidden="true" />
                  Add
                </button>
              )}
            </div>
          )}

          {!canEdit && currentTags.length === 0 && (
            <span className="font-mono text-[11px] text-[var(--dn-text-muted)]">
              No tags
            </span>
          )}
        </div>
      </div>

      {/* Formatting Toolbar (only shown when write/split visible & editable) */}
      {canEdit && showWritePane && (
        <MarkdownToolbar
          onFormat={applyFormat}
          disabled={!canEdit}
          className={viewMode === 'split' ? 'lg:px-5' : ''}
        />
      )}

      {/* Editor & Live Preview Split Container */}
      <div
        className={`min-h-0 flex-1 overflow-hidden ${
          viewMode === 'split' ? 'grid grid-cols-1 lg:grid-cols-2' : 'flex flex-col'
        }`}
      >
        {showWritePane && (
          <div
            className={`flex min-h-0 flex-1 flex-col overflow-hidden ${
              viewMode === 'split'
                ? 'border-[var(--dn-border-subtle)] lg:border-r'
                : ''
            }`}
          >
            <textarea
              ref={textareaRef}
              value={currentContent}
              onChange={(e) => emitDraftPatch({ content: e.target.value })}
              readOnly={!canEdit}
              maxLength={200000}
              aria-label="Markdown note content"
              placeholder={
                canEdit
                  ? 'Write technical notes, checklists, or ```code blocks``` in Markdown...'
                  : 'Empty note.'
              }
              className="h-full w-full flex-1 resize-none overflow-y-auto bg-transparent px-4 py-4 font-mono text-xs leading-relaxed text-[var(--dn-text-primary)] placeholder:text-[var(--dn-text-muted)] outline-none sm:px-6 sm:py-5 sm:text-[13px]"
            />
          </div>
        )}

        {showPreviewPane && (
          <div
            aria-label="Markdown live preview"
            className={`min-h-0 flex-1 overflow-y-auto bg-[var(--dn-bg-canvas)]/45 px-4 py-4 sm:px-6 sm:py-5 ${
              viewMode === 'split' ? 'hidden lg:block' : ''
            }`}
          >
            <MarkdownRenderer content={currentContent} />
          </div>
        )}
      </div>

      {/* Footer Status Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)]/40 px-4 py-2 font-mono text-[11px] text-[var(--dn-text-muted)] sm:px-5">
        <div className="flex items-center gap-3 tabular-nums">
          <span>
            {metrics.words} {metrics.words === 1 ? 'word' : 'words'}
          </span>
          <span aria-hidden="true">·</span>
          <span>
            {metrics.chars} {metrics.chars === 1 ? 'char' : 'chars'}
          </span>
          {authorLabel && (
            <>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <User size={10} aria-hidden="true" />
                {authorLabel}
              </span>
            </>
          )}
        </div>

        {canEdit && (
          <span className="hidden text-[10px] sm:inline">
            Shortcuts: Ctrl/Cmd+S save · Ctrl/Cmd+B bold · Ctrl/Cmd+I italic · Ctrl/Cmd+K link
          </span>
        )}
      </div>
    </div>
  );
}
