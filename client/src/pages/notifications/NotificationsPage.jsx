import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { BellOff, CheckCheck, Inbox, Loader2, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';
import { notificationService } from '../../services/api/notificationService';
import { useNotifications } from '../../context/useNotifications';
import NotificationItem from '../../components/notifications/NotificationItem';
import ErrorState from '../../components/common/ErrorState';
import {
  isNotificationUnread,
  mergeUniqueNotifications,
  resolveNotificationNavigation,
} from '../../components/notifications/notificationUtils';

const PAGE_SIZE = 20;

const FILTER_OPTIONS = [
  { id: 'all', label: 'All' },
  { id: 'unread', label: 'Unread' },
];

export default function NotificationsPage() {
  const navigate = useNavigate();
  const {
    unreadCount,
    isMarkingAll,
    markingIds,
    syncVersion,
    markAsRead,
    markAllAsRead,
    syncFromExternalUnreadCount,
  } = useNotifications();

  const [activeFilter, setActiveFilter] = useState('all');
  const [notifications, setNotifications] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: PAGE_SIZE,
    total: 0,
    totalPages: 0,
    hasMore: false,
  });
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(null);
  const [loadMoreError, setLoadMoreError] = useState(null);

  const requestCounterRef = useRef(0);
  const lastSyncVersionRef = useRef(syncVersion);

  const fetchNotificationsPage = useCallback(
    async ({ filter = activeFilter, page = 1, append = false, silent = false } = {}) => {
      const requestId = ++requestCounterRef.current;

      if (append) {
        setLoadingMore(true);
        setLoadMoreError(null);
      } else if (!silent) {
        setLoading(true);
        setError(null);
      }

      try {
        const res = await notificationService.getNotifications({
          filter,
          page,
          limit: PAGE_SIZE,
        });

        if (requestCounterRef.current !== requestId) return;

        const items = Array.isArray(res?.data) ? res.data : [];
        const nextPagination = res?.pagination || {
          page,
          limit: PAGE_SIZE,
          total: items.length,
          totalPages: items.length > 0 ? 1 : 0,
          hasMore: false,
        };

        setNotifications((prev) =>
          append ? mergeUniqueNotifications(prev, items) : mergeUniqueNotifications([], items)
        );
        setPagination(nextPagination);
        setError(null);
        setLoadMoreError(null);

        if (typeof res?.unreadCount === 'number') {
          syncFromExternalUnreadCount(res.unreadCount);
        }
      } catch (err) {
        if (requestCounterRef.current !== requestId) return;

        const status = err?.response?.status;
        const message =
          status === 401
            ? 'Your session has expired. Please sign in again to view notifications.'
            : err?.response?.data?.message || 'Could not load notifications from the server.';

        if (append) {
          setLoadMoreError(message);
        } else {
          setError(message);
        }
      } finally {
        if (requestCounterRef.current === requestId) {
          setLoading(false);
          setLoadingMore(false);
        }
      }
    },
    [activeFilter, syncFromExternalUnreadCount]
  );

  // Fetch initial / filtered list whenever activeFilter changes
  useEffect(() => {
    void fetchNotificationsPage({ filter: activeFilter, page: 1, append: false });
  }, [activeFilter, fetchNotificationsPage]);

  // Synchronize list if mark-as-read or mark-all occurred from TopNavbar dropdown
  useEffect(() => {
    if (lastSyncVersionRef.current === syncVersion) return;
    lastSyncVersionRef.current = syncVersion;
    void fetchNotificationsPage({
      filter: activeFilter,
      page: 1,
      append: false,
      silent: true,
    });
  }, [syncVersion, activeFilter, fetchNotificationsPage]);

  const handleFilterChange = (nextFilter) => {
    if (nextFilter === activeFilter) return;
    setActiveFilter(nextFilter);
  };

  const handleRefresh = () => {
    void fetchNotificationsPage({ filter: activeFilter, page: 1, append: false });
  };

  const handleLoadMore = () => {
    if (loadingMore || !pagination.hasMore) return;
    void fetchNotificationsPage({
      filter: activeFilter,
      page: (pagination.page || 1) + 1,
      append: true,
    });
  };

  const handleMarkOneRead = async (notification) => {
    if (!notification?._id || !isNotificationUnread(notification)) return;

    const idStr = String(notification._id);
    try {
      const updated = await markAsRead(idStr);
      const readAtValue = updated?.readAt || new Date().toISOString();

      setNotifications((prev) => {
        if (activeFilter === 'unread') {
          return prev.filter((item) => String(item._id) !== idStr);
        }
        return prev.map((item) =>
          String(item._id) === idStr
            ? { ...(updated || item), readAt: readAtValue, isRead: true }
            : item
        );
      });

      if (activeFilter === 'unread') {
        setPagination((prev) => ({
          ...prev,
          total: Math.max(0, (prev.total || 0) - 1),
        }));
      }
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
      const nowIso = new Date().toISOString();

      if (activeFilter === 'unread') {
        setNotifications([]);
        setPagination((prev) => ({
          ...prev,
          page: 1,
          total: 0,
          totalPages: 0,
          hasMore: false,
        }));
      } else {
        setNotifications((prev) =>
          prev.map((item) =>
            item.readAt ? item : { ...item, readAt: nowIso, isRead: true }
          )
        );
      }
      toast.success('All notifications marked as read.');
    } catch (err) {
      toast.error(
        err?.response?.data?.message || 'Failed to mark all notifications as read.'
      );
    }
  };

  const handleOpenNotification = async (notification) => {
    const destination = resolveNotificationNavigation(notification);

    if (isNotificationUnread(notification)) {
      try {
        await markAsRead(notification._id);
      } catch (err) {
        toast.error(
          err?.response?.data?.message || 'Could not update notification read state.'
        );
      }
    }

    navigate(destination);
  };

  const totalDisplayed = notifications.length;
  const totalAvailable = pagination.total || totalDisplayed;

  return (
    <MotionConfig reducedMotion="user">
      <div className="mx-auto w-full max-w-4xl px-4 py-6 sm:px-6 sm:py-8">
        {/* Page Header */}
        <header className="flex flex-col gap-4 border-b border-[var(--dn-border-subtle)] pb-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl font-bold tracking-tight text-[var(--dn-text-primary)]">
                Notifications
              </h1>
              {unreadCount > 0 ? (
                <span className="inline-flex items-center rounded-full border border-[var(--dn-brand-primary)]/25 bg-[var(--dn-brand-primary-subtle)] px-2.5 py-0.5 font-mono text-xs font-semibold text-[var(--dn-brand-primary-text)]">
                  {unreadCount} unread
                </span>
              ) : (
                !loading && (
                  <span className="inline-flex items-center rounded-full border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] px-2.5 py-0.5 text-xs font-medium text-[var(--dn-text-muted)]">
                    All caught up
                  </span>
                )
              )}
            </div>
            <p className="text-xs leading-relaxed text-[var(--dn-text-secondary)] sm:text-sm">
              Track task assignments, workflow status updates, and project team activity across your workspaces.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleRefresh}
              disabled={loading}
              aria-label="Refresh notifications"
              className="inline-flex h-9 items-center gap-1.5 rounded-[var(--dn-radius-md)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)] px-3 text-xs font-medium text-[var(--dn-text-secondary)] transition-colors hover:bg-[var(--dn-bg-elevated)] hover:text-[var(--dn-text-primary)] disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
            >
              <RefreshCw
                size={13}
                className={loading ? 'animate-spin' : ''}
                aria-hidden="true"
              />
              <span>Refresh</span>
            </button>

            <button
              type="button"
              onClick={handleMarkAllRead}
              disabled={unreadCount <= 0 || isMarkingAll || loading}
              className="inline-flex h-9 items-center gap-1.5 rounded-[var(--dn-radius-md)] bg-[var(--dn-brand-primary-btn)] px-3.5 text-xs font-semibold text-[var(--dn-brand-primary-fg)] transition-colors hover:bg-[var(--dn-brand-primary-hover)] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
            >
              {isMarkingAll ? (
                <Loader2 size={13} className="animate-spin" aria-hidden="true" />
              ) : (
                <CheckCheck size={14} aria-hidden="true" />
              )}
              <span>Mark all as read</span>
            </button>
          </div>
        </header>

        {/* Custom Filter Controls */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="Filter notifications"
            className="inline-flex rounded-[var(--dn-radius-lg)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] p-1"
          >
            {FILTER_OPTIONS.map((option) => {
              const isSelected = activeFilter === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => handleFilterChange(option.id)}
                  className={`inline-flex items-center gap-1.5 rounded-[var(--dn-radius-md)] px-3.5 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)] ${
                    isSelected
                      ? 'bg-[var(--dn-bg-surface)] text-[var(--dn-text-primary)] shadow-[var(--dn-shadow-xs)]'
                      : 'text-[var(--dn-text-secondary)] hover:text-[var(--dn-text-primary)]'
                  }`}
                >
                  <span>{option.label}</span>
                  {option.id === 'unread' && unreadCount > 0 && (
                    <span className="rounded-full bg-[var(--dn-brand-primary-subtle)] px-1.5 py-0.2 font-mono text-[10px] font-bold text-[var(--dn-brand-primary-text)]">
                      {unreadCount > 99 ? '99+' : unreadCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {!loading && !error && totalDisplayed > 0 && (
            <p className="font-mono text-[11px] text-[var(--dn-text-muted)]">
              Showing {totalDisplayed} of {totalAvailable}
            </p>
          )}
        </div>

        {/* Feed Content */}
        <section aria-label="Notification list" className="mt-5">
          {loading ? (
            <div className="space-y-3" aria-label="Loading notifications" role="status">
              {[1, 2, 3, 4].map((slot) => (
                <div
                  key={slot}
                  className="flex items-start gap-3.5 rounded-[var(--dn-radius-lg)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] p-4 animate-pulse"
                >
                  <div className="h-9 w-9 shrink-0 rounded-[var(--dn-radius-md)] bg-[var(--dn-bg-muted)]" />
                  <div className="flex-1 space-y-2.5">
                    <div className="flex items-center justify-between gap-4">
                      <div className="h-3.5 w-48 rounded bg-[var(--dn-bg-muted)]" />
                      <div className="h-3 w-16 rounded bg-[var(--dn-bg-muted)]" />
                    </div>
                    <div className="h-3 w-full max-w-lg rounded bg-[var(--dn-bg-muted)]" />
                    <div className="h-2.5 w-32 rounded bg-[var(--dn-bg-muted)]" />
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            <ErrorState
              title="Unable to Load Notifications"
              message={error}
              onRetry={handleRefresh}
            />
          ) : notifications.length === 0 ? (
            <div className="flex min-h-[280px] flex-col items-center justify-center rounded-[var(--dn-radius-xl)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] px-6 py-12 text-center shadow-[var(--dn-shadow-xs)]">
              <div
                aria-hidden="true"
                className="flex h-12 w-12 items-center justify-center rounded-[var(--dn-radius-lg)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] text-[var(--dn-text-muted)]"
              >
                {activeFilter === 'unread' ? <BellOff size={20} /> : <Inbox size={20} />}
              </div>
              <h2 className="mt-4 text-sm font-semibold text-[var(--dn-text-primary)]">
                {activeFilter === 'unread'
                  ? 'No unread notifications'
                  : 'No notifications yet'}
              </h2>
              <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-[var(--dn-text-secondary)]">
                {activeFilter === 'unread'
                  ? 'Everything in your inbox has been reviewed.'
                  : 'When teammates assign tasks, update task statuses, or collaborate on projects, activity will appear here.'}
              </p>
              {activeFilter === 'unread' && (
                <button
                  type="button"
                  onClick={() => handleFilterChange('all')}
                  className="mt-5 rounded-[var(--dn-radius-md)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-elevated)] px-3.5 py-2 text-xs font-semibold text-[var(--dn-text-primary)] transition-colors hover:bg-[var(--dn-bg-subtle)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
                >
                  View all notifications
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {notifications.map((item) => (
                <NotificationItem
                  key={item._id}
                  notification={item}
                  variant="full"
                  isMarkingRead={markingIds.has(String(item._id))}
                  onOpen={handleOpenNotification}
                  onMarkRead={handleMarkOneRead}
                />
              ))}

              {loadMoreError && (
                <div
                  role="alert"
                  className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--dn-radius-lg)] border border-[var(--dn-status-danger-border)] bg-[var(--dn-status-danger-bg)] px-4 py-3 text-xs text-[var(--dn-status-danger)]"
                >
                  <span>{loadMoreError}</span>
                  <button
                    type="button"
                    onClick={handleLoadMore}
                    className="font-semibold underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
                  >
                    Try again
                  </button>
                </div>
              )}

              {pagination.hasMore && (
                <div className="flex justify-center pt-2">
                  <button
                    type="button"
                    onClick={handleLoadMore}
                    disabled={loadingMore}
                    className="inline-flex h-9 items-center gap-2 rounded-[var(--dn-radius-md)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)] px-4 text-xs font-semibold text-[var(--dn-text-primary)] transition-colors hover:bg-[var(--dn-bg-elevated)] disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
                  >
                    {loadingMore && (
                      <Loader2 size={13} className="animate-spin" aria-hidden="true" />
                    )}
                    <span>{loadingMore ? 'Loading more...' : 'Load more'}</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </MotionConfig>
  );
}
