import { useState } from 'react';
import { motion, MotionConfig } from 'motion/react';
import { Plus } from 'lucide-react';
import TaskCard from './TaskCard';
import { TASK_COLUMNS, normalizeTaskStatus } from '../../tasks/taskUtils';
import { DN_EASE } from '../../motion';

export default function KanbanBoard({
  tasks = [],
  loading = false,
  showProject = true,
  canEdit = true,
  onSelectTask,
  onEdit,
  onDelete,
  onMoveStatus,
  onNewTaskInColumn,
}) {
  const [draggedTaskId, setDraggedTaskId] = useState(null);
  const [dragOverStatus, setDragOverStatus] = useState(null);

  if (loading) {
    return (
      <div
        role="status"
        aria-label="Loading Kanban board"
        className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4"
      >
        {TASK_COLUMNS.map((col) => (
          <div
            key={col.status}
            className="h-80 animate-pulse rounded-[var(--dn-radius-xl)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)]"
          />
        ))}
      </div>
    );
  }

  const handleDragStart = (e, task) => {
    const id = task._id || task.id;
    setDraggedTaskId(id);
    if (e.dataTransfer) {
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', String(id));
    }
  };

  const handleDragEnd = () => {
    setDraggedTaskId(null);
    setDragOverStatus(null);
  };

  const handleDragOver = (e, status) => {
    if (!canEdit) return;
    e.preventDefault();
    if (e.dataTransfer) {
      e.dataTransfer.dropEffect = 'move';
    }
    if (dragOverStatus !== status) {
      setDragOverStatus(status);
    }
  };

  const handleDragLeave = (e, status) => {
    if (!e.currentTarget.contains(e.relatedTarget) && dragOverStatus === status) {
      setDragOverStatus(null);
    }
  };

  const handleDrop = (e, targetStatus) => {
    if (!canEdit) return;
    e.preventDefault();
    const fallbackId = e.dataTransfer?.getData('text/plain');
    const resolvedId = draggedTaskId || fallbackId;
    setDraggedTaskId(null);
    setDragOverStatus(null);
    if (resolvedId) {
      onMoveStatus?.(resolvedId, targetStatus);
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {TASK_COLUMNS.map((column) => {
          const columnTasks = tasks.filter(
            (t) => normalizeTaskStatus(t.status) === column.status
          );
          const isDropTarget = dragOverStatus === column.status;

          return (
            <section
              key={column.status}
              aria-label={`${column.label} column (${columnTasks.length} tasks)`}
              onDragOver={(e) => handleDragOver(e, column.status)}
              onDragLeave={(e) => handleDragLeave(e, column.status)}
              onDrop={(e) => handleDrop(e, column.status)}
              className={`flex min-h-[320px] flex-col rounded-[var(--dn-radius-xl)] border p-3 transition-colors duration-150 ${
                isDropTarget
                  ? 'border-[var(--dn-brand-primary)] bg-[var(--dn-brand-primary-subtle)]/35'
                  : 'border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)]/45'
              }`}
            >
              {/* Column Header */}
              <div className="mb-3 flex items-center justify-between gap-2 px-1">
                <div className="flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className={`h-2 w-2 rounded-full ${column.accentDot}`}
                  />
                  <h3 className="text-xs font-semibold tracking-[-0.01em] text-[var(--dn-text-primary)]">
                    {column.label}
                  </h3>
                  <span className="rounded-[var(--dn-radius-sm)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] px-1.5 py-0.5 font-mono text-[10px] font-semibold tabular-nums text-[var(--dn-text-muted)]">
                    {columnTasks.length}
                  </span>
                </div>

                {canEdit && onNewTaskInColumn && (
                  <button
                    type="button"
                    onClick={() => onNewTaskInColumn(column.status)}
                    aria-label={`Add task to ${column.label}`}
                    title={`Add task in ${column.label}`}
                    className="inline-flex h-6 w-6 items-center justify-center rounded-[var(--dn-radius-sm)] text-[var(--dn-text-muted)] transition-colors hover:bg-[var(--dn-bg-surface)] hover:text-[var(--dn-text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
                  >
                    <Plus size={13} aria-hidden="true" />
                  </button>
                )}
              </div>

              {/* Column Cards */}
              <div className="flex flex-1 flex-col gap-2.5">
                {columnTasks.length === 0 ? (
                  <div className="flex flex-1 flex-col items-center justify-center rounded-[var(--dn-radius-lg)] border border-dashed border-[var(--dn-border-subtle)] px-3 py-8 text-center">
                    <p className="font-mono text-[11px] text-[var(--dn-text-muted)]">
                      {isDropTarget ? `Drop to move to ${column.label}` : `No tasks in ${column.label}`}
                    </p>
                  </div>
                ) : (
                  columnTasks.map((task) => {
                    const id = task._id || task.id;
                    return (
                      <motion.div
                        key={id}
                        layout="position"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.18, ease: DN_EASE }}
                      >
                        <TaskCard
                          task={task}
                          showProject={showProject}
                          canEdit={canEdit}
                          isDragging={draggedTaskId === id}
                          onSelectTask={onSelectTask}
                          onEdit={onEdit}
                          onDelete={onDelete}
                          onMoveStatus={onMoveStatus}
                          onDragStart={handleDragStart}
                          onDragEnd={handleDragEnd}
                        />
                      </motion.div>
                    );
                  })
                )}
              </div>
            </section>
          );
        })}
      </div>
    </MotionConfig>
  );
}
