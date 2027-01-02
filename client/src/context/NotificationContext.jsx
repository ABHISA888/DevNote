import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useAuth } from './AuthContext';
import { notificationService } from '../services/api/notificationService';
import { NotificationContext } from './useNotifications';

const POLL_INTERVAL_MS = 60000;
const MIN_FOCUS_REFRESH_MS = 10000;
const DROPDOWN_PREVIEW_LIMIT = 5;

export function NotificationProvider({ children }) {
  const { user, loading: authLoading } = useAuth();
  const userId = user?._id || user?.id || null;

  const [unreadCount, setUnreadCount] = useState(0);
  const [recentNotifications, setRecentNotifications] = useState([]);
  const [recentLoading, setRecentLoading] = useState(false);
  const [recentError, setRecentError] = useState(null);
  const [countError, setCountError] = useState(false);
  const [isMarkingAll, setIsMarkingAll] = useState(false);
  const [markingIds, setMarkingIds] = useState(() => new Set());
  const [syncVersion, setSyncVersion] = useState(0);

  const isAuthenticated = Boolean(userId && !authLoading);
  const activeUserRef = useRef(userId);
  const unreadCountRef = useRef(0);
  const lastUnreadFetchRef = useRef(0);
  const inFlightUnreadPromiseRef = useRef(null);
  const inFlightRecentPromiseRef = useRef(null);

  useEffect(() => {
    activeUserRef.current = userId;
  }, [userId]);

  useEffect(() => {
    unreadCountRef.current = unreadCount;
  }, [unreadCount]);

  const resetNotificationState = useCallback(() => {
    inFlightUnreadPromiseRef.current = null;
    inFlightRecentPromiseRef.current = null;
    lastUnreadFetchRef.current = 0;
    setUnreadCount(0);
    setRecentNotifications([]);
    setRecentLoading(false);
    setRecentError(null);
    setCountError(false);
    setIsMarkingAll(false);
    setMarkingIds(new Set());
    setSyncVersion(0);
  }, []);

  const refreshUnreadCount = useCallback(
    async ({ force = false } = {}) => {
      if (!activeUserRef.current) return 0;

      const now = Date.now();
      if (!force && now - lastUnreadFetchRef.current < MIN_FOCUS_REFRESH_MS) {
        return unreadCountRef.current;
      }

      if (inFlightUnreadPromiseRef.current) {
        return inFlightUnreadPromiseRef.current;
      }

      const fetchOwnerId = activeUserRef.current;
      const promise = (async () => {
        try {
          const res = await notificationService.getUnreadNotificationCount();
          if (activeUserRef.current !== fetchOwnerId) return 0;
          const nextCount = Number(res?.data?.unreadCount ?? 0);
          const safeCount = Number.isFinite(nextCount) && nextCount >= 0 ? nextCount : 0;
          lastUnreadFetchRef.current = Date.now();
          setUnreadCount(safeCount);
          setCountError(false);
          return safeCount;
        } catch (err) {
          if (activeUserRef.current !== fetchOwnerId) return 0;
          if (err?.response?.status === 401) {
            resetNotificationState();
            return 0;
          }
          setCountError(true);
          return null;
        } finally {
          inFlightUnreadPromiseRef.current = null;
        }
      })();

      inFlightUnreadPromiseRef.current = promise;
      return promise;
    },
    [resetNotificationState]
  );

  const fetchRecentNotifications = useCallback(async () => {
    if (!activeUserRef.current) return [];
    if (inFlightRecentPromiseRef.current) {
      return inFlightRecentPromiseRef.current;
    }

    const fetchOwnerId = activeUserRef.current;
    setRecentLoading(true);
    setRecentError(null);

    const promise = (async () => {
      try {
        const res = await notificationService.getNotifications({
          filter: 'all',
          page: 1,
          limit: DROPDOWN_PREVIEW_LIMIT,
        });
        if (activeUserRef.current !== fetchOwnerId) return [];

        const list = Array.isArray(res?.data) ? res.data : [];
        setRecentNotifications(list);
        if (typeof res?.unreadCount === 'number' && res.unreadCount >= 0) {
          setUnreadCount(res.unreadCount);
          lastUnreadFetchRef.current = Date.now();
          setCountError(false);
        }
        return list;
      } catch (err) {
        if (activeUserRef.current !== fetchOwnerId) return [];
        const status = err?.response?.status;
        if (status === 401) {
          setRecentError('Please sign in again to view your notifications.');
        } else {
          setRecentError(
            err?.response?.data?.message || 'Unable to load notifications.'
          );
        }
        throw err;
      } finally {
        if (activeUserRef.current === fetchOwnerId) {
          setRecentLoading(false);
        }
        inFlightRecentPromiseRef.current = null;
      }
    })();

    inFlightRecentPromiseRef.current = promise;
    return promise;
  }, []);

  const syncFromExternalUnreadCount = useCallback((nextCount) => {
    if (typeof nextCount === 'number' && nextCount >= 0) {
      setUnreadCount(nextCount);
      lastUnreadFetchRef.current = Date.now();
      setCountError(false);
    }
  }, []);

  const markAsRead = useCallback(async (notificationId) => {
    if (!activeUserRef.current || !notificationId) return null;

    const idStr = String(notificationId);
    setMarkingIds((prev) => {
      const next = new Set(prev);
      next.add(idStr);
      return next;
    });

    try {
      const res = await notificationService.markNotificationAsRead(idStr);
      const updatedDoc = res?.data || null;
      const resolvedReadAt = updatedDoc?.readAt || new Date().toISOString();

      setRecentNotifications((prev) =>
        prev.map((item) =>
          String(item._id) === idStr
            ? { ...(updatedDoc || item), readAt: resolvedReadAt, isRead: true }
            : item
        )
      );

      if (typeof res?.unreadCount === 'number' && res.unreadCount >= 0) {
        setUnreadCount(res.unreadCount);
      } else {
        setUnreadCount((prev) => Math.max(0, prev - 1));
      }
      lastUnreadFetchRef.current = Date.now();
      setCountError(false);
      setSyncVersion((v) => v + 1);
      return updatedDoc;
    } finally {
      setMarkingIds((prev) => {
        if (!prev.has(idStr)) return prev;
        const next = new Set(prev);
        next.delete(idStr);
        return next;
      });
    }
  }, []);

  const markAllAsRead = useCallback(async () => {
    if (!activeUserRef.current) return null;
    setIsMarkingAll(true);
    try {
      const res = await notificationService.markAllNotificationsAsRead();
      const nowIso = new Date().toISOString();
      setRecentNotifications((prev) =>
        prev.map((item) =>
          item.readAt ? item : { ...item, readAt: nowIso, isRead: true }
        )
      );
      setUnreadCount(0);
      lastUnreadFetchRef.current = Date.now();
      setCountError(false);
      setSyncVersion((v) => v + 1);
      return res;
    } finally {
      setIsMarkingAll(false);
    }
  }, []);

  // Reset immediately on logout / unauthenticated state; otherwise fetch and poll cleanly.
  useEffect(() => {
    if (!isAuthenticated) {
      resetNotificationState();
      return undefined;
    }

    let isDisposed = false;
    let pollTimerId = null;

    const triggerInitialFetch = () => {
      if (!isDisposed) {
        void refreshUnreadCount({ force: true });
      }
    };

    triggerInitialFetch();

    const startPolling = () => {
      if (pollTimerId !== null) return;
      pollTimerId = window.setInterval(() => {
        if (document.visibilityState === 'visible') {
          void refreshUnreadCount({ force: true });
        }
      }, POLL_INTERVAL_MS);
    };

    const stopPolling = () => {
      if (pollTimerId !== null) {
        window.clearInterval(pollTimerId);
        pollTimerId = null;
      }
    };

    if (document.visibilityState === 'visible') {
      startPolling();
    }

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        void refreshUnreadCount();
        startPolling();
      } else {
        stopPolling();
      }
    };

    const handleWindowFocus = () => {
      if (document.visibilityState === 'visible') {
        void refreshUnreadCount();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', handleWindowFocus);

    return () => {
      isDisposed = true;
      stopPolling();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', handleWindowFocus);
    };
  }, [isAuthenticated, refreshUnreadCount, resetNotificationState]);

  const value = useMemo(
    () => ({
      unreadCount,
      recentNotifications,
      recentLoading,
      recentError,
      countError,
      isMarkingAll,
      markingIds,
      syncVersion,
      refreshUnreadCount,
      fetchRecentNotifications,
      syncFromExternalUnreadCount,
      markAsRead,
      markAllAsRead,
    }),
    [
      unreadCount,
      recentNotifications,
      recentLoading,
      recentError,
      countError,
      isMarkingAll,
      markingIds,
      syncVersion,
      refreshUnreadCount,
      fetchRecentNotifications,
      syncFromExternalUnreadCount,
      markAsRead,
      markAllAsRead,
    ]
  );

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
}
