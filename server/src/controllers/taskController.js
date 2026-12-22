const Task = require('../models/Task');
const Project = require('../models/Project');
const mongoose = require('mongoose');
const { checkProjectAccess } = require('../utils/roleHelper');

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

    if (req.query.projectId) {
      if (mongoose.Types.ObjectId.isValid(req.query.projectId)) {
        filter.project = req.query.projectId;
      }
    } else {
      // Include workspaces the user joined, not only those they own.
      const TeamMember = require('../models/TeamMember');
      const memberships = await TeamMember.find({ user: req.user._id }).select('project');
      const projectIds = memberships.map((membership) => membership.project);
      const ownedProjects = await Project.find({ owner: req.user._id }).select('_id');
      projectIds.push(...ownedProjects.map((project) => project._id));
      filter.$or = [{ user: req.user._id }, { project: { $in: projectIds } }];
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
    if (!title || title.trim() === '') {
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
    if (!mongoose.Types.ObjectId.isValid(projectId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid project ID format.',
      });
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
    if (normalizedAssignees.length === 0 && githubUsername && githubUsername.trim()) {
      const uname = githubUsername.trim();
      const av = (githubAvatar || '').trim();
      const pr = (githubProfile || '').trim();
      normalizedAssignees = [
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

    // 2. STAGE: validated payload
    console.log('2. STAGE - validated payload assignees:', normalizedAssignees);

    // Construct task document
    const newTask = new Task({
      title: title.trim(),
      description: description ? description.trim() : '',
      status: status || 'Todo',
      priority: priority || 'Medium',
      project: projectId,
      user: req.user._id,
      createdBy: req.user._id,
      assignedTo: (assignedTo && mongoose.Types.ObjectId.isValid(assignedTo)) ? assignedTo : null,
      startDate: startDate || null,
      dueDate: dueDate || null,
      estimatedHours: estimatedHours || 0,
      actualHours: actualHours || 0,
      labels: Array.isArray(labels) ? labels : [],
      attachments: Array.isArray(attachments) ? attachments : [],
      progress: typeof progress === 'number' ? progress : (status === 'Completed' ? 100 : 0),
      assignees: normalizedAssignees,
      githubUsername: normalizedAssignees[0]?.githubUsername || githubUsername || '',
      githubAvatar: normalizedAssignees[0]?.githubAvatar || githubAvatar || '',
      githubProfile: normalizedAssignees[0]?.githubProfile || githubProfile || '',
    });

    // 3. STAGE: Task before save
    console.log('3. STAGE - Task before save assignees:', newTask.assignees);

    const savedTask = await newTask.save();

    // 4. STAGE: Saved MongoDB document
    console.log('4. STAGE - Saved MongoDB document assignees:', savedTask.assignees);

    const populatedTask = await Task.findById(savedTask._id).populate('project', 'name themeColor category').lean();
    const normalizedTask = normalizeTaskAssignees(populatedTask || (savedTask.toObject ? savedTask.toObject() : savedTask));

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

    if (!mongoose.Types.ObjectId.isValid(projectId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid project ID format.',
      });
    }

    // Verify parent project exists
    const parentProject = await Project.findById(projectId);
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

    if (!mongoose.Types.ObjectId.isValid(taskId)) {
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

    if (!mongoose.Types.ObjectId.isValid(taskId)) {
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
        message: 'Access Forbidden: You do not have permission to update tasks for this project.',
      });
    }

    // Validate enum fields if updated
    if (req.body.status) {
      const validStatuses = ['Todo', 'In Progress', 'Review', 'Completed'];
      if (!validStatuses.includes(req.body.status)) {
        return res.status(400).json({
          success: false,
          message: `Validation Error: ${req.body.status} is not a valid status. Valid statuses are: ${validStatuses.join(', ')}`,
        });
      }
    }

    if (req.body.priority) {
      const validPriorities = ['Low', 'Medium', 'High', 'Critical'];
      if (!validPriorities.includes(req.body.priority)) {
        return res.status(400).json({
          success: false,
          message: `Validation Error: ${req.body.priority} is not a valid priority. Valid priorities are: ${validPriorities.join(', ')}`,
        });
      }
    }

    // Handle assignees update if provided
    if (Array.isArray(req.body.assignees)) {
      console.log('Update req.body.assignees:', req.body.assignees);
      const sanitizedAssignees = validateAndNormalizeAssignees(req.body.assignees);
      req.body.assignees = sanitizedAssignees;

      if (sanitizedAssignees.length > 0) {
        req.body.githubUsername = sanitizedAssignees[0].githubUsername;
        req.body.githubAvatar = sanitizedAssignees[0].githubAvatar;
        req.body.githubProfile = sanitizedAssignees[0].githubProfile;
      } else {
        req.body.githubUsername = '';
        req.body.githubAvatar = '';
        req.body.githubProfile = '';
      }
    }

    // Prevent modifying the parent project or creator fields
    delete req.body.project;
    delete req.body.user;
    delete req.body.createdBy;

    // Apply updates and trigger Mongoose validators & pre-save hooks
    Object.assign(task, req.body);
    if (Array.isArray(req.body.assignees)) {
      task.markModified('assignees');
    }

    const updatedTask = await task.save();
    console.log('Updated task assignees:', updatedTask.assignees);
    const normalizedTask = normalizeTaskAssignees(updatedTask.toObject ? updatedTask.toObject() : updatedTask);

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

    if (!mongoose.Types.ObjectId.isValid(taskId)) {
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

