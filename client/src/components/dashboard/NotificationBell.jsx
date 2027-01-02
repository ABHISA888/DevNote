import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import {
  AlertCircle,
  ArrowRight,
  Bell,
  CheckCheck,
  Inbox,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useNotifications } from '../../context/useNotifications';
import NotificationItem from '../notifications/NotificationItem';
import {
  formatUnreadBadgeCount,
  isNotificationUnread,
  resolveNotificationNavigation,
} from '../notifications/notificationUtils';
import { dropdownVariants } from '../motion';

export default function NotificationBell({ onNavigate }) {
  const navigate = useNavigate();
  const {
    unreadCount,
    recentNotifications,
    recentLoading,
    recentError,
    countError,
    isMarkingAll,
    markingIds,
    fetchRecentNotifications,
    refreshUnreadCount,
    markAsRead,
    markAllAsRead,
  } = useNotifications();

  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef(null);
  const containerRef = useRef(null);

  const badgeText = formatUnreadBadgeCount(unreadCount);
  const bellLabel =
    unreadCount > 0 ? `Notifications (${unreadCount} unread)` : 'Notifications';

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };

    const handleMouseDown = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleMouseDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleMouseDown);
    };
  }, [isOpen]);

  const handleToggle = () => {
    const nextOpen = !isOpen;
    setIsOpen(nextOpen);
    if (nextOpen) {
      fetchRecentNotifications().catch(() => {});
    }
  };

  const handleRetry = () => {
    fetchRecentNotifications().catch(() => {});
    void refreshUnreadCount({ force: true });
  };

  const handleMarkOneRead = async (notification) => {
    if (!notification?._id || !isNotificationUnread(notification)) return;
    try {
      await markAsRead(notification._id);
    } catch (err) {
      toast.error(
        err?.response?.data?.message || 'Failed to mark notification as read.'
      );
    }
  };

  const handleMarkAllRead = async () => {
    if (unreadCount <= 0 || isMarkingAll) return;
    try {
      await markAllAsRead();
    } catch (err) {
      toast.error(
        err?.response?.data?.message || 'Failed to mark all notifications as read.'
      );
    }
  };

  const handleOpenNotification = (notification) => {
    const destination = resolveNotificationNavigation(notification);
    setIsOpen(false);

    const openDestination = async () => {
      if (isNotificationUnread(notification)) {
        try {
          await markAsRead(notification._id);
        } catch (err) {
          toast.error(
            err?.response?.data?.message || 'Could not update read status.'
          );
        }
      }
      navigate(destination);
    };

    if (onNavigate) {
      onNavigate(openDestination, notification.title || 'Notification destination');
    } else {
      void openDestination();
    }
  };

  const handleViewAll = () => {
    setIsOpen(false);
    onNavigate?.('/notifications', 'Notifications');
  };

  return (
    <MotionConfig reducedMotion="user">
      <div ref={containerRef} className="relative">
        <button
          ref={triggerRef}
          type="button"
          onClick={handleToggle}
          aria-label={bellLabel}
          title={bellLabel}
          aria-expanded={isOpen}
          aria-haspopup="dialog"
          aria-controls="dn-notification-dropdown"
          className={`relative inline-flex h-8 w-8 items-center justify-center rounded-[var(--dn-radius-md)] border transition-colors duration-[var(--dn-motion-fast)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)] ${
            isOpen
              ? 'border-[var(--dn-border-default)] bg-[var(--dn-bg-subtle)] text-[var(--dn-text-primary)]'
              : 'border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] text-[var(--dn-text-secondary)] hover:border-[var(--dn-border-default)] hover:text-[var(--dn-text-primary)]'
          }`}
        >
          <Bell size={14} aria-hidden="true" />
          {badgeText && (
            <span
              data-testid="notification-unread-badge"
              className="absolute -right-1.5 -top-1.5 inline-flex h-[17px] min-w-[17px] items-center justify-center rounded-full border border-[var(--dn-bg-surface)] bg-[var(--dn-brand-primary)] px-1 font-mono text-[10px] font-bold leading-none text-[var(--dn-brand-primary-fg)]"
            >
              {badgeText}
            </span>
          )}
          {!badgeText && countError && (
            <span
              aria-hidden="true"
              className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-[var(--dn-status-warning)]"
            />
          )}
        </button>

        <AnimatePresence>
          {isOpen && (
            <motion.div
              id="dn-notification-dropdown"
              role="dialog"
              aria-label="Recent notifications"
              variants={dropdownVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              className="fixed left-3 right-3 top-[60px] z-50 flex max-h-[min(78vh,520px)] flex-col overflow-hidden rounded-[var(--dn-radius-xl)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)] shadow-[var(--dn-shadow-md)] sm:absolute sm:left-auto sm:right-0 sm:top-auto sm:mt-2 sm:w-[390px] sm:origin-top-right"
            >
              {/* Popover Header */}
              <div className="flex items-center justify-between gap-2 border-b border-[var(--dn-border-subtle)] px-3.5 py-3">
                <div className="flex items-center gap-2">
                  <h2 className="text-xs font-semibold text-[var(--dn-text-primary)]">
                    Notifications
                  </h2>
                  {unreadCount > 0 && (
                    <span className="rounded-full bg-[var(--dn-brand-primary-subtle)] px-2 py-0.5 font-mono text-[10.5px] font-semibold text-[var(--dn-brand-primary-text)]">
                      {unreadCount} unread
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleRetry}
                    disabled={recentLoading}
                    aria-label="Refresh notifications"
                    title="Refresh"
                    className="inline-flex h-7 w-7 items-center justify-center rounded-[var(--dn-radius-sm)] text-[var(--dn-text-muted)] transition-colors hover:bg-[var(--dn-bg-elevated)] hover:text-[var(--dn-text-primary)] disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
                  >
                    <RefreshCw
                      size={12.5}
                      className={recentLoading ? 'animate-spin' : ''}
                      aria-hidden="true"
                    />
                  </button>

                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={handleMarkAllRead}
                      disabled={isMarkingAll}
                      className="inline-flex h-7 items-center gap-1 rounded-[var(--dn-radius-sm)] px-2 text-[11px] font-semibold text-[var(--dn-brand-primary-text)] transition-colors hover:bg-[var(--dn-brand-primary-subtle)] disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
                    >
                      {isMarkingAll ? (
                        <Loader2 size={12} className="animate-spin" aria-hidden="true" />
                      ) : (
                        <CheckCheck size={12} aria-hidden="true" />
                      )}
                      <span>Mark all read</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Popover Body */}
              <div className="flex-1 overflow-y-auto p-2.5">
                {recentLoading && recentNotifications.length === 0 ? (
                  <div className="space-y-2" aria-label="Loading recent notifications" role="status">
                    {[1, 2, 3].map((slot) => (
                      <div
                        key={slot}
                        className="flex items-start gap-2.5 rounded-[var(--dn-radius-lg)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)]/60 p-2.5 animate-pulse"
                      >
                        <div className="h-8 w-8 shrink-0 rounded-[var(--dn-radius-md)] bg-[var(--dn-bg-muted)]" />
                        <div className="flex-1 space-y-2">
                          <div className="h-3 w-2/3 rounded bg-[var(--dn-bg-muted)]" />
                          <div className="h-2.5 w-full rounded bg-[var(--dn-bg-muted)]" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : recentError && recentNotifications.length === 0 ? (
                  <div
                    role="alert"
                    className="flex flex-col items-center justify-center rounded-[var(--dn-radius-lg)] border border-[var(--dn-status-danger-border)] bg-[var(--dn-status-danger-bg)] px-4 py-6 text-center"
                  >
                    <AlertCircle
                      size={18}
                      className="text-[var(--dn-status-danger)]"
                      aria-hidden="true"
                    />
                    <p className="mt-2 text-xs font-medium text-[var(--dn-text-primary)]">
                      {recentError}
                    </p>
                    <button
                      type="button"
                      onClick={handleRetry}
                      className="mt-3 rounded-[var(--dn-radius-md)] bg-[var(--dn-brand-primary-btn)] px-3 py-1.5 text-[11px] font-semibold text-[var(--dn-brand-primary-fg)] transition-colors hover:bg-[var(--dn-brand-primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
                    >
                      Retry
                    </button>
                  </div>
                ) : recentNotifications.length === 0 ? (
                  <div className="flex flex-col items-center justify-center px-4 py-8 text-center">
                    <div
                      aria-hidden="true"
                      className="flex h-10 w-10 items-center justify-center rounded-[var(--dn-radius-lg)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] text-[var(--dn-text-muted)]"
                    >
                      <Inbox size={18} />
                    </div>
                    <p className="mt-3 text-xs font-semibold text-[var(--dn-text-primary)]">
                      You&apos;re all caught up
                    </p>
                    <p className="mt-1 text-[11.5px] text-[var(--dn-text-muted)]">
                      Task assignments and project updates will appear here.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    {recentError && (
                      <div
                        role="alert"
                        className="mb-1.5 flex items-center justify-between gap-2 rounded-[var(--dn-radius-md)] border border-[var(--dn-status-danger-border)] bg-[var(--dn-status-danger-bg)] px-2.5 py-1.5 text-[11px] text-[var(--dn-status-danger)]"
                      >
                        <span className="truncate">{recentError}</span>
                        <button
                          type="button"
                          onClick={handleRetry}
                          className="shrink-0 font-semibold underline"
                        >
                          Retry
                        </button>
                      </div>
                    )}
                    {recentNotifications.map((item) => (
                      <NotificationItem
                        key={item._id}
                        notification={item}
                        variant="compact"
                        isMarkingRead={markingIds.has(String(item._id))}
                        onOpen={handleOpenNotification}
                        onMarkRead={handleMarkOneRead}
                      />
                    ))}
                  </div>
                )}
              </div>

              {/* Popover Footer */}
              <div className="border-t border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)]/60 p-2">
                <button
                  type="button"
                  onClick={handleViewAll}
                  className="flex w-full items-center justify-center gap-1.5 rounded-[var(--dn-radius-md)] py-2 text-xs font-semibold text-[var(--dn-text-primary)] transition-colors hover:bg-[var(--dn-bg-surface)] hover:text-[var(--dn-brand-primary-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
                >
                  <span>View all notifications</span>
                  <ArrowRight size={13} aria-hidden="true" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
