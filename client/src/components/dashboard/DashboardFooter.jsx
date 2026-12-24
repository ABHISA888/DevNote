import { Link } from 'react-router-dom';

export default function DashboardFooter() {
  return (
    <footer className="mt-auto flex flex-col items-center justify-between gap-4 border-t border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] px-6 py-5 text-xs text-[var(--dn-text-muted)] sm:flex-row sm:px-8">
      <div className="flex items-center gap-2 font-mono text-[11px]">
        <span>DevNote Workspace</span>
      </div>

      <div className="flex items-center gap-6 font-medium">
        <Link
          to="/projects"
          className="transition-colors hover:text-[var(--dn-text-primary)]"
        >
          Projects
        </Link>
        <Link
          to="/settings"
          className="transition-colors hover:text-[var(--dn-text-primary)]"
        >
          Settings
        </Link>
        <div className="inline-flex items-center gap-2 font-mono text-[11px] text-[var(--dn-brand-primary)]">
          <span
            aria-hidden="true"
            className="h-1.5 w-1.5 rounded-full bg-[var(--dn-brand-primary)]"
          />
          <span>WORKSPACE ACTIVE</span>
        </div>
      </div>
    </footer>
  );
}
