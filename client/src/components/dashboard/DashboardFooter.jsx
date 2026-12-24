import { Link } from 'react-router-dom';

export default function DashboardFooter() {
  return (
    <footer className="mt-auto flex flex-col items-center justify-between gap-3 border-t border-[var(--dn-border-subtle)] bg-[var(--dn-bg-canvas)] px-4 py-3.5 text-xs text-[var(--dn-text-muted)] sm:flex-row sm:px-6 lg:px-8">
      <div className="flex items-center gap-2 font-mono text-[11px]">
        <span>DevNote</span>
        <span aria-hidden="true">&middot;</span>
        <span>Developer Command Center</span>
      </div>

      <div className="flex items-center gap-5 text-[11px] font-medium">
        <Link
          to="/projects"
          className="transition-colors hover:text-[var(--dn-text-primary)]"
        >
          Projects
        </Link>
        <Link
          to="/tasks"
          className="transition-colors hover:text-[var(--dn-text-primary)]"
        >
          Tasks
        </Link>
        <Link
          to="/settings"
          className="transition-colors hover:text-[var(--dn-text-primary)]"
        >
          Settings
        </Link>
      </div>
    </footer>
  );
}
