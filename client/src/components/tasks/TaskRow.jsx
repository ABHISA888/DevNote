import { Calendar, CheckCircle2, Circle, Pencil, Trash2 } from 'lucide-react';
import PriorityBadge from './PriorityBadge';
import StatusBadge from './StatusBadge';
import AssignedUsers from './AssignedUsers';
import TaskProgressBar from './TaskProgressBar';
import { formatTaskDueDate, isTaskOverdue, normalizeTaskStatus } from './taskUtils';

export default function TaskRow({
  task,
  showProject = true,
  canEdit = true,
  onSelectTask,
  onEdit,
  onDelete,
  onUpdateProgress,
}) {
  const taskId = task._id || task.id;
  const title = task.title || task.name || 'Untitled Task';
  const projectName = task.project?.name || task.projectName || 'General';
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
    <tr
      onClick={() => onSelectTask?.(task)}
      onKeyDown={(e) => {
        if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onSelectTask?.(task);
        }
      }}
      tabIndex={0}
      className="group cursor-pointer border-b border-[var(--dn-border-subtle)] transition-colors hover:bg-[var(--dn-bg-elevated)]/60 focus-visible:bg-[var(--dn-bg-elevated)]/70 focus-visible:outline-none"
    >
      {/* Task Name + Description + Labels */}
      <td className="py-3.5 pl-5 pr-4">
        <div className="flex items-start gap-2.5">
          <div className="mt-0.5 shrink-0 text-[var(--dn-text-muted)]">
            {canonicalStatus === 'Completed' ? (
              <CheckCircle2 size={16} className="text-[var(--dn-status-success)]" aria-hidden="true" />
            ) : (
              <Circle size={16} strokeWidth={1.6} aria-hidden="true" />
            )}
          </div>
          <div className="min-w-0">
            <p className="text-[13px] font-semibold text-[var(--dn-text-primary)] transition-colors group-hover:text-[var(--dn-brand-primary-text)]">
              {title}
            </p>
            {task.description && (
              <p className="mt-0.5 line-clamp-1 text-xs text-[var(--dn-text-muted)]">
                {task.description}
              </p>
            )}
            {labels.length > 0 && (
              <div className="mt-1.5 flex flex-wrap gap-1">
                {labels.slice(0, 3).map((lbl) => (
                  <span
                    key={lbl}
                    className="rounded-[var(--dn-radius-sm)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--dn-text-muted)]"
                  >
                    {lbl}
                  </span>
                ))}
                {labels.length > 3 && (
                  <span className="font-mono text-[10px] text-[var(--dn-text-muted)]">
                    +{labels.length - 3}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
      </td>

      {/* Project */}
      {showProject && (
        <td className="px-4 py-3.5">
          <span className="inline-flex max-w-[140px] truncate rounded-[var(--dn-radius-sm)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] px-2 py-0.5 font-mono text-[11px] font-medium text-[var(--dn-text-secondary)]">
            {projectName}
          </span>
        </td>
      )}

      {/* Priority */}
      <td className="px-4 py-3.5">
        <PriorityBadge priority={task.priority} />
      </td>

      {/* Status */}
      <td className="px-4 py-3.5">
        <StatusBadge status={task.status} />
      </td>

      {/* Due Date */}
      <td className="whitespace-nowrap px-4 py-3.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <span
            className={`inline-flex items-center gap-1.5 whitespace-nowrap font-mono text-[11px] ${
              overdue
                ? 'font-semibold text-[var(--dn-status-danger)]'
                : 'text-[var(--dn-text-secondary)]'
            }`}
          >
            <Calendar size={12} aria-hidden="true" />
            <span>{formatTaskDueDate(task.dueDate)}</span>
          </span>
          {overdue && (
            <span className="rounded-[var(--dn-radius-sm)] border border-[var(--dn-status-danger-border)] bg-[var(--dn-status-danger-bg)] px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase text-[var(--dn-status-danger)]">
              Overdue
            </span>
          )}
        </div>
      </td>

      {/* Assignees */}
      <td className="px-4 py-3.5">
        <AssignedUsers task={task} />
      </td>

      {/* Progress */}
      <td className="w-[15%] px-4 py-3.5" onClick={(e) => e.stopPropagation()}>
        <TaskProgressBar
          progress={progressVal}
          readOnly={!canEdit}
          onUpdateProgress={
            canEdit ? (newProg) => onUpdateProgress?.(taskId, newProg) : undefined
          }
        />
      </td>

      {/* Actions */}
      <td className="py-3.5 pr-5 text-right" onClick={(e) => e.stopPropagation()}>
        {canEdit ? (
          <div className="flex items-center justify-end gap-1">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onEdit?.(task);
              }}
              aria-label={`Edit task ${title}`}
              title="Edit Task"
              className="rounded-[var(--dn-radius-md)] p-1.5 text-[var(--dn-text-muted)] transition-colors hover:bg-[var(--dn-bg-elevated)] hover:text-[var(--dn-brand-primary-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
            >
              <Pencil size={14} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onDelete?.(task);
              }}
              aria-label={`Delete task ${title}`}
              title="Delete Task"
              className="rounded-[var(--dn-radius-md)] p-1.5 text-[var(--dn-text-muted)] transition-colors hover:bg-[var(--dn-status-danger-bg)] hover:text-[var(--dn-status-danger)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-status-danger)]"
            >
              <Trash2 size={14} aria-hidden="true" />
            </button>
          </div>
        ) : (
          <span className="font-mono text-[10px] text-[var(--dn-text-muted)]">View only</span>
        )}
      </td>
    </tr>
  );
}
