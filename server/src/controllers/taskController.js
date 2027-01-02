const Task = require('../models/Task');
const Project = require('../models/Project');
const mongoose = require('mongoose');
const { checkProjectAccess, getAuthorizedProjectIds } = require('../utils/roleHelper');
const {
  notifyTaskAssigned,
  notifyTaskStatusChanged,
  resolveAuthorizedAssigneeUserIds,
} = require('../services/notificationService');

let notificationTransitionCounter = 0;
const nextTransitionToken = () => `${Date.now()}-${++notificationTransitionCounter}`;

const ALLOWED_TASK_UPDATE_FIELDS = [
  'title',
  'description',
  'status',
  'priority',
  'startDate',
  'dueDate',
  'estimatedHours',
  'actualHours',
  'labels',
  'attachments',
  'progress',
  'isArchived',
];

/**
 * 🎓 TEACHING MOMENT: Express Async Controllers & Authorization Checks
 * 
 * In multi-tenant SaaS applications, authorization must occur at the controller level:
 * 1. Verify resource existence (404 Not Found).
 * 2. Verify user permission over the parent entity (Project) (403 Forbidden).
 * 3. Fail fast on bad user input (400 Bad Request).
 * 4. Execute atomic database queries using Mongoose and async/await.
 * 5. Return standardized JSON envelopes ({ success, message, data }).
 */

/**
 * Safely extract owner ID string from a Project document
 */
const getProjectOwnerId = (project) => {
  if (!project) return null;
  const owner = project.owner || project.user || project.createdBy;
  if (!owner) return null;
  if (typeof owner === 'object' && owner._id) {
    return owner._id.toString();
  }
  return owner.toString();
};

/**
 * Helper to validate, normalize, and deduplicate assignees payload
 */
const validateAndNormalizeAssignees = (assigneesList) => {
  if (!Array.isArray(assigneesList)) return [];
  const seen = new Set();
  const valid = [];

  for (const item of assigneesList) {
    if (!item || typeof item !== 'object') continue;
    const uname = (item.githubUsername || item.username || item.login || '').trim();
    if (!uname || seen.has(uname.toLowerCase())) continue;

    seen.add(uname.toLowerCase());

    const av = (item.githubAvatar || item.avatar || item.avatar_url || '').trim();
    const pr = (item.githubProfile || item.profile || item.html_url || '').trim();

    valid.push({
      githubUsername: uname,
      githubAvatar: av,
      githubProfile: pr,
      username: uname,
      avatar: av,
      profile: pr,
    });
  }

  return valid;
};

/**
 * 🎓 TEACHING MOMENT: Normalizing Assignee Objects in Controller Responses
 * 
 * Ensures every task payload returned to the client contains a fully populated `assignees` array.
 * Converts legacy single-assignee fields on the fly if needed and populates both `githubUsername`
 * and `username` key sets for zero frontend ambiguity.
 */
const normalizeTaskAssignees = (task) => {
  if (!task) return task;
  let list = Array.isArray(task.assignees) ? [...task.assignees] : [];

  list = list
    .filter((a) => a && typeof a === 'object' && (a.githubUsername || a.username || a.login))
    .map((a) => {
      const uname = (a.githubUsername || a.username || a.login || '').trim();
      const av = (a.githubAvatar || a.avatar || a.avatar_url || '').trim();
      const pr = (a.githubProfile || a.profile || a.html_url || '').trim();
      return {
        githubUsername: uname,
        githubAvatar: av,
        githubProfile: pr,
        username: uname,
        avatar: av,
        profile: pr,
      };
    });

  if (list.length === 0 && task.githubUsername && task.githubUsername.trim()) {
    const uname = task.githubUsername.trim();
    const av = (task.githubAvatar || '').trim();
    const pr = (task.githubProfile || '').trim();
    list = [
      {
        githubUsername: uname,
        githubAvatar: av,
        githubProfile: pr,
        username: uname,
        avatar: av,
        profile: pr,
      },
    ];
  }

  return {
    ...task,
    assignees: list,
  };
};

