import api from './axios';

const buildQueryParams = (filters = {}) => {
  const params = {};

  if (filters.filter === 'all' || filters.filter === 'unread') {
    params.filter = filters.filter;
  }

  if (Number.isInteger(filters.page) && filters.page >= 1) {
    params.page = filters.page;
  }

  if (Number.isInteger(filters.limit) && filters.limit >= 1) {
    params.limit = Math.min(filters.limit, 50);
  }

  return params;
};

export const notificationService = {
  /**
   * Fetch paginated notifications for the authenticated user.
   * Supports `{ filter: 'all' | 'unread', page, limit }`.
   */
  async getNotifications(filters = {}) {
    const response = await api.get('/notifications', {
      params: buildQueryParams(filters),
    });
    return response.data;
  },

  /**
   * Fetch the authenticated user's unread notification count.
   */
  async getUnreadNotificationCount() {
    const response = await api.get('/notifications/unread-count');
    return response.data;
  },

  /**
   * Mark a single notification as read.
   */
  async markNotificationAsRead(notificationId) {
    if (!notificationId || typeof notificationId !== 'string') {
      throw new TypeError('A valid notificationId string is required.');
    }
    const response = await api.patch(
      `/notifications/${encodeURIComponent(notificationId)}/read`
    );
    return response.data;
  },

  /**
   * Mark all unread notifications for the authenticated user as read.
   */
  async markAllNotificationsAsRead() {
    const response = await api.patch('/notifications/read-all');
    return response.data;
  },
};

export default notificationService;
