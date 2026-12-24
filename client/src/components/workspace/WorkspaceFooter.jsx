export default function WorkspaceFooter() {
  return (
    <footer className="mt-auto border-t border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] px-4 py-3 sm:px-6">
      <div className="mx-auto flex max-w-7xl flex-col gap-2 font-mono text-[11px] text-[var(--dn-text-muted)] sm:flex-row sm:items-center sm:justify-between">
        <span>DevNote Workspace</span>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[var(--dn-status-success)]" aria-hidden="true" />
            <span>Workspace Ready</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
