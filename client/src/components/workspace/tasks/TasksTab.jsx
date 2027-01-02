import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { Layers, RotateCcw } from 'lucide-react';
import toast from 'react-hot-toast';
import TaskHeader from './TaskHeader';
import TaskStatistics from './TaskStatistics';
import KanbanBoard from './KanbanBoard';
import TaskTable from '../../tasks/TaskTable';
import CreateTaskModal from '../../tasks/CreateTaskModal';
import TaskDetailsModal from '../../tasks/TaskDetailsModal';
import DeleteTaskModal from '../../tasks/DeleteTaskModal';
import ErrorState from '../../common/ErrorState';
import { taskService } from '../../../services/api/taskService';
import { projectService } from '../../../services/api/projectService';
import {
  PRIORITY_WEIGHT,
  extractTaskAssignees,
  getNextProgressForStatus,
  getStatusDisplayLabel,
  isTaskOverdue,
  normalizeTaskStatus,
} from '../../tasks/taskUtils';

/**
 * TasksTab — Unified Phase 6A Task Management Container.
 * Powers both global `/tasks` and per-project `/projects/:id` Tasks tab:
 * - Interactive 4-column drag-and-drop Kanban Board (To Do, In Progress, In Review, Done)
 * - Dense responsive List View (Table on md+, Cards on mobile)
 * - Multi-criteria search, status/priority/project/assignee filters, and sorting
 * - Optimistic status transitions & progress updates with server rollback
 * - Role-aware edit gating (`canEdit`) and Midnight Studio modals/drawers
 */
