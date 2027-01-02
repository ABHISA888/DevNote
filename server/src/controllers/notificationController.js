const mongoose = require('mongoose');
const Notification = require('../models/Notification');

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 50;
const VALID_FILTERS = new Set(['all', 'unread']);

const isValidObjectId = (value) =>
  typeof value === 'string' &&
  /^[0-9a-fA-F]{24}$/.test(value) &&
  mongoose.Types.ObjectId.isValid(value);

const parsePositiveInteger = (rawValue, defaultValue) => {
  if (rawValue === undefined || rawValue === null || rawValue === '') {
    return { valid: true, value: defaultValue };
  }
  const str = String(rawValue).trim();
  if (!/^\d+$/.test(str)) {
    return { valid: false, value: null };
  }
  const parsed = Number.parseInt(str, 10);
  if (!Number.isSafeInteger(parsed) || parsed < 1) {
    return { valid: false, value: null };
  }
  return { valid: true, value: parsed };
};

const formatNotificationResponse = (doc) => {
  if (!doc) return null;
  const actorObj =
    doc.actor && typeof doc.actor === 'object' && doc.actor._id
      ? {
          _id: doc.actor._id,
          name: doc.actor.name || doc.actor.username || 'Former user',
          username: doc.actor.username || '',
          avatar: doc.actor.avatar || '',
        }
      : null;

  const projectObj =
    doc.project && typeof doc.project === 'object' && doc.project._id
      ? {
          _id: doc.project._id,
          name: doc.project.name || doc.metadata?.projectName || 'Project',
          themeColor: doc.project.themeColor || '',
          category: doc.project.category || '',
        }
      : null;

  return {
    _id: doc._id,
    recipient: doc.recipient,
    actor: actorObj,
    type: doc.type,
    title: doc.title,
    message: doc.message,
    entityType: doc.entityType,
    entityId: doc.entityId,
    project: projectObj,
    actionUrl: doc.actionUrl || '',
    metadata: doc.metadata && typeof doc.metadata === 'object' ? doc.metadata : {},
    readAt: doc.readAt || null,
    isRead: Boolean(doc.readAt),
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
};

/**
 * @desc    Get authenticated user's notifications
 * @route   GET /api/notifications
 * @access  Private
 */
exports.getNotifications = async (req, res) => {
  try {
    if (!req.user || !req.user._id) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized to access notifications.',
      });
    }

    const rawFilter = req.query.filter !== undefined ? String(req.query.filter).trim().toLowerCase() : 'all';
    if (!VALID_FILTERS.has(rawFilter)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid filter parameter. Allowed values: all, unread.',
      });
    }

    const parsedPage = parsePositiveInteger(req.query.page, DEFAULT_PAGE);
    if (!parsedPage.valid) {
      return res.status(400).json({
        success: false,
        message: 'Invalid page parameter. Must be a positive integer.',
      });
    }

    const parsedLimit = parsePositiveInteger(req.query.limit, DEFAULT_LIMIT);
    if (!parsedLimit.valid) {
      return res.status(400).json({
        success: false,
        message: 'Invalid limit parameter. Must be a positive integer.',
      });
    }

    const page = parsedPage.value;
    const limit = Math.min(parsedLimit.value, MAX_LIMIT);
    const skip = (page - 1) * limit;

    const query = { recipient: req.user._id };
    if (rawFilter === 'unread') {
      query.readAt = null;
    }

    const [items, total, unreadCount] = await Promise.all([
      Notification.find(query)
        .sort({ createdAt: -1, _id: -1 })
        .skip(skip)
        .limit(limit)
        .populate('actor', 'name username avatar')
        .populate('project', 'name themeColor category')
        .lean(),
      Notification.countDocuments(query),
      Notification.countDocuments({ recipient: req.user._id, readAt: null }),
    ]);

    const totalPages = total === 0 ? 0 : Math.ceil(total / limit);

    return res.status(200).json({
      success: true,
      data: items.map(formatNotificationResponse),
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasMore: page * limit < total,
      },
      unreadCount,
    });
  } catch (error) {
    console.error('Error in getNotifications controller:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve notifications.',
    });
  }
};

/**
 * @desc    Get authenticated user's unread notification count
 * @route   GET /api/notifications/unread-count
 * @access  Private
 */
exports.getUnreadCount = async (req, res) => {
  try {
    if (!req.user || !req.user._id) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized to access unread count.',
      });
    }

    const unreadCount = await Notification.countDocuments({
      recipient: req.user._id,
      readAt: null,
    });

    return res.status(200).json({
      success: true,
      data: {
        unreadCount,
      },
    });
  } catch (error) {
    console.error('Error in getUnreadCount controller:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve unread notification count.',
    });
  }
};

/**
 * @desc    Mark a single notification as read (preserving existing readAt)
 * @route   PATCH /api/notifications/:notificationId/read
 * @access  Private
 */
exports.markNotificationAsRead = async (req, res) => {
  try {
    if (!req.user || !req.user._id) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized to update notifications.',
      });
    }

    const { notificationId } = req.params;
    if (!isValidObjectId(notificationId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid notification ID format.',
      });
    }

    // Set readAt only if currently unread so original readAt timestamp is preserved.
    let updated = await Notification.findOneAndUpdate(
      { _id: notificationId, recipient: req.user._id, readAt: null },
      { $set: { readAt: new Date() } },
      { returnDocument: 'after' }
    )
      .populate('actor', 'name username avatar')
      .populate('project', 'name themeColor category')
      .lean();

    if (!updated) {
      updated = await Notification.findOne({
        _id: notificationId,
        recipient: req.user._id,
      })
        .populate('actor', 'name username avatar')
        .populate('project', 'name themeColor category')
        .lean();
    }

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found.',
      });
    }

    const unreadCount = await Notification.countDocuments({
      recipient: req.user._id,
      readAt: null,
    });

    return res.status(200).json({
      success: true,
      message: 'Notification marked as read.',
      data: formatNotificationResponse(updated),
      unreadCount,
    });
  } catch (error) {
    console.error('Error in markNotificationAsRead controller:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to mark notification as read.',
    });
  }
};

/**
 * @desc    Mark all unread notifications for the authenticated user as read
 * @route   PATCH /api/notifications/read-all
 * @access  Private
 */
exports.markAllNotificationsAsRead = async (req, res) => {
  try {
    if (!req.user || !req.user._id) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized to update notifications.',
      });
    }

    const result = await Notification.updateMany(
      { recipient: req.user._id, readAt: null },
      { $set: { readAt: new Date() } }
    );

    return res.status(200).json({
      success: true,
      message: 'All notifications marked as read.',
      data: {
        modifiedCount: result.modifiedCount || 0,
        unreadCount: 0,
      },
    });
  } catch (error) {
    console.error('Error in markAllNotificationsAsRead controller:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to mark all notifications as read.',
    });
  }
};
