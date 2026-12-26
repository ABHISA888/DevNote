/**
 * Shared constants and pure helpers for Phase 6A Task Management.
 * Preserves persisted MongoDB enums (`Todo`, `In Progress`, `Review`, `Completed`
 * and `Low`, `Medium`, `High`, `Critical`) while mapping Kanban UI display labels.
 */

export const TASK_COLUMNS = [
  {
    status: 'Todo',
    label: 'To Do',
    shortLabel: 'To Do',
    accentDot: 'bg-[var(--dn-text-muted)]',
    defaultProgress: 0,
  },
  {
    status: 'In Progress',
    label: 'In Progress',
    shortLabel: 'In Progress',
    accentDot: 'bg-[var(--dn-brand-primary)]',
    defaultProgress: 50,
  },
  {
    status: 'Review',
    label: 'In Review',
    shortLabel: 'In Review',
    accentDot: 'bg-[var(--dn-status-warning)]',
    defaultProgress: 80,
  },
  {
    status: 'Completed',
    label: 'Done',
    shortLabel: 'Done',
    accentDot: 'bg-[var(--dn-status-success)]',
    defaultProgress: 100,
  },
];

export const TASK_STATUSES = TASK_COLUMNS.map((c) => c.status);

export const TASK_PRIORITIES = ['Low', 'Medium', 'High', 'Critical'];

export const PRIORITY_WEIGHT = {
  Critical: 4,
  High: 3,
  Medium: 2,
  Low: 1,
};

export function normalizeTaskStatus(raw) {
  const val = String(raw || 'Todo').trim().toLowerCase();
  if (val === 'in progress' || val === 'in_progress') return 'In Progress';
  if (val === 'review' || val === 'in review' || val === 'in_review') return 'Review';
  if (val === 'completed' || val === 'done') return 'Completed';
  return 'Todo';
}

export function getStatusColumn(status) {
  const canonical = normalizeTaskStatus(status);
  return TASK_COLUMNS.find((c) => c.status === canonical) || TASK_COLUMNS[0];
}

export function getStatusDisplayLabel(status) {
  return getStatusColumn(status).label;
}

export function getNextProgressForStatus(nextStatus, currentProgress = 0) {
  const canonical = normalizeTaskStatus(nextStatus);
  if (canonical === 'Completed') return 100;
  if (canonical === 'Todo' && currentProgress === 100) return 0;
  if (canonical === 'In Progress' && (currentProgress === 0 || currentProgress === 100)) return 50;
  if (canonical === 'Review' && (currentProgress < 50 || currentProgress === 100)) return 80;
  return typeof currentProgress === 'number' ? currentProgress : 0;
}

export function isTaskOverdue(task) {
  if (!task?.dueDate) return false;
  if (normalizeTaskStatus(task.status) === 'Completed') return false;
  const due = new Date(task.dueDate);
  if (Number.isNaN(due.getTime())) return false;
  const dueDay = new Date(due.getFullYear(), due.getMonth(), due.getDate());
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return dueDay < today;
}

export function formatTaskDueDate(dueDate) {
  if (!dueDate) return 'No due date';
  const parsed = new Date(dueDate);
  if (Number.isNaN(parsed.getTime())) return 'No due date';
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatTaskTimestamp(dateVal) {
  if (!dateVal) return 'N/A';
  const parsed = new Date(dateVal);
  if (Number.isNaN(parsed.getTime())) return 'N/A';
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function extractTaskAssignees(task) {
  if (!task) return [];
  const list = [];
  const seen = new Set();

  const pushUser = (u) => {
    if (!u || typeof u !== 'object') return;
    const username = (u.githubUsername || u.username || u.login || u.name || '').trim();
    if (!username || seen.has(username.toLowerCase())) return;
    seen.add(username.toLowerCase());
    const avatar = (
      u.githubAvatar ||
      u.avatar ||
      u.avatar_url ||
      `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(username)}`
    ).trim();
    const profile = (
      u.githubProfile ||
      u.profile ||
      u.html_url ||
      `https://github.com/${encodeURIComponent(username)}`
    ).trim();
    list.push({
      githubUsername: username,
      githubAvatar: avatar,
      githubProfile: profile,
      username,
      avatar,
      profile,
    });
  };

  if (Array.isArray(task.assignees) && task.assignees.length > 0) {
    task.assignees.forEach(pushUser);
  }
  if (list.length === 0 && (task.githubUsername || task.githubAvatar)) {
    pushUser({
      githubUsername: task.githubUsername,
      githubAvatar: task.githubAvatar,
      githubProfile: task.githubProfile,
    });
  }
  if (list.length === 0 && task.assignedTo) {
    pushUser(task.assignedTo);
  }

  return list;
}
