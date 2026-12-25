import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowUpRight, ExternalLink, Layers, Pin, Star } from 'lucide-react';
import { Github } from '../common/BrandIcons';
import SpotlightCard from '../reactbits/SpotlightCard';
import { Button } from '../ui';
import { DN_EASE } from '../motion';

function getSafeColor(hex) {
  return typeof hex === 'string' && /^#[0-9a-f]{3,8}$/i.test(hex.trim())
    ? hex.trim()
    : '#8B5CF6';
}

function getStatusBadgeClass(status) {
  switch (status) {
    case 'Completed':
      return 'border-[var(--dn-status-success-border)] bg-[var(--dn-status-success-bg)] text-[var(--dn-status-success)]';
    case 'In Progress':
    case 'ACTIVE':
      return 'border-[var(--dn-brand-primary)]/35 bg-[var(--dn-brand-primary-subtle)] text-[var(--dn-brand-primary-text)]';
    case 'In Review':
      return 'border-[var(--dn-status-warning-border)] bg-[var(--dn-status-warning-bg)] text-[var(--dn-status-warning)]';
    default:
      return 'border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] text-[var(--dn-text-secondary)]';
  }
}

export default function ContinueWorkingProject({ projects = [], tasksByProjectId = {} }) {
  const navigate = useNavigate();

  if (!projects || projects.length === 0) {
    return null;
  }

  const latest = [...projects].sort(
    (a, b) => new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt)
  )[0];

  if (!latest) return null;

  const projectId = latest._id || latest.id;
  const techStack = Array.isArray(latest.techStack) ? latest.techStack : [];
  const taskStats = tasksByProjectId[projectId];
  const hasRealTasks = taskStats && taskStats.total > 0;
  const progressPercent = hasRealTasks
    ? Math.round((taskStats.completed / taskStats.total) * 100)
    : null;

  const updatedDate = latest.updatedAt || latest.createdAt
    ? new Date(latest.updatedAt || latest.createdAt).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : null;

  return (
    <section aria-labelledby="projects-continue-heading" className="mb-6">
      <SpotlightCard
        className="border border-[var(--dn-border-default)] p-5 shadow-[var(--dn-shadow-sm)] sm:p-6"
        intensity={0.18}
        borderGlow={0.38}
        spotlightSize={260}
      >
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <span
              aria-hidden="true"
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: getSafeColor(latest.themeColor) }}
            />
            <span
              id="projects-continue-heading"
              className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--dn-brand-primary-text)]"
            >
              Continue Working
            </span>
            {updatedDate && (
              <>
                <span className="text-[var(--dn-text-muted)]" aria-hidden="true">
                  &middot;
                </span>
                <span className="font-mono text-[11px] text-[var(--dn-text-muted)]">
                  Updated {updatedDate}
                </span>
              </>
            )}
          </div>

          <div className="flex items-center gap-2">
            {latest.category && (
              <span className="rounded-[var(--dn-radius-sm)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] px-2 py-0.5 font-mono text-[10px] text-[var(--dn-text-secondary)]">
                {latest.category}
              </span>
            )}
            <span
              className={`rounded-[var(--dn-radius-sm)] border px-2 py-0.5 font-mono text-[10px] font-medium ${getStatusBadgeClass(
                latest.status
              )}`}
            >
              {latest.status || 'Todo'}
            </span>
            {latest.isPinned && (
              <Pin size={12} className="text-[var(--dn-brand-primary-text)]" aria-label="Pinned" />
            )}
            {latest.isFavorite && (
              <Star
                size={12}
                className="fill-current text-[var(--dn-brand-primary-text)]"
                aria-label="Favorite"
              />
            )}
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div className="min-w-0 flex-1">
            <h2 className="truncate text-lg font-semibold tracking-[-0.02em] text-[var(--dn-text-primary)] sm:text-xl">
              {latest.name}
            </h2>
            <p className="mt-1.5 line-clamp-2 max-w-3xl text-xs leading-relaxed text-[var(--dn-text-secondary)] sm:text-sm">
              {latest.description}
            </p>

            {techStack.length > 0 && (
              <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
                {techStack.slice(0, 5).map((tech) => (
                  <span
                    key={tech}
                    className="rounded-[var(--dn-radius-sm)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] px-2 py-0.5 font-mono text-[11px] text-[var(--dn-text-secondary)]"
                  >
                    {tech}
                  </span>
                ))}
                {techStack.length > 5 && (
                  <span className="font-mono text-[11px] text-[var(--dn-text-muted)]">
                    +{techStack.length - 5}
                  </span>
                )}
              </div>
            )}
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2 md:flex-col md:items-end">
            <Button
              variant="primary"
              size="md"
              rightIcon={<ArrowUpRight size={15} aria-hidden="true" />}
              onClick={() => projectId && navigate(`/project/${projectId}`)}
            >
              Open Workspace
            </Button>

            <div className="flex items-center gap-2">
              {latest.githubUrl && (
                <a
                  href={latest.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-[var(--dn-radius-sm)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] px-2 py-1 font-mono text-[10px] text-[var(--dn-text-secondary)] transition-colors hover:border-[var(--dn-border-default)] hover:text-[var(--dn-text-primary)]"
                >
                  <Github size={11} aria-hidden="true" />
                  <span>Repo</span>
                  <ExternalLink size={9} aria-hidden="true" />
                </a>
              )}
              {latest.deploymentUrl && (
                <a
                  href={latest.deploymentUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-[var(--dn-radius-sm)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] px-2 py-1 font-mono text-[10px] text-[var(--dn-text-secondary)] transition-colors hover:border-[var(--dn-border-default)] hover:text-[var(--dn-text-primary)]"
                >
                  <Layers size={11} aria-hidden="true" />
                  <span>Live</span>
                  <ExternalLink size={9} aria-hidden="true" />
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Display task progress ONLY when real tasks exist */}
        {hasRealTasks && (
          <div className="mt-5 border-t border-[var(--dn-border-subtle)] pt-3.5">
            <div className="flex items-center justify-between font-mono text-[11px]">
              <span className="text-[var(--dn-text-muted)]">
                {taskStats.completed} of {taskStats.total} tasks completed
              </span>
              <span className="font-semibold text-[var(--dn-text-primary)]">
                {progressPercent}%
              </span>
            </div>
            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[var(--dn-bg-muted)]">
              <motion.div
                className="h-full rounded-full bg-[var(--dn-brand-primary)]"
                initial={false}
                animate={{ width: `${progressPercent}%` }}
                transition={{ duration: 0.35, ease: DN_EASE }}
              />
            </div>
          </div>
        )}
      </SpotlightCard>
    </section>
  );
}
