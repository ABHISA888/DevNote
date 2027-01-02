import { Check, Loader2, ArrowUpRight, Clock } from 'lucide-react';
import {
  formatNotificationAbsoluteTime,
  formatNotificationRelativeTime,
  getNotificationActorName,
  getNotificationEventMeta,
  getNotificationProjectName,
  isNotificationUnread,
} from './notificationUtils';

export default function NotificationItem({
  notification,
  variant = 'full', // 'compact' (dropdown) | 'full' (page)
  isMarkingRead = false,
  onOpen,
  onMarkRead,
}) {
  if (!notification) return null;

  const meta = getNotificationEventMeta(notification.type);
  const IconComponent = meta.icon;
  const unread = isNotificationUnread(notification);
  const actorName = getNotificationActorName(notification);
  const projectName = getNotificationProjectName(notification);
  const relativeTime = formatNotificationRelativeTime(notification.createdAt);
  const absoluteTime = formatNotificationAbsoluteTime(notification.createdAt);
  const isCompact = variant === 'compact';

  const handleCardActivate = () => {
    onOpen?.(notification);
  };

  const handleMarkReadClick = (e) => {
    e.stopPropagation();
    if (!unread || isMarkingRead) return;
    onMarkRead?.(notification);
  };

  return (
    <article
      className={`group relative rounded-[var(--dn-radius-lg)] border transition-colors duration-[var(--dn-motion-fast)] ${
        unread
          ? 'border-[var(--dn-brand-primary)]/25 bg-[var(--dn-brand-primary-subtle)]/45 hover:border-[var(--dn-brand-primary)]/40 hover:bg-[var(--dn-brand-primary-subtle)]/65'
          : 'border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] hover:border-[var(--dn-border-default)] hover:bg-[var(--dn-bg-elevated)]'
      } ${isCompact ? 'p-2.5' : 'p-4'}`}
    >
      <div className={`flex items-start ${isCompact ? 'gap-2.5' : 'gap-3.5'}`}>
        {/* Event Type Icon Container */}
        <div
          aria-hidden="true"
          className={`flex shrink-0 items-center justify-center rounded-[var(--dn-radius-md)] border ${meta.iconBgClass} ${meta.iconTextClass} ${
            isCompact ? 'mt-0.5 h-8 w-8' : 'mt-0.5 h-9 w-9'
          }`}
        >
          <IconComponent size={isCompact ? 15 : 16} strokeWidth={1.9} />
        </div>

        {/* Main Content */}
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <button
              type="button"
              onClick={handleCardActivate}
              className="min-w-0 flex-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)] focus-visible:rounded-[var(--dn-radius-sm)]"
            >
              <div className="flex items-center gap-2">
                {unread && (
                  <span
                    aria-label="Unread"
                    className="h-2 w-2 shrink-0 rounded-full bg-[var(--dn-brand-primary)]"
                  />
                )}
                <h3
                  className={`truncate text-[var(--dn-text-primary)] ${
                    unread ? 'font-semibold' : 'font-medium'
                  } ${isCompact ? 'text-xs' : 'text-sm'}`}
                >
                  {notification.title || meta.label}
                </h3>
              </div>

              <p
                className={`mt-1 break-words leading-relaxed text-[var(--dn-text-secondary)] ${
                  isCompact ? 'line-clamp-2 text-[11.5px]' : 'text-[13px]'
                }`}
              >
                {notification.message}
              </p>
            </button>

            <time
              dateTime={notification.createdAt || undefined}
              title={absoluteTime || undefined}
              className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap pt-0.5 font-mono text-[10.5px] text-[var(--dn-text-muted)]"
            >
              {!isCompact && <Clock size={11} aria-hidden="true" />}
              {relativeTime}
            </time>
          </div>

          {/* Metadata & Actions Row */}
          <div
            className={`flex flex-wrap items-center justify-between gap-2 ${
              isCompact ? 'mt-2' : 'mt-3 pt-2 border-t border-[var(--dn-border-subtle)]/70'
            }`}
          >
            <div className="flex min-w-0 flex-wrap items-center gap-1.5 text-[11px] text-[var(--dn-text-muted)]">
              <span className="truncate font-medium text-[var(--dn-text-secondary)]">
                {actorName || 'Workspace activity'}
              </span>
              {projectName && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="max-w-[160px] truncate rounded-[var(--dn-radius-sm)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] px-1.5 py-0.5 text-[10.5px] font-medium text-[var(--dn-text-secondary)]">
                    {projectName}
                  </span>
                </>
              )}
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              {unread && onMarkRead && (
                <button
                  type="button"
                  onClick={handleMarkReadClick}
                  disabled={isMarkingRead}
                  aria-label={`Mark "${notification.title || 'notification'}" as read`}
                  className="inline-flex items-center gap-1 rounded-[var(--dn-radius-sm)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] px-2 py-1 text-[11px] font-medium text-[var(--dn-text-secondary)] transition-colors hover:border-[var(--dn-border-default)] hover:text-[var(--dn-text-primary)] disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
                >
                  {isMarkingRead ? (
                    <Loader2 size={11} className="animate-spin" aria-hidden="true" />
                  ) : (
                    <Check size={11} aria-hidden="true" />
                  )}
                  <span>Mark read</span>
                </button>
              )}

              {!isCompact && (
                <button
                  type="button"
                  onClick={handleCardActivate}
                  className="inline-flex items-center gap-1 rounded-[var(--dn-radius-sm)] border border-transparent px-2 py-1 text-[11px] font-semibold text-[var(--dn-brand-primary-text)] transition-colors hover:bg-[var(--dn-brand-primary-subtle)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
                >
                  <span>{meta.actionLabel}</span>
                  <ArrowUpRight size={12} aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
