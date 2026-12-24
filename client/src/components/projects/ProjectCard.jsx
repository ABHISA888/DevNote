import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowUpRight, Calendar, ExternalLink, Layers, Pin, Star } from 'lucide-react';
import { Github } from '../common/BrandIcons';
import SpotlightCard from '../reactbits/SpotlightCard';
import ProjectActionMenu from './ProjectActionMenu';

function getSafeThemeColor(color) {
  return typeof color === 'string' && /^#[0-9a-f]{3,8}$/i.test(color.trim())
    ? color.trim()
    : '#8B5CF6';
}

function getStatusClass(status) {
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

function getPriorityClass(priority) {
  switch (priority) {
    case 'Critical':
      return 'text-[var(--dn-status-danger)]';
    case 'High':
      return 'text-[var(--dn-status-warning)]';
    default:
      return 'text-[var(--dn-text-muted)]';
  }
}

function getMemberInitials(label) {
  return String(label || 'U')
    .trim()
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

/**
 * Derive real team avatars strictly from populated owner and real teamMembers
 * objects (never inventing placeholder people).
 */
function buildRealMemberAvatars(project) {
  const list = [];
  const seen = new Set();

  if (project.owner && typeof project.owner === 'object') {
    const ownerName = project.owner.name || project.owner.email || 'Owner';
    const ownerId = String(project.owner._id || project.owner.id || ownerName);
    seen.add(ownerId);
    list.push({
      id: ownerId,
      name: ownerName,
      avatar: project.owner.avatar || null,
    });
  }

  if (Array.isArray(project.teamMembers)) {
    project.teamMembers.forEach((member) => {
      if (!member || typeof member !== 'object') return;
      const username = member.githubUsername || member.displayName || member.name || member.email;
      if (!username) return;
      const key = String(member._id || member.user || username).toLowerCase();
      if (seen.has(key)) return;
      seen.add(key);
      list.push({
        id: key,
        name: username,
        avatar: member.githubAvatar || member.avatar || null,
      });
    });
  }

  return list;
}

export default function ProjectCard({
  project,
  viewMode = 'grid',
  taskStats = null,
  permissions = { canEdit: true, canDelete: false },
  onEdit,
  onDelete,
  onPinToggle,
  onFavoriteToggle,
}) {
  const navigate = useNavigate();
  const projectId = project._id || project.id;
  const themeColor = getSafeThemeColor(project.themeColor);
  const techStack = Array.isArray(project.techStack) ? project.techStack : [];
  const realMembers = buildRealMemberAvatars(project);
  const visibleMembers = realMembers.slice(0, 3);
  const overflowMembers = Math.max(0, realMembers.length - 3);

  const hasRealTasks = Boolean(taskStats && taskStats.total > 0);
  const progressPercent = hasRealTasks
    ? Math.round((taskStats.completed / taskStats.total) * 100)
    : null;

  const updatedDate = project.updatedAt || project.createdAt
    ? new Date(project.updatedAt || project.createdAt).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : 'Recently updated';

  const openWorkspace = () => {
    if (projectId) navigate(`/project/${projectId}`);
  };

  if (viewMode === 'list') {
    return (
      <div className="group flex flex-col justify-between gap-3 rounded-[var(--dn-radius-lg)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] px-4 py-3.5 transition-colors hover:border-[var(--dn-border-default)] sm:flex-row sm:items-center">
        <div className="flex min-w-0 flex-1 items-start gap-3 sm:items-center">
          <span
            aria-hidden="true"
            className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full sm:mt-0"
            style={{ backgroundColor: themeColor }}
          />
          <button
            type="button"
            onClick={openWorkspace}
            className="min-w-0 flex-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)] rounded-[var(--dn-radius-sm)]"
          >
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="truncate text-sm font-semibold text-[var(--dn-text-primary)] group-hover:text-[var(--dn-brand-primary-text)]">
                {project.name}
              </h3>
              {project.category && (
                <span className="rounded-[var(--dn-radius-sm)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--dn-text-muted)]">
                  {project.category}
                </span>
              )}
              <span
                className={`rounded-[var(--dn-radius-sm)] border px-1.5 py-0.5 font-mono text-[10px] font-medium ${getStatusClass(
                  project.status
                )}`}
              >
                {project.status || 'Todo'}
              </span>
            </div>
            <p className="mt-1 line-clamp-1 text-xs text-[var(--dn-text-secondary)]">
              {project.description}
            </p>
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
          {techStack.length > 0 && (
            <div className="hidden items-center gap-1 lg:flex">
              {techStack.slice(0, 2).map((tech) => (
                <span
                  key={tech}
                  className="rounded-[var(--dn-radius-sm)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--dn-text-secondary)]"
                >
                  {tech}
                </span>
              ))}
              {techStack.length > 2 && (
                <span className="font-mono text-[10px] text-[var(--dn-text-muted)]">
                  +{techStack.length - 2}
                </span>
              )}
            </div>
          )}

          {hasRealTasks && (
            <span className="font-mono text-[11px] text-[var(--dn-text-muted)]">
              {taskStats.completed}/{taskStats.total} tasks
            </span>
          )}

          <span className="font-mono text-[11px] text-[var(--dn-text-muted)]">{updatedDate}</span>

          <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
            {permissions.canEdit && onFavoriteToggle && (
              <motion.button
                type="button"
                whileTap={{ scale: 0.88 }}
                onClick={(e) => {
                  e.stopPropagation();
                  onFavoriteToggle(projectId);
                }}
                aria-pressed={Boolean(project.isFavorite)}
                aria-label={project.isFavorite ? 'Remove favorite' : 'Favorite project'}
                className={`flex h-7 w-7 items-center justify-center rounded-[var(--dn-radius-md)] transition-colors ${
                  project.isFavorite
                    ? 'bg-[var(--dn-brand-primary-subtle)] text-[var(--dn-brand-primary-text)]'
                    : 'text-[var(--dn-text-muted)] hover:bg-[var(--dn-bg-elevated)]'
                }`}
              >
                <Star size={13} className={project.isFavorite ? 'fill-current' : ''} aria-hidden="true" />
              </motion.button>
            )}
            {permissions.canEdit && onPinToggle && (
              <motion.button
                type="button"
                whileTap={{ scale: 0.88 }}
                onClick={(e) => {
                  e.stopPropagation();
                  onPinToggle(projectId);
                }}
                aria-pressed={Boolean(project.isPinned)}
                aria-label={project.isPinned ? 'Unpin project' : 'Pin project'}
                className={`flex h-7 w-7 items-center justify-center rounded-[var(--dn-radius-md)] transition-colors ${
                  project.isPinned
                    ? 'bg-[var(--dn-brand-primary-subtle)] text-[var(--dn-brand-primary-text)]'
                    : 'text-[var(--dn-text-muted)] hover:bg-[var(--dn-bg-elevated)]'
                }`}
              >
                <Pin size={13} aria-hidden="true" />
              </motion.button>
            )}
            <ProjectActionMenu
              projectId={projectId}
              projectName={project.name}
              canEdit={permissions.canEdit}
              canDelete={permissions.canDelete}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <SpotlightCard
      className="group flex h-full flex-col justify-between border border-[var(--dn-border-subtle)] p-5 shadow-[var(--dn-shadow-xs)] transition-colors duration-[var(--dn-motion-fast)] hover:border-[var(--dn-border-default)]"
      intensity={0.16}
      borderGlow={0.34}
      spotlightSize={210}
    >
      <div>
        {/* Header Metadata & Quick Controls */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <span
              aria-hidden="true"
              title={`Theme color ${themeColor}`}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--dn-radius-md)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] font-mono text-xs font-semibold text-[var(--dn-text-primary)]"
              style={{ boxShadow: `inset 0 2px 0 0 ${themeColor}` }}
            >
              {getMemberInitials(project.name)}
            </span>

            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                {project.category && (
                  <span className="font-mono text-[10px] font-medium text-[var(--dn-text-muted)]">
                    {project.category}
                  </span>
                )}
                {project.priority && (
                  <>
                    <span className="text-[var(--dn-text-muted)]" aria-hidden="true">
                      &middot;
                    </span>
                    <span className={`font-mono text-[10px] font-semibold ${getPriorityClass(project.priority)}`}>
                      {project.priority}
                    </span>
                  </>
                )}
              </div>
              <div className="mt-0.5 flex items-center gap-1 font-mono text-[10px] text-[var(--dn-text-muted)]">
                <Calendar size={10} aria-hidden="true" />
                <span>{updatedDate}</span>
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-0.5" onClick={(e) => e.stopPropagation()}>
            {permissions.canEdit && onFavoriteToggle && (
              <motion.button
                type="button"
                whileTap={{ scale: 0.86 }}
                onClick={(e) => {
                  e.stopPropagation();
                  onFavoriteToggle(projectId);
                }}
                title={project.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
                aria-pressed={Boolean(project.isFavorite)}
                aria-label={project.isFavorite ? `Unfavorite ${project.name}` : `Favorite ${project.name}`}
                className={`flex h-7 w-7 items-center justify-center rounded-[var(--dn-radius-md)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)] ${
                  project.isFavorite
                    ? 'bg-[var(--dn-brand-primary-subtle)] text-[var(--dn-brand-primary-text)]'
                    : 'text-[var(--dn-text-muted)] hover:bg-[var(--dn-bg-elevated)] hover:text-[var(--dn-text-primary)]'
                }`}
              >
                <Star size={13} className={project.isFavorite ? 'fill-current' : ''} aria-hidden="true" />
              </motion.button>
            )}

            {permissions.canEdit && onPinToggle && (
              <motion.button
                type="button"
                whileTap={{ scale: 0.86 }}
                onClick={(e) => {
                  e.stopPropagation();
                  onPinToggle(projectId);
                }}
                title={project.isPinned ? 'Unpin project' : 'Pin project'}
                aria-pressed={Boolean(project.isPinned)}
                aria-label={project.isPinned ? `Unpin ${project.name}` : `Pin ${project.name}`}
                className={`flex h-7 w-7 items-center justify-center rounded-[var(--dn-radius-md)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)] ${
                  project.isPinned
                    ? 'bg-[var(--dn-brand-primary-subtle)] text-[var(--dn-brand-primary-text)]'
                    : 'text-[var(--dn-text-muted)] hover:bg-[var(--dn-bg-elevated)] hover:text-[var(--dn-text-primary)]'
                }`}
              >
                <Pin size={13} aria-hidden="true" />
              </motion.button>
            )}

            <ProjectActionMenu
              projectId={projectId}
              projectName={project.name}
              canEdit={permissions.canEdit}
              canDelete={permissions.canDelete}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          </div>
        </div>

        {/* Clickable Title & Description */}
        <button
          type="button"
          onClick={openWorkspace}
          className="mt-4 block w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)] rounded-[var(--dn-radius-sm)]"
        >
          <h3 className="truncate text-base font-semibold tracking-[-0.015em] text-[var(--dn-text-primary)] transition-colors group-hover:text-[var(--dn-brand-primary-text)]">
            {project.name}
          </h3>
          <p className="mt-1.5 line-clamp-2 min-h-[2.4rem] text-xs leading-relaxed text-[var(--dn-text-secondary)]">
            {project.description}
          </p>
        </button>

        {/* Tech Stack Overflow Handling */}
        {techStack.length > 0 && (
          <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
            {techStack.slice(0, 3).map((tech) => (
              <span
                key={tech}
                className="rounded-[var(--dn-radius-sm)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] px-2 py-0.5 font-mono text-[10px] font-medium text-[var(--dn-text-secondary)]"
              >
                {tech}
              </span>
            ))}
            {techStack.length > 3 && (
              <span className="rounded-[var(--dn-radius-sm)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--dn-text-muted)]">
                +{techStack.length - 3}
              </span>
            )}
          </div>
        )}

        {/* Real Repository & Deployment Links */}
        {(project.githubUrl || project.deploymentUrl) && (
          <div className="mt-3 flex flex-wrap items-center gap-2" onClick={(e) => e.stopPropagation()}>
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-mono text-[10px] text-[var(--dn-text-muted)] transition-colors hover:text-[var(--dn-text-primary)]"
              >
                <Github size={11} aria-hidden="true" />
                <span>GitHub</span>
                <ExternalLink size={9} aria-hidden="true" />
              </a>
            )}
            {project.deploymentUrl && (
              <a
                href={project.deploymentUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-mono text-[10px] text-[var(--dn-text-muted)] transition-colors hover:text-[var(--dn-text-primary)]"
              >
                <Layers size={11} aria-hidden="true" />
                <span>Deployment</span>
                <ExternalLink size={9} aria-hidden="true" />
              </a>
            )}
          </div>
        )}
      </div>

      {/* Footer: Optional Task Progress, Real Members, Status & Open */}
      <div className="mt-5 space-y-3 border-t border-[var(--dn-border-subtle)] pt-3.5">
        {hasRealTasks && (
          <div className="space-y-1">
            <div className="flex items-center justify-between font-mono text-[10px]">
              <span className="text-[var(--dn-text-muted)]">
                {taskStats.completed}/{taskStats.total} tasks
              </span>
              <span className="font-semibold text-[var(--dn-text-primary)]">
                {progressPercent}%
              </span>
            </div>
            <div className="h-1 w-full overflow-hidden rounded-full bg-[var(--dn-bg-muted)]">
              <div
                className="h-full rounded-full bg-[var(--dn-brand-primary)] transition-[width] duration-[var(--dn-duration-slow)]"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        )}

        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            {visibleMembers.length > 0 && (
              <div className="flex -space-x-1.5" aria-label="Project collaborators">
                {visibleMembers.map((member) =>
                  member.avatar ? (
                    <img
                      key={member.id}
                      src={member.avatar}
                      alt={member.name}
                      title={member.name}
                      className="h-6 w-6 rounded-full border border-[var(--dn-bg-surface)] bg-[var(--dn-bg-elevated)] object-cover"
                    />
                  ) : (
                    <span
                      key={member.id}
                      title={member.name}
                      className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-[var(--dn-bg-surface)] bg-[var(--dn-bg-elevated)] font-mono text-[9px] font-semibold text-[var(--dn-text-secondary)]"
                    >
                      {getMemberInitials(member.name)}
                    </span>
                  )
                )}
                {overflowMembers > 0 && (
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-[var(--dn-bg-surface)] bg-[var(--dn-bg-muted)] font-mono text-[9px] font-semibold text-[var(--dn-text-secondary)]">
                    +{overflowMembers}
                  </span>
                )}
              </div>
            )}

            <span
              className={`rounded-[var(--dn-radius-sm)] border px-2 py-0.5 font-mono text-[10px] font-medium ${getStatusClass(
                project.status
              )}`}
            >
              {project.status || 'Todo'}
            </span>
          </div>

          <button
            type="button"
            onClick={openWorkspace}
            className="inline-flex shrink-0 items-center gap-1 rounded-[var(--dn-radius-md)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-elevated)] px-2.5 py-1 text-xs font-medium text-[var(--dn-text-primary)] transition-colors hover:border-[var(--dn-brand-primary)] hover:bg-[var(--dn-brand-primary-subtle)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
          >
            <span>Open</span>
            <ArrowUpRight size={12} aria-hidden="true" />
          </button>
        </div>
      </div>
    </SpotlightCard>
  );
}
