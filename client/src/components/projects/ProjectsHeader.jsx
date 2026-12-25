import { Plus } from 'lucide-react';
import { Button } from '../ui';
import { Github } from '../common/BrandIcons';

export default function ProjectsHeader({
  totalCount = 0,
  activeCount = 0,
  pinnedCount = 0,
  onNewProjectClick,
  onImportGithubClick,
}) {
  const subtitle =
    totalCount > 0
      ? `${activeCount} active ${activeCount === 1 ? 'build' : 'builds'} · ${pinnedCount} pinned`
      : 'Initialize a project workspace or import a GitHub repository to begin.';

  return (
    <header className="mb-6 flex flex-col gap-4 border-b border-[var(--dn-border-subtle)] pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--dn-brand-primary-text)]">
          Project Studio
        </p>
        <div className="mt-1.5 flex items-center gap-3">
          <h1 className="text-2xl font-semibold tracking-[-0.025em] text-[var(--dn-text-primary)] sm:text-[28px]">
            Projects
          </h1>
          <span className="rounded-[var(--dn-radius-md)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] px-2 py-0.5 font-mono text-xs font-semibold text-[var(--dn-text-secondary)]">
            {totalCount}
          </span>
        </div>
        <p className="mt-1.5 text-sm text-[var(--dn-text-secondary)]">{subtitle}</p>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <Button
          variant="secondary"
          size="md"
          leftIcon={<Github size={15} aria-hidden="true" />}
          onClick={onImportGithubClick}
        >
          Import GitHub Repository
        </Button>

        <Button
          variant="primary"
          size="md"
          leftIcon={<Plus size={15} aria-hidden="true" />}
          onClick={onNewProjectClick}
        >
          New Project
        </Button>
      </div>
    </header>
  );
}
