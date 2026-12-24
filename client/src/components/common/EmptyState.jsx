import { FolderOpen } from 'lucide-react';

/**
 * Editorial empty-state view compatible with light and dark semantic tokens.
 */
export default function EmptyState({
  icon = null,
  title = 'Nothing here yet',
  description = 'Items you create or collaborate on will appear here.',
  action = null,
  className = '',
}) {
  return (
    <div
      className={`flex min-h-[220px] w-full flex-col items-center justify-center rounded-[var(--dn-radius-xl,10px)] border border-dashed border-[var(--dn-border-default,#343746)] bg-[var(--dn-bg-subtle,#181922)]/60 px-6 py-10 text-center ${className}`.trim()}
    >
      <div
        className="flex h-11 w-11 items-center justify-center rounded-[var(--dn-radius-lg,8px)] border border-[var(--dn-border-subtle,#292b36)] bg-[var(--dn-bg-surface,#13141c)] text-[var(--dn-text-muted,#888c9e)] shadow-[var(--dn-shadow-xs)]"
        aria-hidden="true"
      >
        {icon || <FolderOpen size={20} strokeWidth={1.75} />}
      </div>
      <h3 className="mt-4 text-sm font-semibold tracking-[-0.01em] text-[var(--dn-text-primary,#f5f6fa)]">
        {title}
      </h3>
      {description && (
        <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-[var(--dn-text-muted,#888c9e)]">
          {description}
        </p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
