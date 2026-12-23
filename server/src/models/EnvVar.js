const mongoose = require('mongoose');

const stripSensitiveCryptoFields = (doc, ret) => {
  delete ret.encryptedValue;
  delete ret.iv;
  delete ret.authTag;
  delete ret.encryptionVersion;
  if (ret.isSecret) {
    delete ret.value;
  }
  return ret;
};

const EnvVarSchema = new mongoose.Schema(
  {
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: [true, 'Project reference is required'],
      immutable: true,
    },
    key: {
      type: String,
      required: [true, 'Environment variable key is required'],
      trim: true,
    },
    value: {
      type: String,
      trim: true,
      required: function () {
        return !this.isSecret;
      },
    },
    encryptedValue: {
      type: String,
      select: false,
    },
    iv: {
      type: String,
      select: false,
    },
    authTag: {
      type: String,
      select: false,
    },
    encryptionVersion: {
      type: Number,
      select: false,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    environment: {
      type: String,
      enum: ['Development', 'Testing', 'Production'],
      required: [true, 'Environment target is required'],
    },
    isSecret: {
      type: Boolean,
      default: false,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Created by user is required'],
      immutable: true,
    },
  },
  {
    timestamps: true,
    toJSON: { transform: stripSensitiveCryptoFields },
    toObject: { transform: stripSensitiveCryptoFields },
  }
);

EnvVarSchema.pre('validate', function () {
  if (this.isSecret) {
    // Secret records must never persist plaintext `value`
    this.value = undefined;
    if (!this.encryptedValue || !this.iv || !this.authTag || !this.encryptionVersion) {
      this.invalidate('encryptedValue', 'Encrypted secret payload is required for secret environment variables.');
    }
  } else {
    this.encryptedValue = undefined;
    this.iv = undefined;
    this.authTag = undefined;
    this.encryptionVersion = undefined;
    if (typeof this.value !== 'string' || this.value.trim() === '') {
      this.invalidate('value', 'Environment variable value is required.');
    }
  }
});

// Prevent duplicate keys per project per environment
EnvVarSchema.index({ project: 1, environment: 1, key: 1 }, { unique: true });

module.exports = mongoose.model('EnvVar', EnvVarSchema);
