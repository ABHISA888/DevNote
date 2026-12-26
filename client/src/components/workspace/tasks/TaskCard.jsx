import { Calendar, Folder, GripVertical, Pencil, Trash2 } from 'lucide-react';
import PriorityBadge from '../../tasks/PriorityBadge';
import AssignedUsers from '../../tasks/AssignedUsers';
import {
  TASK_COLUMNS,
  formatTaskDueDate,
  isTaskOverdue,
  normalizeTaskStatus,
} from '../../tasks/taskUtils';

export default function TaskCard({
  task,
  showProject = true,
  canEdit = true,
  isDragging = false,
  onSelectTask,
  onEdit,
  onDelete,
  onMoveStatus,
  onDragStart,
  onDragEnd,
}) {
  const taskId = task._id || task.id;
  const title = task.title || task.name || 'Untitled Task';
  const projectName = task.project?.name || task.projectName || '';
  const canonicalStatus = normalizeTaskStatus(task.status);
  const overdue = isTaskOverdue(task);
  const labels = Array.isArray(task.labels) ? task.labels.filter(Boolean) : [];
  const progressVal =
    typeof task.progress === 'number'
      ? task.progress
      : canonicalStatus === 'Completed'
      ? 100
      : 0;

  return (
    <article
      draggable={canEdit}
      onDragStart={(e) => canEdit && onDragStart?.(e, task)}
      onDragEnd={() => onDragEnd?.()}
      onClick={() => onSelectTask?.(task)}
      onKeyDown={(e) => {
        if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onSelectTask?.(task);
        }
      }}
      tabIndex={0}
      aria-label={`Task: ${title}`}
      className={`group relative flex flex-col rounded-[var(--dn-radius-lg)] border bg-[var(--dn-bg-surface)] p-3.5 text-left transition-all duration-[var(--dn-motion-fast)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)] ${
        canEdit ? 'cursor-pointer hover:border-[var(--dn-border-strong)]' : 'cursor-pointer'
      } ${
        isDragging
          ? 'scale-[0.98] border-[var(--dn-brand-primary)] opacity-55 shadow-[var(--dn-shadow-md)]'
          : 'border-[var(--dn-border-subtle)] shadow-[var(--dn-shadow-xs)]'
      }`}
    >
      {/* Top Row: Priority + Overdue + Drag/Actions */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <PriorityBadge priority={task.priority} />
          {overdue && (
            <span className="inline-flex items-center rounded-[var(--dn-radius-sm)] border border-[var(--dn-status-danger-border)] bg-[var(--dn-status-danger-bg)] px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-[0.04em] text-[var(--dn-status-danger)]">
              Overdue
            </span>
          )}
        </div>

        <div
          className="flex items-center gap-0.5"
          onClick={(e) => e.stopPropagation()}
        >
          {canEdit && (
            <>
              <button
                type="button"
                onClick={() => onEdit?.(task)}
                aria-label={`Edit task ${title}`}
                title="Edit task"
                className="rounded-[var(--dn-radius-sm)] p-1 text-[var(--dn-text-muted)] transition-colors hover:bg-[var(--dn-bg-elevated)] hover:text-[var(--dn-text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
              >
                <Pencil size={12} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onDelete?.(task)}
                aria-label={`Delete task ${title}`}
                title="Delete task"
                className="rounded-[var(--dn-radius-sm)] p-1 text-[var(--dn-text-muted)] transition-colors hover:bg-[var(--dn-status-danger-bg)] hover:text-[var(--dn-status-danger)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-status-danger)]"
              >
                <Trash2 size={12} aria-hidden="true" />
              </button>
              <span
                aria-hidden="true"
                title="Drag card to another column"
                className="hidden cursor-grab p-1 text-[var(--dn-text-muted)] opacity-60 group-hover:opacity-100 active:cursor-grabbing sm:inline-flex"
              >
                <GripVertical size={12} />
              </span>
            </>
          )}
        </div>
      </div>

      {/* Title & Description */}
      <h4 className="mt-2.5 text-[13px] font-semibold leading-snug tracking-[-0.01em] text-[var(--dn-text-primary)] group-hover:text-[var(--dn-brand-primary-text)]">
        {title}
      </h4>

      {task.description && (
        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--dn-text-secondary)]">
          {task.description}
        </p>
      )}

      {/* Project & Labels */}
      {(showProject && projectName) || labels.length > 0 ? (
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
          {showProject && projectName && (
            <span className="inline-flex max-w-[140px] items-center gap-1 truncate rounded-[var(--dn-radius-sm)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[var(--dn-text-secondary)]">
              <Folder size={10} className="shrink-0 text-[var(--dn-brand-primary-text)]" aria-hidden="true" />
              <span className="truncate">{projectName}</span>
            </span>
          )}
          {labels.slice(0, 3).map((label) => (
            <span
              key={label}
              className="rounded-[var(--dn-radius-sm)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-subtle)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--dn-text-muted)]"
            >
              {label}
            </span>
          ))}
          {labels.length > 3 && (
            <span className="font-mono text-[10px] text-[var(--dn-text-muted)]">
              +{labels.length - 3}
            </span>
          )}
        </div>
      ) : null}

      {/* Compact Progress Rail */}
      <div className="mt-3">
        <div className="mb-1 flex items-center justify-between font-mono text-[10px]">
          <span className="text-[var(--dn-text-muted)]">Progress</span>
          <span className="font-semibold tabular-nums text-[var(--dn-text-secondary)]">
            {progressVal}%
          </span>
        </div>
        <div className="h-1 w-full overflow-hidden rounded-full bg-[var(--dn-bg-muted)]">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              progressVal === 100
                ? 'bg-[var(--dn-status-success)]'
                : 'bg-[var(--dn-brand-primary)]'
            }`}
            style={{ width: `${progressVal}%` }}
          />
        </div>
      </div>

      {/* Footer: Due Date + Assignees + Accessible Status Switcher */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--dn-border-subtle)] pt-2.5">
        <div
          className={`inline-flex items-center gap-1 font-mono text-[10px] ${
            overdue
              ? 'font-semibold text-[var(--dn-status-danger)]'
              : 'text-[var(--dn-text-muted)]'
          }`}
        >
          <Calendar size={11} aria-hidden="true" />
          <span>{formatTaskDueDate(task.dueDate)}</span>
        </div>

        <AssignedUsers task={task} maxVisible={3} />
      </div>

      {/* Keyboard & Touch Accessible Status Switcher */}
      {canEdit && onMoveStatus && (
        <div
          className="mt-2.5 border-t border-[var(--dn-border-subtle)]/70 pt-2"
          onClick={(e) => e.stopPropagation()}
        >
          <label className="sr-only" htmlFor={`kanban-move-${taskId}`}>
            Move task status
          </label>
          <select
            id={`kanban-move-${taskId}`}
            value={canonicalStatus}
            onChange={(e) => onMoveStatus(taskId, e.target.value)}
            className="h-7 w-full rounded-[var(--dn-radius-sm)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] px-2 font-mono text-[10px] font-medium text-[var(--dn-text-secondary)] outline-none transition-colors hover:border-[var(--dn-border-default)] focus:border-[var(--dn-border-focus)] focus:text-[var(--dn-text-primary)]"
          >
            {TASK_COLUMNS.map((col) => (
              <option key={col.status} value={col.status}>
                Stage: {col.label}
              </option>
            ))}
          </select>
        </div>
      )}
    </article>
  );
}
