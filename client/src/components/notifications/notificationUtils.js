import {
  ArrowRightLeft,
  Bell,
  ShieldCheck,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react';

const INTERNAL_PATH_REGEX = /^\/(?!\/)[^\s]*$/;

export const NOTIFICATION_EVENT_META = {
  task_assigned: {
    icon: UserCheck,
    label: 'Task assigned',
    iconBgClass: 'bg-[var(--dn-brand-primary-subtle)] border-[var(--dn-brand-primary)]/20',
    iconTextClass: 'text-[var(--dn-brand-primary-text)]',
    actionLabel: 'Open task',
  },
  task_status_changed: {
    icon: ArrowRightLeft,
    label: 'Status changed',
    iconBgClass: 'bg-[var(--dn-status-info-bg)] border-[var(--dn-status-info-border)]',
    iconTextClass: 'text-[var(--dn-status-info)]',
    actionLabel: 'View task',
  },
  team_member_added: {
    icon: UserPlus,
    label: 'Team update',
    iconBgClass: 'bg-[var(--dn-status-success-bg)] border-[var(--dn-status-success-border)]',
    iconTextClass: 'text-[var(--dn-status-success)]',
    actionLabel: 'Open project',
  },
  team_role_changed: {
    icon: ShieldCheck,
    label: 'Role updated',
    iconBgClass: 'bg-[var(--dn-status-warning-bg)] border-[var(--dn-status-warning-border)]',
    iconTextClass: 'text-[var(--dn-status-warning)]',
    actionLabel: 'Open project',
  },
  team_invite_joined: {
    icon: Users,
    label: 'Member joined',
    iconBgClass: 'bg-[var(--dn-accent-subtle)] border-[var(--dn-accent-highlight)]/25',
    iconTextClass: 'text-[var(--dn-brand-primary-text)]',
    actionLabel: 'Open project',
  },
};

export const getNotificationEventMeta = (type) => {
  return (
    NOTIFICATION_EVENT_META[type] || {
      icon: Bell,
      label: 'Notification',
      iconBgClass: 'bg-[var(--dn-bg-elevated)] border-[var(--dn-border-default)]',
      iconTextClass: 'text-[var(--dn-text-secondary)]',
      actionLabel: 'Open',
    }
  );
};

/**
 * Validates that a notification actionUrl is a strict internal application path
 * beginning with a single `/` and free of protocol/external host patterns.
 */
export const isSafeInternalActionUrl = (url) => {
  if (typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed || trimmed.length > 300) return false;
  return INTERNAL_PATH_REGEX.test(trimmed);
};

/**
 * Resolves a safe React Router destination for a notification record.
 */
export const resolveNotificationNavigation = (notification) => {
  if (!notification || typeof notification !== 'object') {
    return '/notifications';
  }

  if (isSafeInternalActionUrl(notification.actionUrl)) {
    return notification.actionUrl.trim();
  }

  const projectId =
    notification.project?._id ||
    (typeof notification.project === 'string' ? notification.project : null);
  const entityId = notification.entityId ? String(notification.entityId) : null;

  if (notification.entityType === 'Task') {
    if (projectId && entityId) {
      return `/project/${encodeURIComponent(projectId)}?tab=tasks&taskId=${encodeURIComponent(entityId)}`;
    }
    if (projectId) {
      return `/project/${encodeURIComponent(projectId)}?tab=tasks`;
    }
    return '/tasks';
  }

  if (notification.entityType === 'Project') {
    const targetProjectId = projectId || entityId;
    if (targetProjectId) {
      return `/project/${encodeURIComponent(targetProjectId)}`;
    }
    return '/projects';
  }

  return '/notifications';
};

export const formatNotificationRelativeTime = (dateInput) => {
  if (!dateInput) return 'Recently';
  const parsed = new Date(dateInput);
  if (Number.isNaN(parsed.getTime())) return 'Recently';

  const diffSeconds = Math.floor((Date.now() - parsed.getTime()) / 1000);
  if (diffSeconds < 45) return 'Just now';

  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes}m ago`;

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d ago`;

  const sameYear = parsed.getFullYear() === new Date().getFullYear();
  return parsed.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    ...(sameYear ? {} : { year: 'numeric' }),
  });
};

export const formatNotificationAbsoluteTime = (dateInput) => {
  if (!dateInput) return '';
  const parsed = new Date(dateInput);
  if (Number.isNaN(parsed.getTime())) return '';
  return parsed.toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
};

export const formatUnreadBadgeCount = (count) => {
  const safeCount = Number.isFinite(count) && count > 0 ? Math.floor(count) : 0;
  if (safeCount <= 0) return null;
  if (safeCount > 99) return '99+';
  return String(safeCount);
};

export const getNotificationProjectName = (notification) => {
  return (
    notification?.project?.name ||
    notification?.metadata?.projectName ||
    null
  );
};

export const getNotificationActorName = (notification) => {
  return notification?.actor?.name || notification?.actor?.username || null;
};

export const isNotificationUnread = (notification) => {
  return Boolean(notification && !notification.readAt && notification.isRead !== true);
};

/**
 * Merges incoming notification pages without introducing duplicate IDs.
 */
export const mergeUniqueNotifications = (existing = [], incoming = []) => {
  const seen = new Set();
  const merged = [];

  for (const item of [...existing, ...incoming]) {
    if (!item || !item._id) continue;
    const id = String(item._id);
    if (seen.has(id)) continue;
    seen.add(id);
    merged.push(item);
  }

  return merged;
};
