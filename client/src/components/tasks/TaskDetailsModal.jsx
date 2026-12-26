import { useState, useEffect, useRef } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  Folder,
  History,
  Pencil,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import PriorityBadge from './PriorityBadge';
import StatusBadge from './StatusBadge';
import { DN_EASE, modalBackdropVariants } from '../motion';
import {
  TASK_COLUMNS,
  extractTaskAssignees,
  formatTaskDueDate,
  formatTaskTimestamp,
  isTaskOverdue,
  normalizeTaskStatus,
} from './taskUtils';

/**
 * TaskDetailsModal — Midnight Studio slide-over drawer.
 * Displays full task details, inline status switching (when editable),
 * overdue warnings, labels, GitHub assignees, and truthful backend audit timestamps.
 */
export default function TaskDetailsModal({
  isOpen,
  task,
  canEdit = true,
  onClose,
  onEdit,
  onDelete,
  onMoveStatus,
}) {
  const [isExpanded, setIsExpanded] = useState(false);
  const drawerRef = useRef(null);
  const previousFocusRef = useRef(null);

  useEffect(() => {
    setIsExpanded(false);
  }, [task?._id, task?.id]);

  useEffect(() => {
    if (isOpen) {
      previousFocusRef.current = document.activeElement;
      requestAnimationFrame(() => {
        drawerRef.current?.focus();
      });
    } else if (
      previousFocusRef.current &&
      typeof previousFocusRef.current.focus === 'function'
    ) {
      const target = previousFocusRef.current;
      previousFocusRef.current = null;
      requestAnimationFrame(() => {
        if (document.contains(target)) target.focus();
      });
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const title = task?.title || task?.name || 'Untitled Task';
  const description = task?.description?.trim() || 'No description provided.';
  const projectName = task?.project?.name || task?.projectName || 'General';
  const priority = task?.priority || 'Medium';
  const canonicalStatus = normalizeTaskStatus(task?.status);
  const overdue = isTaskOverdue(task);
  const labels = Array.isArray(task?.labels) ? task.labels.filter(Boolean) : [];
  const assigneesList = extractTaskAssignees(task);
  const progressVal =
    typeof task?.progress === 'number'
      ? task.progress
      : canonicalStatus === 'Completed'
        ? 100
        : 0;

  const isLongDescription = description.length > 500;
  const displayedDescription =
    isLongDescription && !isExpanded
      ? `${description.slice(0, 500)}...`
      : description;

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) onClose();
  };

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {isOpen && task && (
          <motion.div
            key="task-details-backdrop"
            variants={modalBackdropVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            role="dialog"
            aria-modal="true"
            aria-labelledby="task-details-title"
            onClick={handleBackdropClick}
            className="fixed inset-0 z-[100] flex justify-end bg-[var(--dn-bg-overlay,rgba(8,9,13,0.68))] backdrop-blur-sm"
          >
            <motion.aside
              ref={drawerRef}
              tabIndex={-1}
              initial={{ x: '100%', opacity: 0.7 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: '100%', opacity: 0.7 }}
              transition={{ duration: 0.22, ease: DN_EASE }}
              className="flex h-full w-full max-w-xl flex-col border-l border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] shadow-[var(--dn-shadow-lg)] outline-none"
            >
              {/* Top Header */}
              <div className="flex items-start justify-between gap-3 border-b border-[var(--dn-border-subtle)] px-5 py-4 sm:px-6">
                <div className="min-w-0 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-[var(--dn-radius-md)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[var(--dn-text-secondary)]">
                      <Folder size={11} className="text-[var(--dn-text-muted)]" aria-hidden="true" />
                      {projectName}
                    </span>
                    <PriorityBadge priority={priority} />
                    <StatusBadge status={canonicalStatus} />
                    {overdue && (
                      <span className="inline-flex items-center gap-1 rounded-[var(--dn-radius-pill)] border border-[var(--dn-status-danger-border)] bg-[var(--dn-status-danger-bg)] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.04em] text-[var(--dn-status-danger)]">
                        <AlertCircle size={10} aria-hidden="true" />
                        Overdue
                      </span>
                    )}
                  </div>
                  <h2
                    id="task-details-title"
                    className="text-lg font-semibold leading-snug tracking-[-0.015em] text-[var(--dn-text-primary)]"
                  >
                    {title}
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close task details"
                  className="shrink-0 rounded-[var(--dn-radius-md)] p-1.5 text-[var(--dn-text-muted)] transition-colors hover:bg-[var(--dn-bg-elevated)] hover:text-[var(--dn-text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
                >
                  <X size={18} aria-hidden="true" />
                </button>
              </div>

              {/* Scrollable Body */}
              <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-6">
                {/* Inline Workflow Stage Selector */}
                {canEdit && onMoveStatus && (
                  <div>
                    <span className="mb-2 block font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-[var(--dn-text-muted)]">
                      Workflow Stage
                    </span>
                    <div
                      role="group"
                      aria-label="Update task status"
                      className="grid grid-cols-2 gap-1.5 sm:grid-cols-4"
                    >
                      {TASK_COLUMNS.map((col) => {
                        const active = col.status === canonicalStatus;
                        return (
                          <button
                            key={col.status}
                            type="button"
                            aria-pressed={active}
                            onClick={() => {
                              if (!active) {
                                onMoveStatus(task._id || task.id, col.status);
                              }
                            }}
                            className={`flex items-center justify-center gap-1.5 rounded-[var(--dn-radius-md)] border px-2.5 py-2 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)] ${
                              active
                                ? 'border-[var(--dn-brand-primary)] bg-[var(--dn-brand-primary-subtle)] text-[var(--dn-brand-primary-text)]'
                                : 'border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] text-[var(--dn-text-secondary)] hover:border-[var(--dn-border-default)] hover:text-[var(--dn-text-primary)]'
                            }`}
                          >
                            <span
                              aria-hidden="true"
                              className={`h-1.5 w-1.5 rounded-full ${col.accentDot}`}
                            />
                            {col.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Metadata Strip */}
                <div className="grid grid-cols-2 gap-3 rounded-[var(--dn-radius-xl)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] p-4 sm:grid-cols-3">
                  <div>
                    <span className="block font-mono text-[10px] uppercase tracking-[0.06em] text-[var(--dn-text-muted)]">
                      Progress
                    </span>
                    <div className="mt-1.5 flex items-center gap-2">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[var(--dn-bg-muted)]">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            progressVal >= 100
                              ? 'bg-[var(--dn-status-success)]'
                              : 'bg-[var(--dn-brand-primary)]'
                          }`}
                          style={{ width: `${progressVal}%` }}
                        />
                      </div>
                      <span className="font-mono text-xs font-semibold tabular-nums text-[var(--dn-text-primary)]">
                        {progressVal}%
                      </span>
                    </div>
                  </div>

                  <div>
                    <span className="block font-mono text-[10px] uppercase tracking-[0.06em] text-[var(--dn-text-muted)]">
                      Due Date
                    </span>
                    <div
                      className={`mt-1.5 flex items-center gap-1.5 font-mono text-xs font-medium ${
                        overdue
                          ? 'text-[var(--dn-status-danger)]'
                          : 'text-[var(--dn-text-primary)]'
                      }`}
                    >
                      <Calendar size={12} aria-hidden="true" />
                      <span>{formatTaskDueDate(task.dueDate)}</span>
                    </div>
                  </div>

                  <div className="col-span-2 sm:col-span-1">
                    <span className="block font-mono text-[10px] uppercase tracking-[0.06em] text-[var(--dn-text-muted)]">
                      Updated
                    </span>
                    <div className="mt-1.5 flex items-center gap-1.5 font-mono text-xs font-medium text-[var(--dn-text-secondary)]">
                      <Clock size={12} aria-hidden="true" />
                      <span className="truncate">{formatTaskTimestamp(task.updatedAt)}</span>
                    </div>
                  </div>
                </div>

                {/* Description */}
                <section aria-labelledby="task-desc-heading">
                  <h3
                    id="task-desc-heading"
                    className="mb-2 font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-[var(--dn-text-muted)]"
                  >
                    Description
                  </h3>
                  <div className="rounded-[var(--dn-radius-xl)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] p-4">
                    <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-[var(--dn-text-secondary)]">
                      {displayedDescription}
                    </p>
                    {isLongDescription && (
                      <button
                        type="button"
                        onClick={() => setIsExpanded((prev) => !prev)}
                        className="mt-2.5 text-xs font-semibold text-[var(--dn-brand-primary-text)] hover:underline"
                      >
                        {isExpanded ? 'Show less' : 'Show full description'}
                      </button>
                    )}
                  </div>
                </section>

                {/* Labels */}
                <section aria-labelledby="task-labels-heading">
                  <h3
                    id="task-labels-heading"
                    className="mb-2 flex items-center gap-1.5 font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-[var(--dn-text-muted)]"
                  >
                    <Tag size={11} aria-hidden="true" />
                    Labels ({labels.length})
                  </h3>
                  {labels.length === 0 ? (
                    <p className="text-xs text-[var(--dn-text-muted)]">No labels attached.</p>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      {labels.map((label) => (
                        <span
                          key={label}
                          className="rounded-full border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[var(--dn-text-secondary)]"
                        >
                          {label}
                        </span>
                      ))}
                    </div>
                  )}
                </section>

                {/* GitHub Assignees */}
                <section aria-labelledby="task-assignees-heading">
                  <h3
                    id="task-assignees-heading"
                    className="mb-2.5 font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-[var(--dn-text-muted)]"
                  >
                    GitHub Assignees ({assigneesList.length})
                  </h3>
                  {assigneesList.length === 0 ? (
                    <p className="text-xs text-[var(--dn-text-muted)]">
                      No assignees assigned to this task.
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      {assigneesList.map((assignee) => (
                        <div
                          key={assignee.username}
                          className="flex items-center justify-between rounded-[var(--dn-radius-lg)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] p-2.5"
                        >
                          <div className="flex min-w-0 items-center gap-2.5">
                            <img
                              src={assignee.avatar}
                              alt={assignee.username}
                              className="h-8 w-8 shrink-0 rounded-full border border-[var(--dn-border-subtle)] object-cover"
                              onError={(e) => {
                                e.target.onerror = null;
                                e.target.src = `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(assignee.username)}`;
                              }}
                            />
                            <div className="min-w-0">
                              <p className="truncate font-mono text-xs font-semibold text-[var(--dn-text-primary)]">
                                @{assignee.username}
                              </p>
                              <span className="text-[10px] text-[var(--dn-text-muted)]">
                                GitHub Collaborator
                              </span>
                            </div>
                          </div>

                          {assignee.profile && (
                            <a
                              href={assignee.profile}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex shrink-0 items-center gap-1 rounded-[var(--dn-radius-md)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] px-2 py-1 text-[11px] font-medium text-[var(--dn-brand-primary-text)] transition-colors hover:border-[var(--dn-border-default)]"
                            >
                              Profile <ExternalLink size={10} aria-hidden="true" />
                            </a>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </section>

                {/* Honest Backend Audit Activity (no fabricated comment history) */}
                <section aria-labelledby="task-activity-heading">
                  <h3
                    id="task-activity-heading"
                    className="mb-2.5 flex items-center gap-1.5 font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-[var(--dn-text-muted)]"
                  >
                    <History size={11} aria-hidden="true" />
                    Activity & Timestamps
                  </h3>
                  <div className="space-y-2 rounded-[var(--dn-radius-xl)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] p-3.5 text-xs">
                    <div className="flex items-center justify-between text-[var(--dn-text-secondary)]">
                      <span>Task created</span>
                      <span className="font-mono text-[11px] text-[var(--dn-text-primary)]">
                        {formatTaskTimestamp(task.createdAt)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[var(--dn-text-secondary)]">
                      <span>Last updated</span>
                      <span className="font-mono text-[11px] text-[var(--dn-text-primary)]">
                        {formatTaskTimestamp(task.updatedAt)}
                      </span>
                    </div>
                    {task.completedAt && (
                      <div className="flex items-center justify-between text-[var(--dn-status-success)]">
                        <span className="inline-flex items-center gap-1">
                          <CheckCircle2 size={12} aria-hidden="true" />
                          Completed
                        </span>
                        <span className="font-mono text-[11px]">
                          {formatTaskTimestamp(task.completedAt)}
                        </span>
                      </div>
                    )}
                    <p className="border-t border-[var(--dn-border-subtle)] pt-2 text-[11px] leading-relaxed text-[var(--dn-text-muted)]">
                      Persistent task comments are not yet enabled in the backend API; timestamps and assignment updates above reflect saved MongoDB records.
                    </p>
                  </div>
                </section>
              </div>

              {/* Footer Actions */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] px-5 py-3.5 sm:px-6">
                <span className="font-mono text-[11px] text-[var(--dn-text-muted)]">
                  ID: {task._id || task.id}
                </span>

                <div className="flex items-center gap-2">
                  {canEdit && onDelete && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onDelete(task);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-[var(--dn-radius-md)] border border-[var(--dn-status-danger-border)] bg-[var(--dn-status-danger-bg)] px-3 py-1.5 text-xs font-semibold text-[var(--dn-status-danger)] transition-colors hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-status-danger)]"
                    >
                      <Trash2 size={13} aria-hidden="true" />
                      Delete
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-[var(--dn-radius-md)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)] px-3.5 py-1.5 text-xs font-medium text-[var(--dn-text-primary)] transition-colors hover:bg-[var(--dn-bg-subtle)]"
                  >
                    Close
                  </button>

                  {canEdit && onEdit && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onEdit(task);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-[var(--dn-radius-md)] bg-[var(--dn-brand-primary-btn)] px-4 py-1.5 text-xs font-semibold text-[var(--dn-brand-primary-fg)] transition-colors hover:bg-[var(--dn-brand-primary-hover)]"
                    >
                      <Pencil size={12} aria-hidden="true" />
                      Edit Task
                    </button>
                  )}
                </div>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
