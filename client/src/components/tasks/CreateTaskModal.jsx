import { useState, useEffect, useCallback, useRef } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { X, Calendar, Tag, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import { projectService } from '../../services/api/projectService';
import { taskService } from '../../services/api/taskService';
import GitHubAssigneeSearch from './GitHubAssigneeSearch';
import { modalBackdropVariants, modalPanelVariants } from '../motion';
import {
  TASK_COLUMNS,
  TASK_PRIORITIES,
  normalizeTaskStatus,
  getNextProgressForStatus,
  extractTaskAssignees,
} from './taskUtils';

/**
 * CreateTaskModal — Midnight Studio create & edit task dialog.
 * Supports project association, priority, canonical workflow status, due date,
 * persisted labels tags, progress slider, and GitHub multi-assignee selection.
 */
export default function CreateTaskModal({
  isOpen,
  onClose,
  onTaskSaved,
  taskToEdit = null,
  defaultProjectId = null,
  defaultStatus = 'Todo',
}) {
  const [title, setTitle] = useState('');
  const [projectId, setProjectId] = useState('');
  const [projects, setProjects] = useState([]);
  const [priority, setPriority] = useState('Medium');
  const [status, setStatus] = useState('Todo');
  const [dueDate, setDueDate] = useState('');
  const [progress, setProgress] = useState(0);
  const [description, setDescription] = useState('');
  const [labels, setLabels] = useState([]);
  const [labelInput, setLabelInput] = useState('');
  const [assignees, setAssignees] = useState([]);
  const [loading, setLoading] = useState(false);
  const previousFocusRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      previousFocusRef.current = document.activeElement;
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
      if (e.key === 'Escape' && isOpen && !loading) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, loading, onClose]);

  const fetchProjects = useCallback(async () => {
    try {
      const res = await projectService.getProjects();
      const list = res.data || res.projects || [];
      setProjects(list);
      setProjectId((prev) => {
        if (prev) return prev;
        if (defaultProjectId) return defaultProjectId;
        return list.length > 0 ? list[0]._id || list[0].id : '';
      });
    } catch (err) {
      console.error('Failed to load projects for dropdown:', err);
    }
  }, [defaultProjectId]);

  useEffect(() => {
    if (!isOpen) return;

    fetchProjects();
    if (taskToEdit) {
      const canonical = normalizeTaskStatus(taskToEdit.status);
      setTitle(taskToEdit.title || taskToEdit.name || '');
      setProjectId(taskToEdit.project?._id || taskToEdit.project || defaultProjectId || '');
      setPriority(taskToEdit.priority || 'Medium');
      setStatus(canonical);
      setDueDate(
        taskToEdit.dueDate
          ? new Date(taskToEdit.dueDate).toISOString().split('T')[0]
          : ''
      );
      setProgress(
        typeof taskToEdit.progress === 'number'
          ? taskToEdit.progress
          : canonical === 'Completed'
            ? 100
            : 0
      );
      setDescription(taskToEdit.description || '');
      setLabels(
        Array.isArray(taskToEdit.labels)
          ? taskToEdit.labels.map((l) => String(l).trim()).filter(Boolean)
          : []
      );
      setLabelInput('');
      setAssignees(extractTaskAssignees(taskToEdit));
    } else {
      const canonicalDefault = normalizeTaskStatus(defaultStatus);
      setTitle('');
      setProjectId(defaultProjectId || '');
      setPriority('Medium');
      setStatus(canonicalDefault);
      setDueDate('');
      setProgress(
        canonicalDefault === 'Completed'
          ? 100
          : getNextProgressForStatus(canonicalDefault, 0)
      );
      setDescription('');
      setLabels([]);
      setLabelInput('');
      setAssignees([]);
    }
  }, [isOpen, taskToEdit, defaultProjectId, defaultStatus, fetchProjects]);

  const handleAddAssignee = (user) => {
    setAssignees((prev) => [...prev, user]);
  };

  const handleRemoveAssignee = (username) => {
    setAssignees((prev) =>
      prev.filter(
        (a) =>
          (a.githubUsername || a.username || a.login || '').toLowerCase() !==
          (username || '').toLowerCase()
      )
    );
  };

  const appendLabel = (raw) => {
    const clean = String(raw || '')
      .replace(/,/g, '')
      .trim()
      .slice(0, 30);
    if (!clean) return;
    setLabels((prev) => {
      if (prev.length >= 10) return prev;
      if (prev.some((existing) => existing.toLowerCase() === clean.toLowerCase())) {
        return prev;
      }
      return [...prev, clean];
    });
    setLabelInput('');
  };

  const handleLabelKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      if (labelInput.trim()) {
        e.preventDefault();
        appendLabel(labelInput);
      }
    } else if (e.key === 'Backspace' && !labelInput && labels.length > 0) {
      setLabels((prev) => prev.slice(0, -1));
    }
  };

  const handleRemoveLabel = (targetLabel) => {
    setLabels((prev) => prev.filter((item) => item !== targetLabel));
  };

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget && !loading) onClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;

    if (!title.trim()) {
      toast.error('Please provide a task title.');
      return;
    }

    if (!projectId) {
      toast.error('Please select a project for this task.');
      return;
    }

    setLoading(true);

    try {
      const pendingLabel = labelInput.replace(/,/g, '').trim().slice(0, 30);
      const finalLabels =
        pendingLabel &&
        labels.length < 10 &&
        !labels.some((l) => l.toLowerCase() === pendingLabel.toLowerCase())
          ? [...labels, pendingLabel]
          : labels;

      const formattedAssignees = assignees.map((a) => {
        const u = (a.githubUsername || a.username || a.login || '').trim();
        const av = (a.githubAvatar || a.avatar || a.avatar_url || '').trim();
        const pr = (a.githubProfile || a.profile || a.html_url || '').trim();
        return {
          githubUsername: u,
          githubAvatar: av,
          githubProfile: pr,
          username: u,
          avatar: av,
          profile: pr,
        };
      });

      const payload = {
        title: title.trim(),
        project: projectId,
        priority,
        status,
        dueDate: dueDate || null,
        progress: Number(progress) || 0,
        description: description.trim(),
        labels: finalLabels,
        assignees: formattedAssignees,
      };

      if (taskToEdit?._id || taskToEdit?.id) {
        await taskService.updateTask(taskToEdit._id || taskToEdit.id, payload);
        toast.success('Task updated successfully.');
      } else {
        await taskService.createTask(payload);
        toast.success('Task created successfully.');
      }

      if (onTaskSaved) onTaskSaved();
      onClose();
    } catch (err) {
      console.error('Error saving task:', err);
      toast.error(err.response?.data?.message || 'Failed to save task.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="create-task-backdrop"
            variants={modalBackdropVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            role="dialog"
            aria-modal="true"
            aria-label={taskToEdit ? 'Edit Task' : 'Create New Task'}
            onClick={handleBackdropClick}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-[var(--dn-bg-overlay,rgba(8,9,13,0.68))] p-4 backdrop-blur-sm"
          >
            <motion.div
              key="create-task-panel"
              variants={modalPanelVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              className="relative w-full max-w-xl overflow-hidden rounded-[var(--dn-radius-xl)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)] shadow-[var(--dn-shadow-lg)]"
            >
              {/* Header */}
              <div className="flex items-start justify-between border-b border-[var(--dn-border-subtle)] px-6 py-4">
                <div>
                  <h2 className="text-base font-semibold tracking-[-0.015em] text-[var(--dn-text-primary)]">
                    {taskToEdit ? 'Edit Task' : 'Create New Task'}
                  </h2>
                  <p className="mt-0.5 text-xs text-[var(--dn-text-muted)]">
                    {taskToEdit
                      ? 'Update task details, labels, schedule, and assignees.'
                      : 'Add a deliverable to your project workflow.'}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => !loading && onClose()}
                  aria-label="Close modal"
                  className="rounded-[var(--dn-radius-md)] p-1.5 text-[var(--dn-text-muted)] transition-colors hover:bg-[var(--dn-bg-elevated)] hover:text-[var(--dn-text-primary)] disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
                >
                  <X size={18} aria-hidden="true" />
                </button>
              </div>

              {/* Form Body */}
              <form
                onSubmit={handleSubmit}
                className="max-h-[75vh] space-y-4 overflow-y-auto px-6 py-5"
              >
                {/* Task Title */}
                <div>
                  <label
                    htmlFor="task-title-input"
                    className="mb-1.5 block text-xs font-medium text-[var(--dn-text-secondary)]"
                  >
                    Task Title *
                  </label>
                  <input
                    id="task-title-input"
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Implement OAuth token refresh"
                    required
                    className="h-10 w-full rounded-[var(--dn-radius-md)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-elevated)] px-3 text-sm font-medium text-[var(--dn-text-primary)] placeholder:text-[var(--dn-text-muted)] outline-none transition-colors focus:border-[var(--dn-border-focus)] focus:bg-[var(--dn-bg-surface)]"
                  />
                </div>

                {/* Project & Due Date */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="task-project-select"
                      className="mb-1.5 block text-xs font-medium text-[var(--dn-text-secondary)]"
                    >
                      Project *
                    </label>
                    <select
                      id="task-project-select"
                      value={projectId}
                      onChange={(e) => setProjectId(e.target.value)}
                      required
                      disabled={Boolean(taskToEdit)}
                      className="h-10 w-full rounded-[var(--dn-radius-md)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-elevated)] px-3 text-xs font-medium text-[var(--dn-text-primary)] outline-none transition-colors focus:border-[var(--dn-border-focus)] focus:bg-[var(--dn-bg-surface)] disabled:cursor-not-allowed disabled:opacity-65"
                    >
                      {projects.length === 0 ? (
                        <option value="">No projects available</option>
                      ) : (
                        projects.map((p) => (
                          <option key={p._id || p.id} value={p._id || p.id}>
                            {p.name}
                          </option>
                        ))
                      )}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="task-due-date-input"
                      className="mb-1.5 block text-xs font-medium text-[var(--dn-text-secondary)]"
                    >
                      Due Date
                    </label>
                    <div className="relative">
                      <input
                        id="task-due-date-input"
                        type="date"
                        value={dueDate}
                        onChange={(e) => setDueDate(e.target.value)}
                        className="h-10 w-full rounded-[var(--dn-radius-md)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-elevated)] px-3 pr-9 text-xs font-medium text-[var(--dn-text-primary)] outline-none transition-colors focus:border-[var(--dn-border-focus)] focus:bg-[var(--dn-bg-surface)]"
                      />
                      <Calendar
                        size={14}
                        aria-hidden="true"
                        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[var(--dn-text-muted)]"
                      />
                    </div>
                  </div>
                </div>

                {/* Priority & Workflow Status */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="task-priority-select"
                      className="mb-1.5 block text-xs font-medium text-[var(--dn-text-secondary)]"
                    >
                      Priority
                    </label>
                    <select
                      id="task-priority-select"
                      value={priority}
                      onChange={(e) => setPriority(e.target.value)}
                      className="h-10 w-full rounded-[var(--dn-radius-md)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-elevated)] px-3 text-xs font-medium text-[var(--dn-text-primary)] outline-none transition-colors focus:border-[var(--dn-border-focus)] focus:bg-[var(--dn-bg-surface)]"
                    >
                      {TASK_PRIORITIES.map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="task-status-select"
                      className="mb-1.5 block text-xs font-medium text-[var(--dn-text-secondary)]"
                    >
                      Status
                    </label>
                    <select
                      id="task-status-select"
                      value={status}
                      onChange={(e) => {
                        const s = e.target.value;
                        setStatus(s);
                        setProgress((prev) => getNextProgressForStatus(s, prev));
                      }}
                      className="h-10 w-full rounded-[var(--dn-radius-md)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-elevated)] px-3 text-xs font-medium text-[var(--dn-text-primary)] outline-none transition-colors focus:border-[var(--dn-border-focus)] focus:bg-[var(--dn-bg-surface)]"
                    >
                      {TASK_COLUMNS.map((col) => (
                        <option key={col.status} value={col.status}>
                          {col.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Labels / Tags */}
                <div>
                  <label
                    htmlFor="task-label-input"
                    className="mb-1.5 flex items-center justify-between text-xs font-medium text-[var(--dn-text-secondary)]"
                  >
                    <span>Labels</span>
                    <span className="font-mono text-[10px] text-[var(--dn-text-muted)]">
                      {labels.length}/10
                    </span>
                  </label>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Tag
                        size={13}
                        aria-hidden="true"
                        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--dn-text-muted)]"
                      />
                      <input
                        id="task-label-input"
                        type="text"
                        value={labelInput}
                        onChange={(e) => setLabelInput(e.target.value)}
                        onKeyDown={handleLabelKeyDown}
                        placeholder="Add tag (press Enter or comma)..."
                        className="h-9 w-full rounded-[var(--dn-radius-md)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-elevated)] pl-8 pr-3 text-xs font-medium text-[var(--dn-text-primary)] placeholder:text-[var(--dn-text-muted)] outline-none transition-colors focus:border-[var(--dn-border-focus)] focus:bg-[var(--dn-bg-surface)]"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => appendLabel(labelInput)}
                      disabled={!labelInput.trim() || labels.length >= 10}
                      className="inline-flex h-9 items-center gap-1 rounded-[var(--dn-radius-md)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-elevated)] px-3 text-xs font-medium text-[var(--dn-text-primary)] transition-colors hover:bg-[var(--dn-bg-subtle)] disabled:opacity-40"
                    >
                      <Plus size={13} aria-hidden="true" />
                      Add
                    </button>
                  </div>
                  {labels.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {labels.map((label) => (
                        <span
                          key={label}
                          className="inline-flex items-center gap-1 rounded-full border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] py-0.5 pl-2.5 pr-1.5 font-mono text-[11px] font-medium text-[var(--dn-text-secondary)]"
                        >
                          {label}
                          <button
                            type="button"
                            onClick={() => handleRemoveLabel(label)}
                            aria-label={`Remove label ${label}`}
                            className="rounded-full p-0.5 text-[var(--dn-text-muted)] transition-colors hover:text-[var(--dn-status-danger)]"
                          >
                            <X size={11} aria-hidden="true" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* GitHub Multi-Assignee Search */}
                <GitHubAssigneeSearch
                  assignees={assignees}
                  onAddAssignee={handleAddAssignee}
                  onRemoveAssignee={handleRemoveAssignee}
                />

                {/* Progress */}
                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label
                      htmlFor="task-progress-range"
                      className="text-xs font-medium text-[var(--dn-text-secondary)]"
                    >
                      Progress
                    </label>
                    <span className="font-mono text-xs font-semibold tabular-nums text-[var(--dn-brand-primary-text)]">
                      {progress}%
                    </span>
                  </div>
                  <input
                    id="task-progress-range"
                    type="range"
                    min="0"
                    max="100"
                    value={progress}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setProgress(val);
                      if (val === 100) setStatus('Completed');
                    }}
                    className="h-2 w-full cursor-pointer rounded-lg bg-[var(--dn-bg-muted)] accent-[var(--dn-brand-primary)]"
                  />
                </div>

                {/* Description */}
                <div>
                  <label
                    htmlFor="task-description-input"
                    className="mb-1.5 block text-xs font-medium text-[var(--dn-text-secondary)]"
                  >
                    Description
                  </label>
                  <textarea
                    id="task-description-input"
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Scope, acceptance criteria, and implementation notes..."
                    className="w-full resize-y rounded-[var(--dn-radius-md)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-elevated)] px-3 py-2 text-xs leading-relaxed text-[var(--dn-text-primary)] placeholder:text-[var(--dn-text-muted)] outline-none transition-colors focus:border-[var(--dn-border-focus)] focus:bg-[var(--dn-bg-surface)]"
                  />
                </div>

                {/* Footer Actions */}
                <div className="flex items-center justify-end gap-2.5 border-t border-[var(--dn-border-subtle)] pt-4">
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => !loading && onClose()}
                    className="rounded-[var(--dn-radius-md)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-elevated)] px-4 py-2 text-xs font-medium text-[var(--dn-text-primary)] transition-colors hover:bg-[var(--dn-bg-subtle)] disabled:opacity-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="rounded-[var(--dn-radius-md)] bg-[var(--dn-brand-primary-btn)] px-5 py-2 text-xs font-semibold text-[var(--dn-brand-primary-fg)] transition-colors hover:bg-[var(--dn-brand-primary-hover)] disabled:opacity-50"
                  >
                    {loading
                      ? 'Saving...'
                      : taskToEdit
                        ? 'Save Changes'
                        : 'Create Task'}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
