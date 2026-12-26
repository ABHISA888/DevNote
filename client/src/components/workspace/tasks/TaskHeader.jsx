import { motion } from 'motion/react';
import {
  ArrowUpDown,
  ChevronRight,
  Columns3,
  List,
  Plus,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { TASK_COLUMNS, TASK_PRIORITIES } from '../../tasks/taskUtils';
import { DN_SPRING_SNAPPY } from '../../motion';

export default function TaskHeader({
  projectName = 'Workspace',
  isGlobal = false,
  canEdit = true,
  viewMode = 'board',
  onViewModeChange,
  searchQuery = '',
  onSearchChange,
  statusFilter = 'All',
  onStatusFilterChange,
  priorityFilter = 'All',
  onPriorityFilterChange,
  projectFilter = 'All',
  onProjectFilterChange,
  assigneeFilter = 'All',
  onAssigneeFilterChange,
  sortBy = 'updated',
  onSortChange,
  projects = [],
  assigneeOptions = [],
  totalCount = 0,
  filteredCount = 0,
  hasActiveFilters = false,
  onClearFilters,
  onNewTask,
}) {
  return (
    <div className="mb-5 space-y-4">
      {/* Top Row: Title + View Switch + New Task CTA */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          {!isGlobal && (
            <nav
              aria-label="Task breadcrumb"
              className="mb-1 flex items-center gap-1.5 font-mono text-[11px] text-[var(--dn-text-muted)]"
            >
              <Link
                to="/projects"
                className="transition-colors hover:text-[var(--dn-text-primary)]"
              >
                Projects
              </Link>
              <ChevronRight size={11} aria-hidden="true" />
              <span className="truncate font-medium text-[var(--dn-text-secondary)]">
                {projectName}
              </span>
            </nav>
          )}

          <div className="flex flex-wrap items-baseline gap-2.5">
            <h1 className="text-xl font-semibold tracking-[-0.025em] text-[var(--dn-text-primary)] sm:text-2xl">
              {isGlobal ? 'Tasks' : 'Project Tasks'}
            </h1>
            <span className="font-mono text-xs tabular-nums text-[var(--dn-text-muted)]">
              {filteredCount === totalCount
                ? `${totalCount} total`
                : `${filteredCount} of ${totalCount}`}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Board / List Switcher */}
          <div
            role="group"
            aria-label="Task view mode"
            className="inline-flex items-center rounded-[var(--dn-radius-md)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] p-0.5"
          >
            {[
              { id: 'board', label: 'Board', Icon: Columns3 },
              { id: 'list', label: 'List', Icon: List },
            ].map(({ id, label, Icon }) => {
              const active = viewMode === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onViewModeChange?.(id)}
                  className={`relative inline-flex items-center gap-1.5 rounded-[var(--dn-radius-sm)] px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)] ${
                    active
                      ? 'text-[var(--dn-brand-primary-fg)]'
                      : 'text-[var(--dn-text-secondary)] hover:text-[var(--dn-text-primary)]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="tasks-view-mode-pill"
                      transition={DN_SPRING_SNAPPY}
                      aria-hidden="true"
                      className="absolute inset-0 rounded-[var(--dn-radius-sm)] bg-[var(--dn-brand-primary-btn)]"
                    />
                  )}
                  <Icon size={13} className="relative z-10" aria-hidden="true" />
                  <span className="relative z-10">{label}</span>
                </button>
              );
            })}
          </div>

          {canEdit && (
            <button
              type="button"
              onClick={onNewTask}
              className="inline-flex h-9 items-center gap-1.5 rounded-[var(--dn-radius-md)] bg-[var(--dn-brand-primary-btn)] px-3.5 text-xs font-semibold text-[var(--dn-brand-primary-fg)] transition-colors hover:bg-[var(--dn-brand-primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
            >
              <Plus size={14} strokeWidth={2.4} aria-hidden="true" />
              <span>New Task</span>
            </button>
          )}
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="flex flex-col gap-2.5 rounded-[var(--dn-radius-xl)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] p-3 lg:flex-row lg:items-center lg:justify-between">
        {/* Search Box */}
        <div className="relative min-w-0 flex-1 lg:max-w-xs">
          <Search
            size={14}
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--dn-text-muted)]"
          />
          <input
            type="text"
            aria-label="Search tasks"
            placeholder="Search tasks, labels, assignees..."
            value={searchQuery}
            onChange={(e) => onSearchChange?.(e.target.value)}
            className="h-9 w-full rounded-[var(--dn-radius-md)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] pl-9 pr-8 text-xs text-[var(--dn-text-primary)] placeholder:text-[var(--dn-text-muted)] outline-none transition-colors focus:border-[var(--dn-border-focus)]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange?.('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-[var(--dn-text-muted)] hover:text-[var(--dn-text-primary)]"
            >
              <X size={12} aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Select Filters + Sort */}
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => onStatusFilterChange?.(e.target.value)}
            className="h-9 rounded-[var(--dn-radius-md)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] px-2.5 text-xs font-medium text-[var(--dn-text-primary)] outline-none transition-colors focus:border-[var(--dn-border-focus)]"
          >
            <option value="All">Status: All</option>
            {TASK_COLUMNS.map((col) => (
              <option key={col.status} value={col.status}>
                {col.label}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by priority"
            value={priorityFilter}
            onChange={(e) => onPriorityFilterChange?.(e.target.value)}
            className="h-9 rounded-[var(--dn-radius-md)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] px-2.5 text-xs font-medium text-[var(--dn-text-primary)] outline-none transition-colors focus:border-[var(--dn-border-focus)]"
          >
            <option value="All">Priority: All</option>
            {TASK_PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>

          {isGlobal && (
            <select
              aria-label="Filter by project"
              value={projectFilter}
              onChange={(e) => onProjectFilterChange?.(e.target.value)}
              className="h-9 max-w-[165px] rounded-[var(--dn-radius-md)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] px-2.5 text-xs font-medium text-[var(--dn-text-primary)] outline-none transition-colors focus:border-[var(--dn-border-focus)]"
            >
              <option value="All">Project: All</option>
              {projects.map((p) => {
                const pid = p._id || p.id;
                return (
                  <option key={pid} value={pid}>
                    {p.name}
                  </option>
                );
              })}
            </select>
          )}

          <select
            aria-label="Filter by assignee"
            value={assigneeFilter}
            onChange={(e) => onAssigneeFilterChange?.(e.target.value)}
            className="h-9 max-w-[165px] rounded-[var(--dn-radius-md)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] px-2.5 text-xs font-medium text-[var(--dn-text-primary)] outline-none transition-colors focus:border-[var(--dn-border-focus)]"
          >
            <option value="All">Assignee: All</option>
            <option value="Unassigned">Unassigned</option>
            {assigneeOptions.map((uname) => (
              <option key={uname} value={uname}>
                @{uname}
              </option>
            ))}
          </select>

          <div className="inline-flex h-9 items-center gap-1.5 rounded-[var(--dn-radius-md)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] px-2.5">
            <ArrowUpDown size={12} className="text-[var(--dn-text-muted)]" aria-hidden="true" />
            <select
              aria-label="Sort tasks"
              value={sortBy}
              onChange={(e) => onSortChange?.(e.target.value)}
              className="bg-transparent text-xs font-medium text-[var(--dn-text-primary)] outline-none"
            >
              <option value="updated">Sort: Recently Updated</option>
              <option value="dueDate">Sort: Due Date</option>
              <option value="priority">Sort: Priority</option>
            </select>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onClearFilters}
              className="inline-flex h-9 items-center gap-1 rounded-[var(--dn-radius-md)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)] px-2.5 text-xs font-medium text-[var(--dn-text-secondary)] transition-colors hover:text-[var(--dn-text-primary)]"
            >
              <RotateCcw size={12} aria-hidden="true" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
