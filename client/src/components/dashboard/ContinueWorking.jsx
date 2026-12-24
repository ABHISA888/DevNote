import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowUpRight, Calendar, FolderGit2, Pin, Plus, Star } from 'lucide-react';
import { SpotlightCard } from '../reactbits';
import { Button } from '../ui';
import { Github } from '../common/BrandIcons';
import { DN_EASE } from '../motion';

function getStatusBadgeClass(status) {
  switch (status) {
    case 'Completed':
      return 'border-[var(--dn-status-success-border)] bg-[var(--dn-status-success-bg)] text-[var(--dn-status-success)]';
    case 'In Progress':
    case 'ACTIVE':
      return 'border-[var(--dn-border-subtle)] bg-[var(--dn-brand-primary-subtle)] text-[var(--dn-brand-primary-text)]';
    case 'In Review':
      return 'border-[var(--dn-status-warning-border)] bg-[var(--dn-status-warning-bg)] text-[var(--dn-status-warning)]';
    default:
      return 'border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] text-[var(--dn-text-secondary)]';
  }
}

function getRepoLabel(project) {
  const raw = project.githubRepo || project.githubUrl || '';
  if (!raw) return null;
  try {
    if (raw.startsWith('http')) {
      const url = new URL(raw);
      return url.pathname.replace(/^\/+|\/+$/g, '');
    }
  } catch {
    // Fall back to raw text
  }
  return raw;
}

