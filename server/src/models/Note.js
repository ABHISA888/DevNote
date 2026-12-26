const mongoose = require('mongoose');

const MAX_NOTE_TITLE_LENGTH = 200;
const MAX_NOTE_CONTENT_LENGTH = 200000;
const MAX_NOTE_TAGS = 15;
const MAX_NOTE_TAG_LENGTH = 32;

const NoteSchema = new mongoose.Schema(
  {
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: [true, 'Project reference is required'],
      index: true,
    },
    title: {
      type: String,
      trim: true,
      maxlength: [MAX_NOTE_TITLE_LENGTH, `Title cannot exceed ${MAX_NOTE_TITLE_LENGTH} characters`],
      default: '',
    },
    content: {
      type: String,
      maxlength: [MAX_NOTE_CONTENT_LENGTH, `Note content cannot exceed ${MAX_NOTE_CONTENT_LENGTH} characters`],
      default: '',
    },
    isPinned: {
      type: Boolean,
      default: false,
    },
    isArchived: {
      type: Boolean,
      default: false,
    },
    tags: {
      type: [String],
      default: [],
      validate: {
        validator: function (arr) {
          if (!Array.isArray(arr)) return false;
          if (arr.length > MAX_NOTE_TAGS) return false;
          return arr.every(
            (t) => typeof t === 'string' && t.trim().length > 0 && t.trim().length <= MAX_NOTE_TAG_LENGTH
          );
        },
        message: `Tags must contain at most ${MAX_NOTE_TAGS} non-empty strings up to ${MAX_NOTE_TAG_LENGTH} characters each`,
      },
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Note owner is required'],
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

NoteSchema.index({ project: 1, isPinned: -1, updatedAt: -1 });
NoteSchema.index({ project: 1, isArchived: 1, updatedAt: -1 });

NoteSchema.statics.LIMITS = {
  MAX_NOTE_TITLE_LENGTH,
  MAX_NOTE_CONTENT_LENGTH,
  MAX_NOTE_TAGS,
  MAX_NOTE_TAG_LENGTH,
};

module.exports = mongoose.model('Note', NoteSchema);
