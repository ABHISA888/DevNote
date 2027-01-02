const mongoose = require('mongoose');

const NOTIFICATION_TYPES = [
  'task_assigned',
  'task_status_changed',
  'team_member_added',
  'team_role_changed',
  'team_invite_joined',
];

const NOTIFICATION_ENTITY_TYPES = ['Task', 'Project'];

const INTERNAL_PATH_REGEX = /^\/(?!\/)[^\s]*$/;

const NotificationSchema = new mongoose.Schema(
  {
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Notification recipient is required'],
    },
    actor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    type: {
      type: String,
      required: [true, 'Notification type is required'],
      enum: {
        values: NOTIFICATION_TYPES,
        message: '{VALUE} is not a supported notification type',
      },
    },
    title: {
      type: String,
      required: [true, 'Notification title is required'],
      trim: true,
      maxlength: [160, 'Notification title cannot exceed 160 characters'],
    },
    message: {
      type: String,
      required: [true, 'Notification message is required'],
      trim: true,
      maxlength: [500, 'Notification message cannot exceed 500 characters'],
    },
    entityType: {
      type: String,
      required: [true, 'Notification entityType is required'],
      enum: {
        values: NOTIFICATION_ENTITY_TYPES,
        message: '{VALUE} is not a valid notification entity type',
      },
    },
    entityId: {
      type: mongoose.Schema.Types.ObjectId,
      required: [true, 'Notification entityId is required'],
    },
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      default: null,
    },
    actionUrl: {
      type: String,
      trim: true,
      maxlength: [300, 'Action URL cannot exceed 300 characters'],
      default: '',
      validate: {
        validator: function (val) {
          if (val === '' || val === null || val === undefined) return true;
          return INTERNAL_PATH_REGEX.test(val);
        },
        message: 'actionUrl must be a safe internal application path starting with /',
      },
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    readAt: {
      type: Date,
      default: null,
    },
    deduplicationKey: {
      type: String,
      trim: true,
      maxlength: [240, 'Deduplication key cannot exceed 240 characters'],
      default: undefined,
    },
  },
  {
    timestamps: true,
  }
);

NotificationSchema.index({ recipient: 1, createdAt: -1, _id: -1 });
NotificationSchema.index({ recipient: 1, readAt: 1, createdAt: -1, _id: -1 });
NotificationSchema.index(
  { recipient: 1, deduplicationKey: 1 },
  {
    unique: true,
    partialFilterExpression: { deduplicationKey: { $type: 'string' } },
  }
);

const Notification = mongoose.model('Notification', NotificationSchema);

module.exports = Notification;
module.exports.NOTIFICATION_TYPES = NOTIFICATION_TYPES;
module.exports.NOTIFICATION_ENTITY_TYPES = NOTIFICATION_ENTITY_TYPES;
