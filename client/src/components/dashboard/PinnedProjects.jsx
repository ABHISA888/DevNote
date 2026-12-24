import { Pin } from 'lucide-react';
import PinnedProjectCard from './PinnedProjectCard';

export default function PinnedProjects({ projects = [] }) {
  const pinnedList = projects.filter((p) => p.isFavorite || p.isPinned).slice(0, 3);

  const getProgress = (status) => {
    if (status === 'Completed') return 100;
    if (status === 'In Review') return 75;
    if (status === 'In Progress') return 50;
    return 0;
  };

  return (
    <section
      aria-labelledby="pinned-projects-heading"
      className="rounded-[var(--dn-radius-lg)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] p-6 shadow-[var(--dn-shadow-xs)]"
    >
      <div className="mb-5 flex items-center justify-between">
        <h2
          id="pinned-projects-heading"
          className="text-base font-semibold tracking-[-0.015em] text-[var(--dn-text-primary)]"
        >
          Pinned Projects
        </h2>
        <span className="flex h-7 w-7 items-center justify-center rounded-[var(--dn-radius-md)] bg-[var(--dn-brand-primary-subtle)] text-[var(--dn-brand-primary)]">
          <Pin size={14} aria-hidden="true" />
        </span>
      </div>

      <div className="flex flex-col gap-3">
        {pinnedList.length === 0 ? (
          <p className="py-3 text-xs font-medium text-[var(--dn-text-muted)]">
            No pinned projects yet. Favorite or pin a project to keep it within reach.
          </p>
        ) : (
          pinnedList.map((project) => (
            <PinnedProjectCard
              key={project._id || project.id}
              id={project._id || project.id}
              title={project.name}
              badges={(project.techStack || []).slice(0, 2)}
              progressPercent={getProgress(project.status)}
            />
          ))
        )}
      </div>
    </section>
  );
}
