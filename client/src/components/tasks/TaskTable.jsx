import { Calendar, CheckCircle2, Circle, Layers, Pencil, Trash2 } from 'lucide-react';
import TaskRow from './TaskRow';
import PriorityBadge from './PriorityBadge';
import StatusBadge from './StatusBadge';
import AssignedUsers from './AssignedUsers';
import { formatTaskDueDate, isTaskOverdue, normalizeTaskStatus } from './taskUtils';

export default function TaskTable({
  tasks = [],
  showProject = true,
  canEdit = true,
  hasActiveFilters = false,
  onClearFilters,
  onNewTask,
  onSelectTask,
  onEdit,
  onDelete,
  onUpdateProgress,
  loading,
}) {
  if (loading) {
    return (
      <div
        role="status"
        aria-label="Loading tasks"
        className="space-y-2.5 rounded-[var(--dn-radius-xl)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] p-5"
      >
        {[1, 2, 3, 4].map((row) => (
          <div
            key={row}
            className="h-12 w-full animate-pulse rounded-[var(--dn-radius-md)] bg-[var(--dn-bg-elevated)]"
          />
        ))}
      </div>
    );
  }

  if (tasks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-[var(--dn-radius-xl)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] px-4 py-14 text-center">
        <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] text-[var(--dn-text-muted)]">
          <Layers size={20} aria-hidden="true" />
        </div>
        <h3 className="text-sm font-semibold text-[var(--dn-text-primary)]">
          {hasActiveFilters ? 'No tasks match your filters' : 'No tasks yet'}
        </h3>
        <p className="mt-1 max-w-sm text-xs leading-relaxed text-[var(--dn-text-secondary)]">
          {hasActiveFilters
            ? 'Try clearing search keywords or adjusting status, priority, assignee, or project filters.'
            : 'Create your first task to start organizing deliverables, priorities, and GitHub assignees.'}
        </p>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          {hasActiveFilters && onClearFilters && (
            <button
              type="button"
              onClick={onClearFilters}
              className="rounded-[var(--dn-radius-md)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-elevated)] px-3.5 py-1.5 text-xs font-medium text-[var(--dn-text-primary)] transition-colors hover:bg-[var(--dn-bg-subtle)]"
            >
              Reset filters
            </button>
          )}
          {canEdit && onNewTask && (
            <button
              type="button"
              onClick={onNewTask}
              className="rounded-[var(--dn-radius-md)] bg-[var(--dn-brand-primary-btn)] px-4 py-1.5 text-xs font-semibold text-[var(--dn-brand-primary-fg)] transition-colors hover:bg-[var(--dn-brand-primary-hover)]"
            >
              Create Task
            </button>
          )}
        </div>
      </div>
    );
  }

  const columns = [
    { id: 'name', label: 'Task', className: 'pl-5 pr-4 w-[28%]' },
    ...(showProject ? [{ id: 'project', label: 'Project', className: 'px-4 w-[14%]' }] : []),
    { id: 'priority', label: 'Priority', className: 'px-4' },
    { id: 'status', label: 'Status', className: 'px-4' },
    { id: 'duedate', label: 'Due Date', className: 'px-4' },
    { id: 'assigned', label: 'Assignees', className: 'px-4' },
    { id: 'progress', label: 'Progress', className: 'px-4 w-[15%]' },
    { id: 'actions', label: 'Actions', className: 'pr-5 text-right' },
  ];

  return (
    <>
      {/* Mobile Dense Card Stack (< 768px) — avoids cramped horizontal table overflow */}
      <div className="space-y-2.5 md:hidden">
        {tasks.map((task) => {
          const taskId = task._id || task.id;
          const title = task.title || task.name || 'Untitled Task';
          const projectName = task.project?.name || task.projectName || '';
          const overdue = isTaskOverdue(task);
          const canonicalStatus = normalizeTaskStatus(task.status);

          return (
            <div
              key={taskId}
              onClick={() => onSelectTask?.(task)}
              onKeyDown={(e) => {
                if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
                  e.preventDefault();
                  onSelectTask?.(task);
                }
              }}
              tabIndex={0}
              className="rounded-[var(--dn-radius-xl)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] p-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex min-w-0 items-start gap-2">
                  <span className="mt-0.5 shrink-0 text-[var(--dn-text-muted)]">
                    {canonicalStatus === 'Completed' ? (
                      <CheckCircle2 size={15} className="text-[var(--dn-status-success)]" aria-hidden="true" />
                    ) : (
                      <Circle size={15} aria-hidden="true" />
                    )}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[var(--dn-text-primary)]">{title}</p>
                    {showProject && projectName && (
                      <p className="mt-0.5 font-mono text-[10px] text-[var(--dn-text-muted)]">
                        {projectName}
                      </p>
                    )}
                  </div>
                </div>

                {canEdit && (
                  <div
                    className="flex shrink-0 items-center gap-1"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={() => onEdit?.(task)}
                      aria-label={`Edit task ${title}`}
                      className="rounded-[var(--dn-radius-sm)] p-1.5 text-[var(--dn-text-muted)] hover:bg-[var(--dn-bg-elevated)] hover:text-[var(--dn-text-primary)]"
                    >
                      <Pencil size={13} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete?.(task)}
                      aria-label={`Delete task ${title}`}
                      className="rounded-[var(--dn-radius-sm)] p-1.5 text-[var(--dn-text-muted)] hover:bg-[var(--dn-status-danger-bg)] hover:text-[var(--dn-status-danger)]"
                    >
                      <Trash2 size={13} aria-hidden="true" />
                    </button>
                  </div>
                )}
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                <StatusBadge status={task.status} />
                <PriorityBadge priority={task.priority} />
                {overdue && (
                  <span className="rounded-[var(--dn-radius-sm)] border border-[var(--dn-status-danger-border)] bg-[var(--dn-status-danger-bg)] px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase text-[var(--dn-status-danger)]">
                    Overdue
                  </span>
                )}
              </div>

              <div className="mt-3 flex items-center justify-between gap-2 border-t border-[var(--dn-border-subtle)] pt-2.5">
                <span
                  className={`inline-flex items-center gap-1 font-mono text-[11px] ${
                    overdue ? 'font-semibold text-[var(--dn-status-danger)]' : 'text-[var(--dn-text-muted)]'
                  }`}
                >
                  <Calendar size={11} aria-hidden="true" />
                  <span>{formatTaskDueDate(task.dueDate)}</span>
                </span>
                <AssignedUsers task={task} maxVisible={3} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Tablet & Desktop Table (>= 768px) */}
      <div className="hidden overflow-x-auto rounded-[var(--dn-radius-xl)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] md:block">
        <table className="w-full min-w-[820px] border-collapse">
          <thead>
            <tr className="border-b border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)]/60">
              {columns.map((col) => (
                <th
                  key={col.id}
                  className={`py-3 text-left font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--dn-text-muted)] ${col.className}`}
                >
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {tasks.map((task) => (
              <TaskRow
                key={task._id || task.id}
                task={task}
                showProject={showProject}
                canEdit={canEdit}
                onSelectTask={onSelectTask}
                onEdit={onEdit}
                onDelete={onDelete}
                onUpdateProgress={onUpdateProgress}
              />
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