export default function ContinueWorking({
  projects = [],
  tasks = [],
  onNewProject,
  onImportGithub,
}) {
  const navigate = useNavigate();

  const focusProject = [...projects].sort(
    (a, b) => new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt)
  )[0];

  if (!focusProject) {
    return (
      <section
        aria-labelledby="continue-working-empty-heading"
        className="rounded-[var(--dn-radius-xl)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] p-6 shadow-[var(--dn-shadow-xs)] sm:p-7"
      >
        <div className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--dn-brand-primary-text)]">
              Continue Working
            </p>
            <h2
              id="continue-working-empty-heading"
              className="mt-1.5 text-lg font-semibold tracking-[-0.02em] text-[var(--dn-text-primary)]"
            >
              No active workspace selected
            </h2>
            <p className="mt-1 max-w-lg text-xs leading-relaxed text-[var(--dn-text-secondary)]">
              Create your first DevNote project or link an existing GitHub repository to track
              tasks, notes, and environment settings from here.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              variant="primary"
              size="sm"
              leftIcon={<Plus size={14} aria-hidden="true" />}
              onClick={onNewProject}
            >
              Create Project
            </Button>
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<Github size={14} aria-hidden="true" />}
              onClick={onImportGithub}
            >
              Import Repo
            </Button>
          </div>
        </div>
      </section>
    );
  }

  const projectId = focusProject._id || focusProject.id;
  const projectTasks = tasks.filter((t) => {
    const tProjectId = typeof t.project === 'object' ? t.project?._id || t.project?.id : t.project;
    return tProjectId === projectId;
  });

  const completedProjectTasks = projectTasks.filter((t) => t.status === 'Completed').length;
  const hasRealTasks = projectTasks.length > 0;

  let progressPercent = null;
  let progressLabel = null;
  if (hasRealTasks) {
    progressPercent = Math.round((completedProjectTasks / projectTasks.length) * 100);
    progressLabel = `${completedProjectTasks} of ${projectTasks.length} tasks completed`;
  } else if (focusProject.status === 'Completed') {
    progressPercent = 100;
    progressLabel = 'Marked completed';
  } else if (focusProject.status === 'In Review') {
    progressPercent = 75;
    progressLabel = 'In review stage';
  } else if (focusProject.status === 'In Progress' || focusProject.status === 'ACTIVE') {
    progressPercent = 50;
    progressLabel = 'Active build';
  }

  const updatedLabel = focusProject.updatedAt || focusProject.createdAt
    ? new Date(focusProject.updatedAt || focusProject.createdAt).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : null;

  const deadlineLabel = focusProject.deadline
    ? new Date(focusProject.deadline).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
      })
    : null;

  const repoLabel = getRepoLabel(focusProject);
  const techStack = Array.isArray(focusProject.techStack) ? focusProject.techStack : [];

  return (
    <SpotlightCard
      className="border border-[var(--dn-border-subtle)] p-6 sm:p-7"
      intensity={0.2}
      borderGlow={0.42}
      spotlightSize={260}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--dn-brand-primary-text)]">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--dn-brand-primary)]" aria-hidden="true" />
            Continue Working
          </span>
          {updatedLabel && (
            <>
              <span className="text-[var(--dn-text-muted)]" aria-hidden="true">
                &middot;
              </span>
              <span className="font-mono text-[11px] text-[var(--dn-text-muted)]">
                Updated {updatedLabel}
              </span>
            </>
          )}
        </div>

        <div className="flex items-center gap-2">
          {focusProject.isPinned && (
            <span
              title="Pinned project"
              className="inline-flex items-center gap-1 rounded-[var(--dn-radius-sm)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] px-2 py-0.5 font-mono text-[10px] text-[var(--dn-text-secondary)]"
            >
              <Pin size={11} className="text-[var(--dn-brand-primary-text)]" aria-hidden="true" />
              Pinned
            </span>
          )}
          {focusProject.isFavorite && (
            <span
              title="Favorite project"
              className="inline-flex items-center justify-center rounded-[var(--dn-radius-sm)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] p-1 text-[var(--dn-brand-primary-text)]"
              aria-label="Favorite project"
            >
              <Star size={11} className="fill-current" aria-hidden="true" />
            </span>
          )}
          <span
            className={`inline-flex items-center rounded-[var(--dn-radius-sm)] border px-2 py-0.5 font-mono text-[10px] font-medium ${getStatusBadgeClass(
              focusProject.status
            )}`}
          >
            {focusProject.status || 'Todo'}
          </span>
        </div>
      </div>

      <div className="mt-4 flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-xl font-semibold tracking-[-0.02em] text-[var(--dn-text-primary)] sm:text-2xl">
            {focusProject.name}
          </h2>
          <p className="mt-2 line-clamp-2 max-w-2xl text-sm leading-relaxed text-[var(--dn-text-secondary)]">
            {focusProject.description?.trim() || 'No workspace description recorded yet.'}
          </p>

          {(techStack.length > 0 || repoLabel) && (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {repoLabel && (
                <span className="inline-flex items-center gap-1.5 rounded-[var(--dn-radius-sm)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] px-2 py-0.5 font-mono text-[11px] text-[var(--dn-text-secondary)]">
                  <FolderGit2 size={12} className="text-[var(--dn-brand-primary-text)]" aria-hidden="true" />
                  <span className="max-w-[200px] truncate">{repoLabel}</span>
                </span>
              )}
              {techStack.slice(0, 5).map((tech) => (
                <span
                  key={tech}
                  className="rounded-[var(--dn-radius-sm)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] px-2 py-0.5 font-mono text-[11px] text-[var(--dn-text-secondary)]"
                >
                  {tech}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="flex shrink-0 flex-col items-start gap-2 sm:items-end">
          <Button
            variant="primary"
            size="md"
            rightIcon={<ArrowUpRight size={15} aria-hidden="true" />}
            onClick={() => projectId && navigate(`/project/${projectId}`)}
            className="active:scale-[0.98]"
          >
            Open Workspace
          </Button>
          {deadlineLabel && (
            <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[var(--dn-text-muted)]">
              <Calendar size={12} aria-hidden="true" />
              Due {deadlineLabel}
            </span>
          )}
        </div>
      </div>

      {progressPercent !== null && (
        <div className="mt-6 border-t border-[var(--dn-border-subtle)] pt-4">
          <div className="flex items-center justify-between font-mono text-[11px]">
            <span className="text-[var(--dn-text-muted)]">{progressLabel}</span>
            <span className="font-semibold text-[var(--dn-text-primary)]">{progressPercent}%</span>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--dn-bg-muted)]">
            <motion.div
              className="h-full rounded-full bg-[var(--dn-brand-primary)]"
              initial={false}
              animate={{ width: `${Math.min(100, Math.max(0, progressPercent))}%` }}
              transition={{ duration: 0.4, ease: DN_EASE }}
            />
          </div>
        </div>
      )}
    </SpotlightCard>
  );
}
