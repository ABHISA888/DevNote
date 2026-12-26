import {
  Bold,
  Code,
  FileCode2,
  Heading1,
  Heading2,
  Heading3,
  Italic,
  Link2,
  List,
  ListOrdered,
  ListTodo,
  Quote,
  Table2,
} from 'lucide-react';

const TOOLBAR_GROUPS = [
  {
    id: 'headings',
    actions: [
      { id: 'h1', label: 'Heading 1', shortcut: null, Icon: Heading1 },
      { id: 'h2', label: 'Heading 2', shortcut: null, Icon: Heading2 },
      { id: 'h3', label: 'Heading 3', shortcut: null, Icon: Heading3 },
    ],
  },
  {
    id: 'emphasis',
    actions: [
      { id: 'bold', label: 'Bold', shortcut: 'Ctrl+B', Icon: Bold },
      { id: 'italic', label: 'Italic', shortcut: 'Ctrl+I', Icon: Italic },
      { id: 'inlineCode', label: 'Inline Code', shortcut: null, Icon: Code },
    ],
  },
  {
    id: 'lists',
    actions: [
      { id: 'bullet', label: 'Bulleted List', shortcut: null, Icon: List },
      { id: 'number', label: 'Numbered List', shortcut: null, Icon: ListOrdered },
      { id: 'checklist', label: 'Checklist', shortcut: null, Icon: ListTodo },
    ],
  },
  {
    id: 'blocks',
    actions: [
      { id: 'quote', label: 'Blockquote', shortcut: null, Icon: Quote },
      { id: 'link', label: 'Insert Link', shortcut: 'Ctrl+K', Icon: Link2 },
      { id: 'codeBlock', label: 'Fenced Code Block', shortcut: null, Icon: FileCode2 },
      { id: 'table', label: 'Insert Table', shortcut: null, Icon: Table2 },
    ],
  },
];

/**
 * Pure presentational Markdown formatting toolbar.
 * Delegates formatting insertion to the parent via `onFormat(actionId)`.
 */
export default function MarkdownToolbar({
  onFormat,
  disabled = false,
  className = '',
}) {
  return (
    <div
      role="toolbar"
      aria-label="Markdown formatting toolbar"
      className={`flex flex-wrap items-center gap-1 border-b border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)]/60 px-3 py-1.5 select-none ${className}`.trim()}
    >
      {TOOLBAR_GROUPS.map((group, groupIdx) => (
        <div key={group.id} className="flex items-center gap-0.5">
          {groupIdx > 0 && (
            <span
              aria-hidden="true"
              className="mx-1 h-4 w-px bg-[var(--dn-border-subtle)]"
            />
          )}
          {group.actions.map((action) => {
            const Icon = action.Icon;
            const titleText = action.shortcut
              ? `${action.label} (${action.shortcut})`
              : action.label;

            return (
              <button
                key={action.id}
                type="button"
                disabled={disabled}
                onClick={() => onFormat?.(action.id)}
                title={titleText}
                aria-label={action.label}
                className="inline-flex h-7 w-7 items-center justify-center rounded-[var(--dn-radius-sm)] text-[var(--dn-text-secondary)] transition-colors hover:bg-[var(--dn-bg-subtle)] hover:text-[var(--dn-text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)] disabled:pointer-events-none disabled:opacity-40"
              >
                <Icon size={14} strokeWidth={2} aria-hidden="true" />
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}