/**
 * @desc    Get all tasks for the logged-in user across all projects
 * @route   GET /api/tasks
 * @access  Private
 */
exports.getTasks = async (req, res, next) => {
  try {
    if (!req.user || !req.user._id) {
      return res.status(401).json({
        success: false,
        message: 'Authentication failed. User session not found.',
      });
    }

    const filter = { isArchived: false };

    if (req.query.projectId !== undefined) {
      if (typeof req.query.projectId !== 'string' || !mongoose.Types.ObjectId.isValid(req.query.projectId)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid project ID format.',
        });
      }

      const parentProject = await Project.findById(req.query.projectId);
      if (!parentProject) {
        return res.status(404).json({
          success: false,
          message: 'Project not found.',
        });
      }

      const hasAccess = await checkProjectAccess(parentProject, req.user._id, 'Viewer');
      if (!hasAccess) {
        return res.status(403).json({
          success: false,
          message: 'Access Forbidden: You do not have permission to view tasks for this project.',
        });
      }

      filter.project = parentProject._id;
    } else {
      const authorizedProjectIds = await getAuthorizedProjectIds(req.user._id);
      filter.project = { $in: authorizedProjectIds };
    }

    const tasks = await Task.find(filter)
      .populate('project', 'name themeColor category')
      .sort({ createdAt: -1 })
      .lean();

    const normalizedTasks = tasks.map(normalizeTaskAssignees);

    return res.status(200).json({
      success: true,
      count: normalizedTasks.length,
      data: normalizedTasks,
    });
  } catch (error) {
    console.error(`Error in getTasks controller: ${error.message}`);
    return res.status(500).json({
      success: false,
      message: 'Internal Server Error. Could not fetch tasks.',
    });
  }
};

/**
 * @desc    Create a new task for a project
 * @route   POST /api/tasks
 * @access  Private
 */
