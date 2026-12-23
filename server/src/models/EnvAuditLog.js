const mongoose = require('mongoose');

/**
 * Metadata-only security audit log for sensitive environment variable events.
 * Never stores secret plaintext values, ciphertext, or encryption keys.
 */
const EnvAuditLogSchema = new mongoose.Schema(
  {
    action: {
      type: String,
      enum: ['SECRET_REVEAL', 'SECRET_CREATE', 'SECRET_UPDATE', 'SECRET_DELETE'],
      required: true,
    },
    outcome: {
      type: String,
      enum: ['success', 'failure', 'denied'],
      required: true,
    },
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: true,
    },
    envVar: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'EnvVar',
      required: true,
    },
    envKey: {
      type: String,
      trim: true,
      default: '',
    },
    environment: {
      type: String,
      trim: true,
      default: '',
    },
    actor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    reason: {
      type: String,
      trim: true,
      default: '',
    },
    ip: {
      type: String,
      trim: true,
      default: '',
    },
    userAgent: {
      type: String,
      trim: true,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

EnvAuditLogSchema.index({ project: 1, createdAt: -1 });
EnvAuditLogSchema.index({ envVar: 1, createdAt: -1 });

module.exports = mongoose.model('EnvAuditLog', EnvAuditLogSchema);