export default function TasksTab({
  project = null,
  initialTasks = null,
  onTasksChange,
  canEdit = true,
  deepLinkTaskId = null,
  onClearDeepLinkTask,
}) {
  const activeProjectId = project?._id || project?.id || null;
  const isGlobal = !activeProjectId;

  const [tasks, setTasks] = useState(
    Array.isArray(initialTasks) ? initialTasks : []
  );
  const [projects, setProjects] = useState(project ? [project] : []);
  const [loading, setLoading] = useState(!Array.isArray(initialTasks));
  const [loadError, setLoadError] = useState(null);

  // View & Filter State
  const [viewMode, setViewMode] = useState('board');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [projectFilter, setProjectFilter] = useState('All');
  const [assigneeFilter, setAssigneeFilter] = useState('All');
  const [sortBy, setSortBy] = useState('updated');

  // Modals & Drawers State
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [createDefaultStatus, setCreateDefaultStatus] = useState('Todo');
  const [taskToEdit, setTaskToEdit] = useState(null);
  const [selectedTaskId, setSelectedTaskId] = useState(null);
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const applyTasksUpdate = useCallback(
    (updater) => {
      setTasks((prev) => {
        const next = typeof updater === 'function' ? updater(prev) : updater;
        onTasksChange?.(next);
        return next;
      });
    },
    [onTasksChange]
  );

  // Keep synced when ProjectWorkspacePage updates initialTasks
  useEffect(() => {
    if (Array.isArray(initialTasks)) {
      setTasks(initialTasks);
      setLoading(false);
      setLoadError(null);
    }
  }, [initialTasks]);

  useEffect(() => {
    if (project) {
      setProjects([project]);
    }
  }, [project]);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      if (activeProjectId) {
        const res = await taskService.getProjectTasks(activeProjectId);
        const data = res.data || res.tasks || [];
        setTasks(data);
        onTasksChange?.(data);
      } else {
        const [tasksRes, projectsRes] = await Promise.all([
          taskService.getTasks(),
          projectService.getProjects().catch(() => ({ data: [] })),
        ]);
        const data = tasksRes.data || tasksRes.tasks || [];
        const projList = projectsRes.data || projectsRes.projects || [];
        setTasks(data);
        setProjects(projList);
        onTasksChange?.(data);
      }
    } catch (err) {
      console.error('Failed to fetch tasks from backend:', err);
      const message =
        err.response?.data?.message || 'Failed to load tasks from the server.';
      setLoadError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, [activeProjectId, onTasksChange]);

  useEffect(() => {
    if (!Array.isArray(initialTasks)) {
      fetchTasks();
    } else if (isGlobal) {
      projectService
        .getProjects()
        .then((res) => setProjects(res.data || res.projects || []))
        .catch(() => {});
    }
  }, [fetchTasks, initialTasks, isGlobal]);

  // Keep details drawer pointing to live updated task record
  const selectedTaskForDetails = useMemo(
    () =>
      selectedTaskId
        ? tasks.find((t) => (t._id || t.id) === selectedTaskId) || null
        : null,
    [tasks, selectedTaskId]
  );

  // Open task details drawer automatically when arriving via notification deep-link (?taskId=...)
  const handledDeepLinkTaskRef = useRef(null);
  useEffect(() => {
    if (!deepLinkTaskId) {
      handledDeepLinkTaskRef.current = null;
      return;
    }
    if (loading) return;
    if (handledDeepLinkTaskRef.current === deepLinkTaskId) return;

    handledDeepLinkTaskRef.current = deepLinkTaskId;
    const matched = tasks.find(
      (t) => String(t._id || t.id) === String(deepLinkTaskId)
    );
    if (matched) {
      setSelectedTaskId(matched._id || matched.id);
    } else {
      toast.error('The referenced task is no longer available.');
      onClearDeepLinkTask?.();
    }
  }, [deepLinkTaskId, loading, tasks, onClearDeepLinkTask]);

  // Optimistic Workflow Stage Transition (Kanban drag-and-drop, keyboard select, or Details drawer)
  const handleMoveTaskStatus = useCallback(
    async (taskId, targetStatus) => {
      if (!canEdit) return;
      const canonicalTarget = normalizeTaskStatus(targetStatus);
      const targetTask = tasks.find((t) => (t._id || t.id) === taskId);
      if (!targetTask) return;

      const currentStatus = normalizeTaskStatus(targetTask.status);
      if (currentStatus === canonicalTarget) return;

      const nextProgress = getNextProgressForStatus(
        canonicalTarget,
        typeof targetTask.progress === 'number' ? targetTask.progress : 0
      );

      const snapshot = tasks;
      applyTasksUpdate((prev) =>
        prev.map((t) =>
          (t._id || t.id) === taskId
            ? {
                ...t,
                status: canonicalTarget,
                progress: nextProgress,
                updatedAt: new Date().toISOString(),
              }
            : t
        )
      );

      try {
        const res = await taskService.updateTask(taskId, {
          status: canonicalTarget,
          progress: nextProgress,
        });
        const updatedRecord = res?.data;
        if (updatedRecord) {
          applyTasksUpdate((prev) =>
            prev.map((t) => ((t._id || t.id) === taskId ? updatedRecord : t))
          );
        }
        toast.success(`Moved to ${getStatusDisplayLabel(canonicalTarget)}`);
      } catch (err) {
        applyTasksUpdate(snapshot);
        const msg =
          err.response?.data?.message ||
          'Permission denied or server error moving task.';
        toast.error(msg);
      }
    },
    [canEdit, tasks, applyTasksUpdate]
  );

  // Inline Progress Update (List View)
  const handleUpdateProgress = useCallback(
    async (taskId, newProgress) => {
      if (!canEdit) return;
      const clamped = Math.max(0, Math.min(100, Number(newProgress) || 0));
      const targetTask = tasks.find((t) => (t._id || t.id) === taskId);
      if (!targetTask) return;

      const updateData = { progress: clamped };
      if (clamped === 100) {
        updateData.status = 'Completed';
      }

      const snapshot = tasks;
      applyTasksUpdate((prev) =>
        prev.map((t) =>
          (t._id || t.id) === taskId
            ? {
                ...t,
                ...updateData,
                updatedAt: new Date().toISOString(),
              }
            : t
        )
      );

      try {
        const res = await taskService.updateTask(taskId, updateData);
        const updatedRecord = res?.data;
        if (updatedRecord) {
          applyTasksUpdate((prev) =>
            prev.map((t) => ((t._id || t.id) === taskId ? updatedRecord : t))
          );
        }
        toast.success('Progress updated');
      } catch (err) {
        applyTasksUpdate(snapshot);
        toast.error(
          err.response?.data?.message || 'Failed to update task progress.'
        );
      }
    },
    [canEdit, tasks, applyTasksUpdate]
  );

  const handleConfirmDelete = async (taskId) => {
    if (!taskId || deleting) return;
    setDeleting(true);
    try {
      await taskService.deleteTask(taskId);
      applyTasksUpdate((prev) =>
        prev.filter((t) => (t._id || t.id) !== taskId)
      );
      if (selectedTaskId === taskId) {
        setSelectedTaskId(null);
      }
      setTaskToDelete(null);
      toast.success('Task deleted');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete task.');
    } finally {
      setDeleting(false);
    }
  };

  const handleNewTask = (defaultStatus = 'Todo') => {
    if (!canEdit) return;
    setTaskToEdit(null);
    setCreateDefaultStatus(normalizeTaskStatus(defaultStatus));
    setIsCreateOpen(true);
  };

  const handleEditTask = (task) => {
    if (!canEdit) return;
    setTaskToEdit(task);
    setIsCreateOpen(true);
  };

  const handleRequestDelete = (task) => {
    if (!canEdit || !task) return;
    setTaskToDelete(task);
  };

  const handleClearFilters = () => {
    setSearchQuery('');
    setStatusFilter('All');
    setPriorityFilter('All');
    setProjectFilter('All');
    setAssigneeFilter('All');
  };

  const hasActiveFilters = Boolean(
    searchQuery.trim() ||
      statusFilter !== 'All' ||
      priorityFilter !== 'All' ||
      projectFilter !== 'All' ||
      assigneeFilter !== 'All'
  );

  // Derive unique real assignees across loaded tasks for filter dropdown
  const assigneeOptions = useMemo(() => {
    const names = new Set();
    tasks.forEach((task) => {
      extractTaskAssignees(task).forEach((u) => {
        if (u.username) names.add(u.username);
      });
    });
    return Array.from(names).sort((a, b) => a.localeCompare(b));
  }, [tasks]);

  // Apply Search, Filters, and Sorting
  const filteredTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const matches = tasks.filter((task) => {
      if (q) {
        const title = (task.title || task.name || '').toLowerCase();
        const desc = (task.description || '').toLowerCase();
        const proj = (
          task.project?.name ||
          task.projectName ||
          ''
        ).toLowerCase();
        const labelsText = Array.isArray(task.labels)
          ? task.labels.join(' ').toLowerCase()
          : '';
        const assigneesText = extractTaskAssignees(task)
          .map((a) => a.username.toLowerCase())
          .join(' ');
        if (
          !title.includes(q) &&
          !desc.includes(q) &&
          !proj.includes(q) &&
          !labelsText.includes(q) &&
          !assigneesText.includes(q)
        ) {
          return false;
        }
      }

      if (
        statusFilter !== 'All' &&
        normalizeTaskStatus(task.status) !== statusFilter
      ) {
        return false;
      }

      if (priorityFilter !== 'All' && (task.priority || 'Medium') !== priorityFilter) {
        return false;
      }

      if (isGlobal && projectFilter !== 'All') {
        const taskProjId = task.project?._id || task.project?.id || task.project;
        if (String(taskProjId || '') !== String(projectFilter)) {
          return false;
        }
      }

      if (assigneeFilter === 'Unassigned') {
        if (extractTaskAssignees(task).length > 0) return false;
      } else if (assigneeFilter !== 'All') {
        const target = assigneeFilter.toLowerCase();
        const matched = extractTaskAssignees(task).some(
          (a) => a.username.toLowerCase() === target
        );
        if (!matched) return false;
      }

      return true;
    });

    const sorted = [...matches];
    sorted.sort((a, b) => {
      if (sortBy === 'dueDate') {
        const aTime = a.dueDate ? new Date(a.dueDate).getTime() : Number.POSITIVE_INFINITY;
        const bTime = b.dueDate ? new Date(b.dueDate).getTime() : Number.POSITIVE_INFINITY;
        const aSafe = Number.isNaN(aTime) ? Number.POSITIVE_INFINITY : aTime;
        const bSafe = Number.isNaN(bTime) ? Number.POSITIVE_INFINITY : bTime;
        if (aSafe !== bSafe) return aSafe - bSafe;
        return (
          (PRIORITY_WEIGHT[b.priority] || 0) - (PRIORITY_WEIGHT[a.priority] || 0)
        );
      }

      if (sortBy === 'priority') {
        const diff =
          (PRIORITY_WEIGHT[b.priority] || 0) - (PRIORITY_WEIGHT[a.priority] || 0);
        if (diff !== 0) return diff;
        const aDue = a.dueDate ? new Date(a.dueDate).getTime() : Number.POSITIVE_INFINITY;
        const bDue = b.dueDate ? new Date(b.dueDate).getTime() : Number.POSITIVE_INFINITY;
        return aDue - bDue;
      }

      if (sortBy === 'title') {
        return (a.title || a.name || '').localeCompare(
          b.title || b.name || ''
        );
      }

      // Default: recently updated
      const aUpd = new Date(a.updatedAt || a.createdAt || 0).getTime() || 0;
      const bUpd = new Date(b.updatedAt || b.createdAt || 0).getTime() || 0;
      return bUpd - aUpd;
    });

    return sorted;
  }, [
    tasks,
    searchQuery,
    statusFilter,
    priorityFilter,
    projectFilter,
    assigneeFilter,
    sortBy,
    isGlobal,
  ]);

  // Productivity Statistics across authorized scope
  const stats = useMemo(() => {
    let inProgress = 0;
    let review = 0;
    let completed = 0;
    let overdue = 0;

    tasks.forEach((task) => {
      const canonical = normalizeTaskStatus(task.status);
      if (canonical === 'In Progress') inProgress += 1;
      else if (canonical === 'Review') review += 1;
      else if (canonical === 'Completed') completed += 1;
      if (isTaskOverdue(task)) overdue += 1;
    });

    return {
      total: tasks.length,
      inProgress,
      review,
      completed,
      overdue,
    };
  }, [tasks]);

  return (
    <div className="space-y-1">
      <TaskHeader
        projectName={project?.name || 'Workspace'}
        isGlobal={isGlobal}
        canEdit={canEdit}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        priorityFilter={priorityFilter}
        onPriorityFilterChange={setPriorityFilter}
        projectFilter={projectFilter}
        onProjectFilterChange={setProjectFilter}
        assigneeFilter={assigneeFilter}
        onAssigneeFilterChange={setAssigneeFilter}
        sortBy={sortBy}
        onSortChange={setSortBy}
        projects={projects}
        assigneeOptions={assigneeOptions}
        totalCount={tasks.length}
        filteredCount={filteredTasks.length}
        hasActiveFilters={hasActiveFilters}
        onClearFilters={handleClearFilters}
        onNewTask={() => handleNewTask('Todo')}
      />

      <TaskStatistics
        total={stats.total}
        completed={stats.completed}
        overdue={stats.overdue}
        inProgress={stats.inProgress}
        review={stats.review}
      />

      {loadError && tasks.length === 0 ? (
        <ErrorState
          title="Unable to Load Tasks"
          message={loadError}
          onRetry={fetchTasks}
        />
      ) : viewMode === 'board' ? (
        !loading && tasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-[var(--dn-radius-xl)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] px-4 py-14 text-center">
            <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] text-[var(--dn-text-muted)]">
              <Layers size={20} aria-hidden="true" />
            </div>
            <h3 className="text-sm font-semibold text-[var(--dn-text-primary)]">
              No tasks yet
            </h3>
            <p className="mt-1 max-w-sm text-xs leading-relaxed text-[var(--dn-text-secondary)]">
              Create your first task to populate the To Do, In Progress, In Review, and Done workflow lanes.
            </p>
            {canEdit && (
              <button
                type="button"
                onClick={() => handleNewTask('Todo')}
                className="mt-4 rounded-[var(--dn-radius-md)] bg-[var(--dn-brand-primary-btn)] px-4 py-2 text-xs font-semibold text-[var(--dn-brand-primary-fg)] transition-colors hover:bg-[var(--dn-brand-primary-hover)]"
              >
                Create First Task
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {hasActiveFilters && filteredTasks.length === 0 && !loading && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--dn-radius-lg)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] px-4 py-3 text-xs text-[var(--dn-text-secondary)]">
                <span>No tasks match the active search or filter criteria.</span>
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="inline-flex items-center gap-1.5 rounded-[var(--dn-radius-md)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-elevated)] px-3 py-1 text-xs font-medium text-[var(--dn-text-primary)] transition-colors hover:bg-[var(--dn-bg-subtle)]"
                >
                  <RotateCcw size={12} aria-hidden="true" />
                  Reset filters
                </button>
              </div>
            )}

            <KanbanBoard
              tasks={filteredTasks}
              loading={loading}
              showProject={isGlobal}
              canEdit={canEdit}
              onSelectTask={(task) => setSelectedTaskId(task._id || task.id)}
              onEdit={handleEditTask}
              onDelete={handleRequestDelete}
              onMoveStatus={handleMoveTaskStatus}
              onNewTaskInColumn={(colStatus) => handleNewTask(colStatus)}
            />
          </div>
        )
      ) : (
        <TaskTable
          tasks={filteredTasks}
          loading={loading}
          showProject={isGlobal}
          canEdit={canEdit}
          hasActiveFilters={hasActiveFilters}
          onClearFilters={handleClearFilters}
          onNewTask={() => handleNewTask('Todo')}
          onSelectTask={(task) => setSelectedTaskId(task._id || task.id)}
          onEdit={handleEditTask}
          onDelete={handleRequestDelete}
          onUpdateProgress={handleUpdateProgress}
        />
      )}

      {/* Task Slide-Over Details Drawer */}
      <TaskDetailsModal
        isOpen={Boolean(selectedTaskForDetails)}
        task={selectedTaskForDetails}
        canEdit={canEdit}
        onClose={() => {
          setSelectedTaskId(null);
          if (deepLinkTaskId) {
            onClearDeepLinkTask?.();
          }
        }}
        onEdit={handleEditTask}
        onDelete={handleRequestDelete}
        onMoveStatus={handleMoveTaskStatus}
      />

      {/* Create / Edit Task Modal */}
      <CreateTaskModal
        isOpen={isCreateOpen}
        onClose={() => {
          setIsCreateOpen(false);
          setTaskToEdit(null);
        }}
        taskToEdit={taskToEdit}
        defaultProjectId={activeProjectId}
        defaultStatus={createDefaultStatus}
        onTaskSaved={fetchTasks}
      />

      {/* Delete Confirmation Modal */}
      <DeleteTaskModal
        isOpen={Boolean(taskToDelete)}
        task={taskToDelete}
        loading={deleting}
        onClose={() => {
          if (!deleting) setTaskToDelete(null);
        }}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
