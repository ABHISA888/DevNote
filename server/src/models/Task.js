const mongoose = require('mongoose');

/**
 * 🎓 TEACHING MOMENT: Mongoose Task Schema Design & Workflow Management
 * 
 * In a developer productivity platform like DevNote, Task entities belong to a specific Project.
 * Tasks organize work items (e.g., "Build Backend", "Connect MongoDB", "Deploy API").
 * 
 * Key Design Principles:
 * 1. Strict Enums: Enforce valid values for task workflow (`status` and `priority`) to prevent state corruption.
 * 2. Database References: Relate tasks to a parent Project and User accounts for assignment & auditability.
 * 3. Pre-save Hooks: Automatically manage completion dates when status transitions to 'Completed'.
 * 4. Indexes: Index project and user IDs to optimize query performance when rendering kanban boards.
 */
const AssigneeSchema = new mongoose.Schema(
  {
    githubUsername: { type: String, trim: true, default: '' },
    githubAvatar: { type: String, trim: true, default: '' },
    githubProfile: { type: String, trim: true, default: '' },
    username: { type: String, trim: true, default: '' },
    avatar: { type: String, trim: true, default: '' },
    profile: { type: String, trim: true, default: '' },
  },
  { _id: false }
);

const TaskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Task title is required'],
      trim: true,
      minlength: [1, 'Task title cannot be empty'],
      maxlength: [200, 'Task title cannot exceed 200 characters'],
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    status: {
      type: String,
      enum: {
        values: ['Todo', 'In Progress', 'Review', 'Completed'],
        message: '{VALUE} is not a valid task status',
      },
      default: 'Todo',
      trim: true,
    },
    priority: {
      type: String,
      enum: {
        values: ['Low', 'Medium', 'High', 'Critical'],
        message: '{VALUE} is not a valid priority level',
      },
      default: 'Medium',
      trim: true,
    },
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: [true, 'Parent project is required'],
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    startDate: {
      type: Date,
      default: null,
    },
    dueDate: {
      type: Date,
      default: null,
    },
    completedAt: {
      type: Date,
      default: null,
    },
    estimatedHours: {
      type: Number,
      default: 0,
      min: [0, 'Estimated hours cannot be negative'],
    },
    actualHours: {
      type: Number,
      default: 0,
      min: [0, 'Actual hours cannot be negative'],
    },
    labels: {
      type: [String],
      default: [],
    },
    attachments: {
      type: [mongoose.Schema.Types.Mixed],
      default: [],
    },
    progress: {
      type: Number,
      default: 0,
      min: [0, 'Progress cannot be less than 0'],
      max: [100, 'Progress cannot exceed 100'],
    },
    /**
     * 🎓 TEACHING MOMENT: Storing Multiple Assignees as an Embedded Array
     * 
     * In DevNote, tasks can be assigned to multiple GitHub collaborators.
     * We store assignees as an array of embedded subdocuments ({ username, avatar, profile }).
     * Storing them directly in the Task document avoids extra joins/populates while preserving
     * external GitHub identity data.
     * 
     * For backward compatibility, legacy single-assignee fields (githubUsername, githubAvatar, githubProfile)
     * are synchronized automatically in a pre-save hook.
     */
    assignees: [AssigneeSchema],
    githubUsername: {
      type: String,
      default: '',
      trim: true,
    },
    githubAvatar: {
      type: String,
      default: '',
      trim: true,
    },
    githubProfile: {
      type: String,
      default: '',
      trim: true,
    },
    isArchived: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true, // Auto-generates createdAt and updatedAt fields
  }
);

// Optimize lookups by indexing project and created date
TaskSchema.index({ project: 1, createdAt: -1 });
TaskSchema.index({ user: 1 });
TaskSchema.index({ assignedTo: 1 });

// Pre-save hook to update completion timestamp and normalize assignees automatically
TaskSchema.pre('save', function () {
  if (this.isModified('status')) {
    if (this.status === 'Completed' && !this.completedAt) {
      this.completedAt = new Date();
    } else if (this.status !== 'Completed') {
      this.completedAt = null;
    }
  }

  // Normalize assignees array and sync legacy fields
  if (Array.isArray(this.assignees) && this.assignees.length > 0) {
    const seen = new Set();
    const validAssignees = [];

    for (const item of this.assignees) {
      if (!item) continue;
      const uname = (item.githubUsername || item.username || item.login || '').trim();
      if (!uname || seen.has(uname.toLowerCase())) continue;

      seen.add(uname.toLowerCase());

      const av = (item.githubAvatar || item.avatar || item.avatar_url || '').trim();
      const pr = (item.githubProfile || item.profile || item.html_url || '').trim();

      validAssignees.push({
        githubUsername: uname,
        githubAvatar: av,
        githubProfile: pr,
        username: uname,
        avatar: av,
        profile: pr,
      });
    }

    this.assignees = validAssignees;
    this.markModified('assignees');

    if (validAssignees.length > 0) {
      this.githubUsername = validAssignees[0].githubUsername;
      this.githubAvatar = validAssignees[0].githubAvatar;
      this.githubProfile = validAssignees[0].githubProfile;
    } else {
      this.githubUsername = '';
      this.githubAvatar = '';
      this.githubProfile = '';
    }
  } else if (this.isNew && this.githubUsername && this.githubUsername.trim()) {
    // Only fallback for legacy single assignee if creating a brand new task
    const uname = this.githubUsername.trim();
    const av = (this.githubAvatar || '').trim();
    const pr = (this.githubProfile || '').trim();

    this.assignees = [
      {
        githubUsername: uname,
        githubAvatar: av,
        githubProfile: pr,
        username: uname,
        avatar: av,
        profile: pr,
      },
    ];
    this.markModified('assignees');
  } else {
    this.assignees = this.assignees || [];
    if (this.assignees.length === 0) {
      this.githubUsername = '';
      this.githubAvatar = '';
      this.githubProfile = '';
    }
  }
});

// Ensure Task model is re-compiled cleanly if cached
if (mongoose.models && mongoose.models.Task) {
  delete mongoose.models.Task;
}
if (mongoose.modelSchemas && mongoose.modelSchemas.Task) {
  delete mongoose.modelSchemas.Task;
}

const Task = mongoose.model('Task', TaskSchema);

module.exports = Task;