exports.createTask = async (req, res, next) => {
  try {
    /**
     * 🎓 TEACHING MOMENT: Processing Multi-Assignee Arrays in Controllers
     * 
     * When receiving assignees from the client, we accept either an `assignees` array of objects
     * or legacy single-assignee fields (`githubUsername`, `githubAvatar`, `githubProfile`).
     * Sanitizing and normalizing this payload in the controller guarantees consistent MongoDB state.
     */
    const {
      title,
      description,
      status,
      priority,
      project: projectId,
      assignedTo,
      startDate,
      dueDate,
      estimatedHours,
      actualHours,
      labels,
      attachments,
      progress,
      assignees,
      githubUsername,
      githubAvatar,
      githubProfile,
    } = req.body;

    if (!req.user || !req.user._id) {
      return res.status(401).json({
        success: false,
        message: 'Authentication failed. User session not found.',
      });
    }

    // Fail-Fast Validation: Title and Project are required
    if (!title || typeof title !== 'string' || title.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Validation Error: Task title is required.',
      });
    }

    if (!projectId) {
      return res.status(400).json({
        success: false,
        message: 'Validation Error: Project ID is required.',
      });
    }

    // Verify valid MongoDB ObjectId format for project
    if (typeof projectId !== 'string' || !mongoose.Types.ObjectId.isValid(projectId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid project ID format.',
      });
    }

    if (assignedTo !== undefined && assignedTo !== null && assignedTo !== '') {
      if (typeof assignedTo !== 'string' || !mongoose.Types.ObjectId.isValid(assignedTo)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid assignedTo user ID format.',
        });
      }
    }

    // Check if the parent Project exists
    const parentProject = await Project.findById(projectId);

    if (!parentProject) {
      return res.status(404).json({
        success: false,
        message: 'Project not found.',
      });
    }

    // Authorization Check: Verify the logged-in user has Editor role
    const hasAccess = await checkProjectAccess(parentProject, req.user._id, 'Editor');
    if (!hasAccess) {
      return res.status(403).json({
        success: false,
        message: 'Access Forbidden: You do not have permission to add tasks to this project.',
      });
    }

    // Validate enum values if provided
    const validStatuses = ['Todo', 'In Progress', 'Review', 'Completed'];
    if (status && !validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Validation Error: ${status} is not a valid status. Valid statuses are: ${validStatuses.join(', ')}`,
      });
    }

    const validPriorities = ['Low', 'Medium', 'High', 'Critical'];
    if (priority && !validPriorities.includes(priority)) {
      return res.status(400).json({
        success: false,
        message: `Validation Error: ${priority} is not a valid priority. Valid priorities are: ${validPriorities.join(', ')}`,
      });
    }

    // 1. STAGE: req.body.assignees
    console.log('1. STAGE - req.body.assignees:', req.body.assignees);

    // Validate, deduplicate, and normalize assignees list
    let normalizedAssignees = validateAndNormalizeAssignees(assignees);
    const safeGithubUsername = typeof githubUsername === 'string' ? githubUsername.trim() : '';
    const safeGithubAvatar = typeof githubAvatar === 'string' ? githubAvatar.trim() : '';
    const safeGithubProfile = typeof githubProfile === 'string' ? githubProfile.trim() : '';
    if (normalizedAssignees.length === 0 && safeGithubUsername) {
      normalizedAssignees = [
        {
          githubUsername: safeGithubUsername,
          githubAvatar: safeGithubAvatar,
          githubProfile: safeGithubProfile,
          username: safeGithubUsername,
          avatar: safeGithubAvatar,
          profile: safeGithubProfile,
        },
      ];
    }

    // 2. STAGE: validated payload
    console.log('2. STAGE - validated payload assignees:', normalizedAssignees);

    // Construct task document
    const newTask = new Task({
      title: title.trim(),
      description: typeof description === 'string' ? description.trim() : '',
      status: status || 'Todo',
      priority: priority || 'Medium',
      project: parentProject._id,
      user: req.user._id,
      createdBy: req.user._id,
      assignedTo: (typeof assignedTo === 'string' && mongoose.Types.ObjectId.isValid(assignedTo)) ? assignedTo : null,
      startDate: startDate || null,
      dueDate: dueDate || null,
      estimatedHours: estimatedHours || 0,
      actualHours: actualHours || 0,
      labels: Array.isArray(labels) ? labels : [],
      attachments: Array.isArray(attachments) ? attachments : [],
      progress: typeof progress === 'number' ? progress : (status === 'Completed' ? 100 : 0),
      assignees: normalizedAssignees,
      githubUsername: normalizedAssignees[0]?.githubUsername || safeGithubUsername,
      githubAvatar: normalizedAssignees[0]?.githubAvatar || safeGithubAvatar,
      githubProfile: normalizedAssignees[0]?.githubProfile || safeGithubProfile,
    });

    // 3. STAGE: Task before save
    console.log('3. STAGE - Task before save assignees:', newTask.assignees);

    const savedTask = await newTask.save();

    // 4. STAGE: Saved MongoDB document
    console.log('4. STAGE - Saved MongoDB document assignees:', savedTask.assignees);

    const populatedTask = await Task.findById(savedTask._id).populate('project', 'name themeColor category').lean();
    const normalizedTask = normalizeTaskAssignees(populatedTask || (savedTask.toObject ? savedTask.toObject() : savedTask));

    // Notify initial assignees safely (failure-isolated)
    try {
      const assignedGithubUsernames = Array.isArray(normalizedTask.assignees)
        ? normalizedTask.assignees.map((a) => a.githubUsername).filter(Boolean)
        : [];
      const initialAssignedUserIds = savedTask.assignedTo ? [savedTask.assignedTo] : [];
      if (initialAssignedUserIds.length > 0 || assignedGithubUsernames.length > 0) {
        await notifyTaskAssigned({
          actor: req.user,
          project: parentProject,
          task: savedTask,
          assignedUserIds: initialAssignedUserIds,
          assignedGithubUsernames,
          deduplicationKey: `task_assigned:${savedTask._id}:create:${nextTransitionToken()}`,
        });
      }
    } catch (notifyErr) {
      console.error('Non-fatal notification error in createTask:', notifyErr.message);
    }

    // 5. STAGE: API response
    console.log('5. STAGE - API response assignees:', normalizedTask.assignees);

    return res.status(201).json({
      success: true,
      message: 'Task created successfully.',
      data: normalizedTask,
    });
  } catch (error) {
    console.error(`Error in createTask controller: ${error.message}`);

    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((err) => err.message);
      return res.status(400).json({
        success: false,
        message: 'Validation Error',
        errors: messages,
      });
    }

    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: `Invalid format for field: ${error.path}`,
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Internal Server Error. Could not create task.',
    });
  }
};

/**
 * @desc    Get all tasks for a specific project
 * @route   GET /api/tasks/project/:projectId
 * @access  Private
 */
exports.getProjectTasks = async (req, res, next) => {
  try {
    if (!req.user || !req.user._id) {
      return res.status(401).json({
        success: false,
        message: 'Authentication failed. User session not found.',
      });
    }

    const { projectId } = req.params;

    if (typeof projectId !== 'string' || !mongoose.Types.ObjectId.isValid(projectId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid project ID format.',
      });
    }

    // Verify parent project exists
    const parentProject = req.project || (await Project.findById(projectId));
    if (!parentProject) {
      return res.status(404).json({
        success: false,
        message: 'Project not found.',
      });
    }

    // Authorization Check: Viewer or higher
    const hasAccess = await checkProjectAccess(parentProject, req.user._id, 'Viewer');
    if (!hasAccess) {
      return res.status(403).json({
        success: false,
        message: 'Access Forbidden: You do not have permission to view tasks for this project.',
      });
    }

    const tasks = await Task.find({ project: projectId, isArchived: false })
      .sort({ createdAt: -1 })
      .lean();

    const normalizedTasks = tasks.map(normalizeTaskAssignees);

    return res.status(200).json({
      success: true,
      count: normalizedTasks.length,
      data: normalizedTasks,
    });
  } catch (error) {
    console.error(`Error in getProjectTasks controller: ${error.message}`);
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid ID format.',
      });
    }
    return res.status(500).json({
      success: false,
      message: 'Internal Server Error. Could not fetch project tasks.',
    });
  }
};

/**
 * @desc    Get single task by ID
 * @route   GET /api/tasks/:taskId
 * @access  Private
 */
exports.getTaskById = async (req, res, next) => {
  try {
    if (!req.user || !req.user._id) {
      return res.status(401).json({
        success: false,
        message: 'Authentication failed. User session not found.',
      });
    }

    const { taskId } = req.params;

    if (typeof taskId !== 'string' || !mongoose.Types.ObjectId.isValid(taskId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid task ID format.',
      });
    }

    // Find task and populate assignedTo & createdBy user details
    const task = await Task.findById(taskId)
      .populate('assignedTo', 'name email avatar')
      .populate('createdBy', 'name email avatar')
      .lean();

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found.',
      });
    }

    // Verify parent project permission
    const parentProject = await Project.findById(task.project);
    if (!parentProject) {
      return res.status(404).json({
        success: false,
        message: 'Parent project not found.',
      });
    }

    // Verify parent project permission: Viewer or higher
    const hasAccess = await checkProjectAccess(parentProject, req.user._id, 'Viewer');
    if (!hasAccess) {
      return res.status(403).json({
        success: false,
        message: 'Access Forbidden: You do not have permission to view this task.',
      });
    }

    const normalizedTask = normalizeTaskAssignees(task);

    return res.status(200).json({
      success: true,
      data: normalizedTask,
    });
  } catch (error) {
    console.error(`Error in getTaskById controller: ${error.message}`);
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid task ID format.',
      });
    }
    return res.status(500).json({
      success: false,
      message: 'Internal Server Error. Could not retrieve task.',
    });
  }
};

/**
 * @desc    Update a task by ID
 * @route   PUT /api/tasks/:taskId
 * @access  Private
 */
exports.updateTask = async (req, res, next) => {
  try {
    if (!req.user || !req.user._id) {
      return res.status(401).json({
        success: false,
        message: 'Authentication failed. User session not found.',
      });
    }

    const { taskId } = req.params;

    if (typeof taskId !== 'string' || !mongoose.Types.ObjectId.isValid(taskId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid task ID format.',
      });
    }

    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid request body.',
      });
    }

    const task = await Task.findById(taskId);
    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found.',
      });
    }

    // Verify parent project ownership
    const parentProject = await Project.findById(task.project);
    if (!parentProject) {
      return res.status(404).json({
        success: false,
        message: 'Parent project not found.',
      });
    }

    // Verify parent project ownership: Editor or higher
    const hasAccess = await checkProjectAccess(parentProject, req.user._id, 'Editor');
    if (!hasAccess) {
      return res.status(403).json({
        success: false,
        message: 'Access Forbidden: You do not have permission to update tasks for this project.',
      });
    }

    const previousStatus = task.status;
    const previousAssignedTo = task.assignedTo ? task.assignedTo.toString() : null;
    const previousGithubUsernames = new Set(
      normalizeTaskAssignees(task.toObject ? task.toObject() : task)
        .assignees.map((a) => (a.githubUsername || '').trim().toLowerCase())
        .filter(Boolean)
    );

    // Validate enum fields if updated
    if (req.body.status !== undefined) {
      const validStatuses = ['Todo', 'In Progress', 'Review', 'Completed'];
      if (!validStatuses.includes(req.body.status)) {
        return res.status(400).json({
          success: false,
          message: `Validation Error: ${req.body.status} is not a valid status. Valid statuses are: ${validStatuses.join(', ')}`,
        });
      }
    }

    if (req.body.priority !== undefined) {
      const validPriorities = ['Low', 'Medium', 'High', 'Critical'];
      if (!validPriorities.includes(req.body.priority)) {
        return res.status(400).json({
          success: false,
          message: `Validation Error: ${req.body.priority} is not a valid priority. Valid priorities are: ${validPriorities.join(', ')}`,
        });
      }
    }

    if (req.body.assignedTo !== undefined) {
      if (req.body.assignedTo === null || req.body.assignedTo === '') {
        task.assignedTo = null;
      } else if (
        typeof req.body.assignedTo === 'string' &&
        mongoose.Types.ObjectId.isValid(req.body.assignedTo)
      ) {
        task.assignedTo = req.body.assignedTo;
      } else {
        return res.status(400).json({
          success: false,
          message: 'Invalid assignedTo user ID format.',
        });
      }
    }

    // Apply only explicitly allowlisted mutable task fields; protected fields
    // (project, user, createdBy, _id, completedAt, timestamps) are never copied.
    for (const field of ALLOWED_TASK_UPDATE_FIELDS) {
      if (Object.prototype.hasOwnProperty.call(req.body, field) && req.body[field] !== undefined) {
        task[field] = req.body[field];
      }
    }

    // Handle assignees update if provided
    if (Array.isArray(req.body.assignees)) {
      console.log('Update req.body.assignees:', req.body.assignees);
      const sanitizedAssignees = validateAndNormalizeAssignees(req.body.assignees);
      task.assignees = sanitizedAssignees;
      task.markModified('assignees');

      if (sanitizedAssignees.length > 0) {
        task.githubUsername = sanitizedAssignees[0].githubUsername;
        task.githubAvatar = sanitizedAssignees[0].githubAvatar;
        task.githubProfile = sanitizedAssignees[0].githubProfile;
      } else {
        task.githubUsername = '';
        task.githubAvatar = '';
        task.githubProfile = '';
      }
    } else if (
      req.body.githubUsername !== undefined ||
      req.body.githubAvatar !== undefined ||
      req.body.githubProfile !== undefined
    ) {
      if (req.body.githubUsername !== undefined) {
        task.githubUsername = typeof req.body.githubUsername === 'string' ? req.body.githubUsername.trim() : '';
      }
      if (req.body.githubAvatar !== undefined) {
        task.githubAvatar = typeof req.body.githubAvatar === 'string' ? req.body.githubAvatar.trim() : '';
      }
      if (req.body.githubProfile !== undefined) {
        task.githubProfile = typeof req.body.githubProfile === 'string' ? req.body.githubProfile.trim() : '';
      }
    }

    const updatedTask = await task.save();
    console.log('Updated task assignees:', updatedTask.assignees);
    const normalizedTask = normalizeTaskAssignees(updatedTask.toObject ? updatedTask.toObject() : updatedTask);

    // Emit persistent notifications without affecting task update success
    try {
      const transitionToken = nextTransitionToken();
      const nextAssignedTo = updatedTask.assignedTo ? updatedTask.assignedTo.toString() : null;
      const newlyAddedGithubUsernames = normalizedTask.assignees
        .map((a) => (a.githubUsername || '').trim())
        .filter((uname) => uname && !previousGithubUsernames.has(uname.toLowerCase()));

      const hasNewAssignedTo = Boolean(nextAssignedTo && nextAssignedTo !== previousAssignedTo);
      if (hasNewAssignedTo || newlyAddedGithubUsernames.length > 0) {
        const previouslyAssignedIds = [];
        if (previousAssignedTo) {
          previouslyAssignedIds.push(previousAssignedTo);
        }
        if (previousGithubUsernames.size > 0) {
          const prevGithubResolved = await resolveAuthorizedAssigneeUserIds(
            parentProject._id,
            Array.from(previousGithubUsernames)
          );
          previouslyAssignedIds.push(...prevGithubResolved);
        }

        await notifyTaskAssigned({
          actor: req.user,
          project: parentProject,
          task: updatedTask,
          assignedUserIds: hasNewAssignedTo ? [nextAssignedTo] : [],
          assignedGithubUsernames: newlyAddedGithubUsernames,
          excludeUserIds: previouslyAssignedIds,
          deduplicationKey: `task_assigned:${updatedTask._id}:update:${transitionToken}`,
        });
      }

      if (updatedTask.status !== previousStatus) {
        await notifyTaskStatusChanged({
          actor: req.user,
          project: parentProject,
          task: updatedTask,
          previousStatus,
          newStatus: updatedTask.status,
          deduplicationKey: `task_status:${updatedTask._id}:${previousStatus}:${updatedTask.status}:${transitionToken}`,
        });
      }
    } catch (notifyErr) {
      console.error('Non-fatal notification error in updateTask:', notifyErr.message);
    }

    return res.status(200).json({
      success: true,
      message: 'Task updated successfully.',
      data: normalizedTask,
    });
  } catch (error) {
    console.error(`Error in updateTask controller: ${error.message}`);
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((err) => err.message);
      return res.status(400).json({
        success: false,
        message: 'Validation Error',
        errors: messages,
      });
    }
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: `Invalid format for field: ${error.path}`,
      });
    }
    return res.status(500).json({
      success: false,
      message: 'Internal Server Error. Could not update task.',
    });
  }
};

/**
 * @desc    Delete a task by ID
 * @route   DELETE /api/tasks/:taskId
 * @access  Private
 */
exports.deleteTask = async (req, res, next) => {
  try {
    if (!req.user || !req.user._id) {
      return res.status(401).json({
        success: false,
        message: 'Authentication failed. User session not found.',
      });
    }

    const { taskId } = req.params;

    if (typeof taskId !== 'string' || !mongoose.Types.ObjectId.isValid(taskId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid task ID format.',
      });
    }

    const task = await Task.findById(taskId);
    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found.',
      });
    }

    // Verify parent project ownership
    const parentProject = await Project.findById(task.project);
    if (!parentProject) {
      return res.status(404).json({
        success: false,
        message: 'Parent project not found.',
      });
    }

    // Verify parent project ownership: Editor or higher
    const hasAccess = await checkProjectAccess(parentProject, req.user._id, 'Editor');
    if (!hasAccess) {
      return res.status(403).json({
        success: false,
        message: 'Access Forbidden: You do not have permission to delete tasks for this project.',
      });
    }

    await task.deleteOne();

    return res.status(200).json({
      success: true,
      message: 'Task deleted successfully.',
    });
  } catch (error) {
    console.error(`Error in deleteTask controller: ${error.message}`);
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid task ID format.',
      });
    }
    return res.status(500).json({
      success: false,
      message: 'Internal Server Error. Could not delete task.',
    });
  }
};

