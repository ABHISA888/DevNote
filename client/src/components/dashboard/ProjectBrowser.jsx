import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import {
  ArrowUpRight,
  LayoutGrid,
  List as ListIcon,
  Pin,
  Search,
  Star,
} from 'lucide-react';
import EmptyState from '../common/EmptyState';
import { DN_EASE, listItemVariants } from '../motion';

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'active', label: 'Active' },
  { id: 'pinned', label: 'Pinned' },
  { id: 'completed', label: 'Completed' },
];

const MAX_ANIMATED_ITEMS = 40;

function getStatusDotClass(status) {
  switch (status) {
    case 'Completed':
      return 'bg-[var(--dn-status-success)]';
    case 'In Progress':
    case 'ACTIVE':
      return 'bg-[var(--dn-brand-primary)]';
    case 'In Review':
      return 'bg-[var(--dn-status-warning)]';
    default:
      return 'bg-[var(--dn-text-muted)]';
  }
}

export default function ProjectBrowser({
  projects = [],
  tasks = [],
  onNewProject,
  onTogglePin,
  onToggleFavorite,
}) {
  const navigate = useNavigate();
  const [filter, setFilter] = useState('all');
  const [sortBy, setSortBy] = useState('updated');
  const [viewMode, setViewMode] = useState('grid');
  const [localQuery, setLocalQuery] = useState('');

  const effectiveQuery = localQuery.trim().toLowerCase();

  const taskCountByProject = useMemo(() => {
    const map = {};
    tasks.forEach((t) => {
      const pid = typeof t.project === 'object' ? t.project?._id || t.project?.id : t.project;
      if (pid) {
        map[pid] = (map[pid] || 0) + 1;
      }
    });
    return map;
  }, [tasks]);

  const filteredProjects = useMemo(() => {
    const list = projects.filter((p) => {
      if (filter === 'active') {
        const isActive =
          p.status === 'In Progress' || p.status === 'In Review' || p.status === 'ACTIVE';
        if (!isActive) return false;
      } else if (filter === 'pinned') {
        if (!p.isPinned && !p.isFavorite) return false;
      } else if (filter === 'completed') {
        if (p.status !== 'Completed') return false;
      }

      if (!effectiveQuery) return true;
      const stack = Array.isArray(p.techStack) ? p.techStack.join(' ') : '';
      return `${p.name || ''} ${p.description || ''} ${stack}`
        .toLowerCase()
        .includes(effectiveQuery);
    });

    return list.sort((a, b) => {
      if (sortBy === 'name') {
        return (a.name || '').localeCompare(b.name || '');
      }
      if (sortBy === 'deadline') {
        if (!a.deadline && !b.deadline) return 0;
        if (!a.deadline) return 1;
        if (!b.deadline) return -1;
        return new Date(a.deadline) - new Date(b.deadline);
      }
      return new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt);
    });
  }, [projects, filter, sortBy, effectiveQuery]);

  // Avoid expensive per-node layout calculation on very large project collections
  const shouldAnimateLayout = filteredProjects.length <= MAX_ANIMATED_ITEMS;

  return (
    <section
      aria-labelledby="project-browser-heading"
      className="rounded-[var(--dn-radius-xl)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] p-5 shadow-[var(--dn-shadow-xs)] sm:p-6"
    >
      {/* Toolbar Header */}
      <div className="flex flex-col gap-3 border-b border-[var(--dn-border-subtle)] pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5">
          <h2
            id="project-browser-heading"
            className="text-base font-semibold tracking-[-0.015em] text-[var(--dn-text-primary)]"
          >
            Workspaces
          </h2>
          <span className="rounded-[var(--dn-radius-sm)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--dn-text-secondary)]">
            {filteredProjects.length}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 sm:w-44 sm:flex-initial">
            <Search
              size={13}
              aria-hidden="true"
              className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--dn-text-muted)]"
            />
            <input
              type="search"
              value={localQuery}
              onChange={(e) => setLocalQuery(e.target.value)}
              aria-label="Filter project browser"
              placeholder="Find project..."
              className="h-8 w-full rounded-[var(--dn-radius-md)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] pl-7 pr-2.5 text-xs text-[var(--dn-text-primary)] placeholder:text-[var(--dn-text-muted)] focus-visible:border-[var(--dn-border-focus)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
            />
          </div>

          <select
            aria-label="Sort workspaces"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="h-8 rounded-[var(--dn-radius-md)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] px-2.5 text-xs font-medium text-[var(--dn-text-secondary)] focus-visible:border-[var(--dn-border-focus)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
          >
            <option value="updated">Sort: Updated</option>
            <option value="name">Sort: Name</option>
            <option value="deadline">Sort: Deadline</option>
          </select>

          <div
            role="group"
            aria-label="Workspace view mode"
            className="inline-flex items-center rounded-[var(--dn-radius-md)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] p-0.5"
          >
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-pressed={viewMode === 'grid'}
              aria-label="Grid view"
              className={`relative inline-flex h-7 w-7 items-center justify-center rounded-[var(--dn-radius-sm)] text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)] ${
                viewMode === 'grid'
                  ? 'bg-[var(--dn-bg-surface)] text-[var(--dn-text-primary)] shadow-[var(--dn-shadow-xs)]'
                  : 'text-[var(--dn-text-muted)] hover:text-[var(--dn-text-primary)]'
              }`}
            >
              <LayoutGrid size={13} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              aria-pressed={viewMode === 'list'}
              aria-label="List view"
              className={`relative inline-flex h-7 w-7 items-center justify-center rounded-[var(--dn-radius-sm)] text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)] ${
                viewMode === 'list'
                  ? 'bg-[var(--dn-bg-surface)] text-[var(--dn-text-primary)] shadow-[var(--dn-shadow-xs)]'
                  : 'text-[var(--dn-text-muted)] hover:text-[var(--dn-text-primary)]'
              }`}
            >
              <ListIcon size={13} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Filter Pills */}
      <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
        {FILTERS.map((f) => {
          const isSelected = filter === f.id;
          return (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              aria-pressed={isSelected}
              className={`rounded-[var(--dn-radius-md)] border px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)] ${
                isSelected
                  ? 'border-[var(--dn-brand-primary)] bg-[var(--dn-brand-primary-subtle)] text-[var(--dn-brand-primary-text)]'
                  : 'border-[var(--dn-border-subtle)] bg-transparent text-[var(--dn-text-secondary)] hover:bg-[var(--dn-bg-elevated)] hover:text-[var(--dn-text-primary)]'
              }`}
            >
              {f.label}
            </button>
          );
        })}
      </div>

      {/* Browser Content */}
      <div className="mt-4">
        {projects.length === 0 ? (
          <EmptyState
            title="No project workspaces yet"
            description="Create a new project or import a repository from the command bar to get started."
            action={
              onNewProject && (
                <button
                  type="button"
                  onClick={onNewProject}
                  className="rounded-[var(--dn-radius-md)] bg-[var(--dn-brand-primary-btn)] px-3.5 py-1.5 text-xs font-medium text-[var(--dn-brand-primary-fg)] transition-colors hover:bg-[var(--dn-brand-primary-hover)]"
                >
                  Create Project
                </button>
              )
            }
          />
        ) : filteredProjects.length === 0 ? (
          <EmptyState
            title="No matching workspaces"
            description="Try adjusting your search or filter selection."
            action={
              <button
                type="button"
                onClick={() => {
                  setFilter('all');
                  setLocalQuery('');
                }}
                className="rounded-[var(--dn-radius-md)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--dn-text-primary)] transition-colors hover:border-[var(--dn-border-strong)]"
              >
                Reset filters
              </button>
            }
          />
        ) : (
          <MotionConfig reducedMotion="user">
            {viewMode === 'grid' ? (
              <motion.div
                layout={shouldAnimateLayout}
                className="grid grid-cols-1 gap-3.5 sm:grid-cols-2"
              >
                <AnimatePresence mode="popLayout" initial={false}>
                  {filteredProjects.map((project) => {
                    const pid = project._id || project.id;
                    const stack = Array.isArray(project.techStack) ? project.techStack : [];
                    const taskCount = taskCountByProject[pid] || 0;
                    const updatedStr = new Date(
                      project.updatedAt || project.createdAt
                    ).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });

                    return (
                      <motion.div
                        key={pid}
                        layout={shouldAnimateLayout}
                        variants={listItemVariants}
                        initial={shouldAnimateLayout ? 'initial' : false}
                        animate="animate"
                        exit={shouldAnimateLayout ? 'exit' : undefined}
                        transition={{ duration: 0.2, ease: DN_EASE }}
                        className="group flex flex-col justify-between rounded-[var(--dn-radius-lg)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] p-4 transition-colors duration-[var(--dn-motion-fast)] hover:border-[var(--dn-border-default)]"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[var(--dn-text-secondary)]">
                              <span
                                className={`h-1.5 w-1.5 rounded-full ${getStatusDotClass(
                                  project.status
                                )}`}
                                aria-hidden="true"
                              />
                              {project.status || 'Todo'}
                            </span>

                            <div className="flex items-center gap-1">
                              {onTogglePin && (
                                <button
                                  type="button"
                                  onClick={() => onTogglePin(pid)}
                                  aria-pressed={Boolean(project.isPinned)}
                                  aria-label={project.isPinned ? `Unpin ${project.name}` : `Pin ${project.name}`}
                                  title={project.isPinned ? 'Unpin project' : 'Pin project'}
                                  className={`inline-flex h-6 w-6 items-center justify-center rounded-[var(--dn-radius-sm)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)] ${
                                    project.isPinned
                                      ? 'bg-[var(--dn-brand-primary-subtle)] text-[var(--dn-brand-primary-text)]'
                                      : 'text-[var(--dn-text-muted)] hover:bg-[var(--dn-bg-surface)] hover:text-[var(--dn-text-primary)]'
                                  }`}
                                >
                                  <Pin size={12} aria-hidden="true" />
                                </button>
                              )}
                              {onToggleFavorite && (
                                <button
                                  type="button"
                                  onClick={() => onToggleFavorite(pid)}
                                  aria-pressed={Boolean(project.isFavorite)}
                                  aria-label={
                                    project.isFavorite
                                      ? `Remove ${project.name} from favorites`
                                      : `Favorite ${project.name}`
                                  }
                                  title={project.isFavorite ? 'Remove favorite' : 'Favorite project'}
                                  className={`inline-flex h-6 w-6 items-center justify-center rounded-[var(--dn-radius-sm)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)] ${
                                    project.isFavorite
                                      ? 'bg-[var(--dn-brand-primary-subtle)] text-[var(--dn-brand-primary-text)]'
                                      : 'text-[var(--dn-text-muted)] hover:bg-[var(--dn-bg-surface)] hover:text-[var(--dn-text-primary)]'
                                  }`}
                                >
                                  <Star
                                    size={12}
                                    className={project.isFavorite ? 'fill-current' : ''}
                                    aria-hidden="true"
                                  />
                                </button>
                              )}
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => pid && navigate(`/project/${pid}`)}
                            className="mt-2.5 block w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)] rounded-[var(--dn-radius-sm)]"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <h3 className="truncate text-sm font-semibold text-[var(--dn-text-primary)] transition-colors group-hover:text-[var(--dn-brand-primary-text)]">
                                {project.name}
                              </h3>
                              <ArrowUpRight
                                size={13}
                                aria-hidden="true"
                                className="shrink-0 text-[var(--dn-text-muted)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--dn-text-primary)]"
                              />
                            </div>
                            <p className="mt-1 line-clamp-1 text-xs text-[var(--dn-text-secondary)]">
                              {project.description?.trim() || 'No description'}
                            </p>
                          </button>
                        </div>

                        <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-[var(--dn-border-subtle)] pt-2.5">
                          <div className="flex min-w-0 items-center gap-1.5 overflow-hidden">
                            {stack.slice(0, 2).map((tech) => (
                              <span
                                key={tech}
                                className="truncate rounded-[var(--dn-radius-sm)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--dn-text-secondary)]"
                              >
                                {tech}
                              </span>
                            ))}
                          </div>

                          <span className="shrink-0 font-mono text-[10px] text-[var(--dn-text-muted)]">
                            {taskCount > 0 ? `${taskCount} tasks · ` : ''}
                            {updatedStr}
                          </span>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </motion.div>
            ) : (
              <motion.div
                layout={shouldAnimateLayout}
                className="overflow-hidden rounded-[var(--dn-radius-lg)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] divide-y divide-[var(--dn-border-subtle)]"
              >
                <AnimatePresence mode="popLayout" initial={false}>
                  {filteredProjects.map((project) => {
                    const pid = project._id || project.id;
                    const stack = Array.isArray(project.techStack) ? project.techStack : [];
                    const taskCount = taskCountByProject[pid] || 0;
                    const updatedStr = new Date(
                      project.updatedAt || project.createdAt
                    ).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });

                    return (
                      <motion.div
                        key={pid}
                        layout={shouldAnimateLayout}
                        variants={listItemVariants}
                        initial={shouldAnimateLayout ? 'initial' : false}
                        animate="animate"
                        exit={shouldAnimateLayout ? 'exit' : undefined}
                        transition={{ duration: 0.2, ease: DN_EASE }}
                        className="group flex items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-[var(--dn-bg-subtle)]"
                      >
                        <button
                          type="button"
                          onClick={() => pid && navigate(`/project/${pid}`)}
                          className="flex min-w-0 flex-1 items-center gap-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)] rounded-[var(--dn-radius-sm)]"
                        >
                          <span
                            className={`h-2 w-2 shrink-0 rounded-full ${getStatusDotClass(
                              project.status
                            )}`}
                            title={project.status || 'Todo'}
                          />
                          <div className="min-w-0 flex-1">
                            <div className="truncate text-sm font-semibold text-[var(--dn-text-primary)] group-hover:text-[var(--dn-brand-primary-text)]">
                              {project.name}
                            </div>
                            <p className="truncate text-xs text-[var(--dn-text-muted)]">
                              {project.description?.trim() || project.status || 'Workspace'}
                            </p>
                          </div>
                        </button>

                        <div className="hidden items-center gap-1.5 sm:flex">
                          {stack.slice(0, 2).map((tech) => (
                            <span
                              key={tech}
                              className="rounded-[var(--dn-radius-sm)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--dn-text-secondary)]"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>

                        <div className="flex shrink-0 items-center gap-1.5">
                          {onTogglePin && (
                            <button
                              type="button"
                              onClick={() => onTogglePin(pid)}
                              aria-pressed={Boolean(project.isPinned)}
                              aria-label={project.isPinned ? `Unpin ${project.name}` : `Pin ${project.name}`}
                              className={`inline-flex h-6 w-6 items-center justify-center rounded-[var(--dn-radius-sm)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)] ${
                                project.isPinned
                                  ? 'text-[var(--dn-brand-primary-text)]'
                                  : 'text-[var(--dn-text-muted)] hover:text-[var(--dn-text-primary)]'
                              }`}
                            >
                              <Pin size={12} aria-hidden="true" />
                            </button>
                          )}
                          {onToggleFavorite && (
                            <button
                              type="button"
                              onClick={() => onToggleFavorite(pid)}
                              aria-pressed={Boolean(project.isFavorite)}
                              aria-label={
                                project.isFavorite
                                  ? `Remove ${project.name} from favorites`
                                  : `Favorite ${project.name}`
                              }
                              className={`inline-flex h-6 w-6 items-center justify-center rounded-[var(--dn-radius-sm)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)] ${
                                project.isFavorite
                                  ? 'text-[var(--dn-brand-primary-text)]'
                                  : 'text-[var(--dn-text-muted)] hover:text-[var(--dn-text-primary)]'
                              }`}
                            >
                              <Star
                                size={12}
                                className={project.isFavorite ? 'fill-current' : ''}
                                aria-hidden="true"
                              />
                            </button>
                          )}
                          <span className="ml-1 font-mono text-[11px] text-[var(--dn-text-muted)]">
                            {taskCount > 0 ? `${taskCount}t · ` : ''}
                            {updatedStr}
                          </span>
                          <button
                            type="button"
                            onClick={() => pid && navigate(`/project/${pid}`)}
                            aria-label={`Open ${project.name}`}
                            className="inline-flex h-6 w-6 items-center justify-center rounded-[var(--dn-radius-sm)] text-[var(--dn-text-muted)] hover:text-[var(--dn-text-primary)]"
                          >
                            <ArrowUpRight size={13} aria-hidden="true" />
                          </button>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </motion.div>
            )}
          </MotionConfig>
        )}
      </div>
    </section>
  );
}
