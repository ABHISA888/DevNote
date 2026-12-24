import { Link } from 'react-router-dom';
import ProjectCard from './ProjectCard';
import EmptyState from '../common/EmptyState';
import { MotionFade } from '../motion';

function deriveProjectProgress(project) {
  if (Array.isArray(project.tasks) && project.tasks.length > 0) {
    const completed = project.tasks.filter((t) => t.status === 'Completed').length;
    return Math.round((completed / project.tasks.length) * 100);
  }
  if (project.status === 'Completed') return 100;
  if (project.status === 'In Review') return 75;
  if (project.status === 'In Progress') return 50;
  return undefined;
}

export default function RecentProjects({ projects = [] }) {
  const recentList = projects.slice(0, 4);

  return (
    <section
      aria-label="Recent projects"
      className="rounded-[var(--dn-radius-xl)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] p-6 shadow-[var(--dn-shadow-xs)]"
    >
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-base font-semibold tracking-[-0.015em] text-[var(--dn-text-primary)]">
          Recent Projects
        </h2>
        {projects.length > 0 && (
          <Link
            to="/projects"
            className="text-xs font-medium text-[var(--dn-brand-primary)] hover:underline underline-offset-2"
          >
            View all
          </Link>
        )}
      </div>

      {recentList.length === 0 ? (
        <EmptyState
          title="No project workspaces yet"
          description="Create your first project or import a GitHub repository using the actions above."
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {recentList.map((project, index) => (
            <MotionFade key={project._id || project.id} delay={index * 45}>
              <ProjectCard
                id={project._id || project.id}
                title={project.name}
                description={project.description}
                status={project.status}
                badges={project.techStack || []}
                updatedAt={project.updatedAt || project.createdAt}
                progress={deriveProjectProgress(project)}
                isPinned={Boolean(project.isPinned)}
                isFavorite={Boolean(project.isFavorite)}
              />
            </MotionFade>
          ))}
        </div>
      )}
    </section>
  );
}
