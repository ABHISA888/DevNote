import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import ProjectCard from './ProjectCard';
import EmptyState from '../common/EmptyState';
import { DN_EASE, listItemVariants } from '../motion';

const MAX_ANIMATED_CARDS = 40;

function resolveProjectPermissions(project, currentUser) {
  const userId = String(currentUser?._id || currentUser?.id || '');
  const ownerId = String(project.owner?._id || project.owner || '');
  if (userId && ownerId && userId === ownerId) {
    return { canEdit: true, canDelete: true };
  }

  // Check explicit role match in teamMembers if present
  if (Array.isArray(project.teamMembers)) {
    const email = (currentUser?.email || '').toLowerCase();
    const ghUser = (currentUser?.githubUsername || '').toLowerCase();
    const matched = project.teamMembers.find((tm) => {
      if (!tm || typeof tm !== 'object') return false;
      const tmId = String(tm.user || tm._id || '');
      const tmGh = (tm.githubUsername || '').toLowerCase();
      const tmEmail = (tm.email || '').toLowerCase();
      return (userId && tmId === userId) || (ghUser && tmGh === ghUser) || (email && tmEmail === email);
    });
    if (matched?.role === 'Viewer') {
      return { canEdit: false, canDelete: false };
    }
  }

  // Only Owners can delete; non-owner editors retain edit/pin/favorite
  return { canEdit: true, canDelete: false };
}

export default function ProjectGrid({
  projects = [],
  totalProjectsCount = 0,
  viewMode = 'grid',
  tasksByProjectId = {},
  currentUser = null,
  onEdit,
  onDelete,
  onPinToggle,
  onFavoriteToggle,
  onCreateProject,
  onResetFilters,
}) {
  if (projects.length === 0) {
    const isCompletelyEmpty = totalProjectsCount === 0;
    return (
      <EmptyState
        title={isCompletelyEmpty ? 'No projects yet' : 'No matching projects'}
        description={
          isCompletelyEmpty
            ? 'Create a new workspace or import a GitHub repository to organize tasks, notes, and environment variables.'
            : 'No projects matched your current search or filter settings.'
        }
        action={
          isCompletelyEmpty
            ? onCreateProject && (
                <button
                  type="button"
                  onClick={onCreateProject}
                  className="rounded-[var(--dn-radius-md)] bg-[var(--dn-brand-primary-btn)] px-4 py-2 text-xs font-medium text-[var(--dn-brand-primary-fg)] transition-colors hover:bg-[var(--dn-brand-primary-hover)]"
                >
                  New Project
                </button>
              )
            : onResetFilters && (
                <button
                  type="button"
                  onClick={onResetFilters}
                  className="rounded-[var(--dn-radius-md)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-elevated)] px-4 py-2 text-xs font-medium text-[var(--dn-text-primary)] transition-colors hover:border-[var(--dn-border-strong)]"
                >
                  Reset Filters
                </button>
              )
        }
      />
    );
  }

  const shouldAnimateLayout = projects.length <= MAX_ANIMATED_CARDS;

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        layout={shouldAnimateLayout}
        className={
          viewMode === 'list'
            ? 'flex flex-col gap-3'
            : 'grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3'
        }
      >
        <AnimatePresence mode="popLayout" initial={false}>
          {projects.map((project) => {
            const pid = project._id || project.id;
            return (
              <motion.div
                key={pid}
                layout={shouldAnimateLayout}
                variants={listItemVariants}
                initial={shouldAnimateLayout ? 'initial' : false}
                animate="animate"
                exit={shouldAnimateLayout ? 'exit' : undefined}
                transition={{ duration: 0.2, ease: DN_EASE }}
              >
                <ProjectCard
                  project={project}
                  viewMode={viewMode}
                  taskStats={tasksByProjectId[pid] || null}
                  permissions={resolveProjectPermissions(project, currentUser)}
                  onEdit={() => onEdit?.(project)}
                  onDelete={() => onDelete?.(project)}
                  onPinToggle={onPinToggle}
                  onFavoriteToggle={onFavoriteToggle}
                />
              </motion.div>
            );
          })}
        </AnimatePresence>
      </motion.div>
    </MotionConfig>
  );
}
