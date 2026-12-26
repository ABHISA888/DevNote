import { Link, useLocation } from 'react-router-dom';

export default function DashboardFooter({ onNavigate }) {
  const location = useLocation();

  const handleLinkClick = (e, path, label) => {
    if (onNavigate && location.pathname !== path) {
      e.preventDefault();
      onNavigate(path, label);
    }
  };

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
          onClick={(e) => handleLinkClick(e, '/projects', 'Projects')}
          className="transition-colors hover:text-[var(--dn-text-primary)]"
        >
          Projects
        </Link>
        <Link
          to="/tasks"
          onClick={(e) => handleLinkClick(e, '/tasks', 'Tasks')}
          className="transition-colors hover:text-[var(--dn-text-primary)]"
        >
          Tasks
        </Link>
        <Link
          to="/settings"
          onClick={(e) => handleLinkClick(e, '/settings', 'Settings')}
          className="transition-colors hover:text-[var(--dn-text-primary)]"
        >
          Settings
        </Link>
      </div>
    </footer>
  );
}
