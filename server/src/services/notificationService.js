const mongoose = require('mongoose');
const Notification = require('../models/Notification');
const User = require('../models/User');
const TeamMember = require('../models/TeamMember');

const PLACEHOLDER_EMAIL_SUFFIX = '@github.tmp';
const INTERNAL_PATH_REGEX = /^\/(?!\/)[^\s]*$/;

const toIdString = (value) => {
  if (!value) return null;
  if (typeof value === 'string') return value;
  if (typeof value === 'object' && value._id) return value._id.toString();
  if (typeof value.toString === 'function') return value.toString();
  return null;
};

const isValidObjectId = (value) =>
  typeof value === 'string' &&
  /^[0-9a-fA-F]{24}$/.test(value) &&
  mongoose.Types.ObjectId.isValid(value);

const isPlaceholderUser = (user) => {
  if (!user || typeof user.email !== 'string') return true;
  return user.email.trim().toLowerCase().endsWith(PLACEHOLDER_EMAIL_SUFFIX);
};

const getActorDisplayName = (actor) => {
  if (!actor) return 'A teammate';
  if (typeof actor === 'object') {
    return actor.name || actor.username || actor.displayName || 'A teammate';
  }
  return 'A teammate';
};

const buildSafeInternalPath = (rawPath, fallback = '/notifications') => {
  if (typeof rawPath !== 'string') return fallback;
  const trimmed = rawPath.trim();
  if (!trimmed || trimmed.length > 300 || !INTERNAL_PATH_REGEX.test(trimmed)) {
    return fallback;
  }
  return trimmed;
};

const buildTaskActionUrl = (projectId, taskId) => {
  const pid = toIdString(projectId);
  const tid = toIdString(taskId);
  if (isValidObjectId(pid) && isValidObjectId(tid)) {
    return buildSafeInternalPath(`/project/${pid}?tab=tasks&taskId=${tid}`, '/tasks');
  }
  if (isValidObjectId(pid)) {
    return buildSafeInternalPath(`/project/${pid}?tab=tasks`, '/tasks');
  }
  return '/tasks';
};

const buildProjectActionUrl = (projectId) => {
  const pid = toIdString(projectId);
  if (isValidObjectId(pid)) {
    return buildSafeInternalPath(`/project/${pid}`, '/projects');
  }
  return '/projects';
};

const sanitizeMetadata = (metadata) => {
  if (!metadata || typeof metadata !== 'object' || Array.isArray(metadata)) {
    return {};
  }
  const clean = {};
  const allowedKeys = [
    'projectName',
    'taskTitle',
    'previousStatus',
    'newStatus',
    'previousRole',
    'newRole',
    'role',
    'assignmentSource',
  ];
  for (const key of allowedKeys) {
    if (metadata[key] !== undefined && metadata[key] !== null) {
      clean[key] =
        typeof metadata[key] === 'string'
          ? metadata[key].trim().slice(0, 160)
          : metadata[key];
    }
  }
  return clean;
};

/**
 * Resolves embedded Task GitHub assignees strictly against authorized TeamMember
 * records for the target project. Never guesses users outside the project team.
 */
const resolveAuthorizedAssigneeUserIds = async (projectId, githubUsernames = []) => {
  const pid = toIdString(projectId);
  if (!isValidObjectId(pid) || !Array.isArray(githubUsernames) || githubUsernames.length === 0) {
    return [];
  }

  const normalizedTargets = new Set(
    githubUsernames
      .filter((name) => typeof name === 'string' && name.trim() !== '')
      .map((name) => name.trim().toLowerCase())
  );

  if (normalizedTargets.size === 0) {
    return [];
  }

  const teamMembers = await TeamMember.find({
    project: pid,
    role: { $in: ['Owner', 'Editor', 'Viewer'] },
  })
    .select('user githubUsername')
    .lean();

  const resolvedIds = [];
  for (const member of teamMembers) {
    if (!member || !member.user || !member.githubUsername) continue;
    if (normalizedTargets.has(member.githubUsername.trim().toLowerCase())) {
      resolvedIds.push(member.user.toString());
    }
  }

  return [...new Set(resolvedIds)];
};

/**
 * Filters candidate recipient IDs down to unique, valid, non-placeholder Users
 * who are NOT the actor and (when project is provided) are verified project
 * owners or TeamMembers.
 */
const resolveEligibleRecipients = async ({
  candidateRecipientIds = [],
  actorId = null,
  project = null,
}) => {
  const actorIdStr = toIdString(actorId);
  const uniqueIds = [];
  const seen = new Set();

  for (const rawId of candidateRecipientIds) {
    const idStr = toIdString(rawId);
    if (!isValidObjectId(idStr)) continue;
    if (actorIdStr && idStr === actorIdStr) continue;
    if (seen.has(idStr)) continue;
    seen.add(idStr);
    uniqueIds.push(idStr);
  }

  if (uniqueIds.length === 0) {
    return [];
  }

  // Verify Users exist and filter out unresolved @github.tmp placeholder accounts
  const validUsers = await User.find({ _id: { $in: uniqueIds } })
    .select('_id email')
    .lean();

  const eligibleUserIds = new Set(
    validUsers.filter((u) => !isPlaceholderUser(u)).map((u) => u._id.toString())
  );

  if (eligibleUserIds.size === 0) {
    return [];
  }

  if (!project) {
    return uniqueIds.filter((id) => eligibleUserIds.has(id));
  }

  const projectIdStr = toIdString(project);
  if (!isValidObjectId(projectIdStr)) {
    return [];
  }

  const projectOwnerIdStr = toIdString(project.owner);
  const memberships = await TeamMember.find({
    project: projectIdStr,
    user: { $in: Array.from(eligibleUserIds) },
    role: { $in: ['Owner', 'Editor', 'Viewer'] },
  })
    .select('user')
    .lean();

  const memberUserIds = new Set(memberships.map((m) => m.user.toString()));
  if (projectOwnerIdStr) {
    memberUserIds.add(projectOwnerIdStr);
  }

  return uniqueIds.filter((id) => eligibleUserIds.has(id) && memberUserIds.has(id));
};

/**
 * Persists notifications for one or more validated recipients.
 * Duplicate events matching (recipient, deduplicationKey) are ignored silently.
 * Errors are caught and logged cleanly so caller workflows never fail.
 */
const createNotifications = async ({
  candidateRecipientIds = [],
  actor = null,
  type,
  title,
  message,
  entityType,
  entityId,
  project = null,
  actionUrl = '',
  metadata = {},
  deduplicationKey = undefined,
}) => {
  try {
    const entityIdStr = toIdString(entityId);
    if (!isValidObjectId(entityIdStr)) {
      return [];
    }

    const recipients = await resolveEligibleRecipients({
      candidateRecipientIds,
      actorId: actor,
      project,
    });

    if (recipients.length === 0) {
      return [];
    }

    const actorIdStr = toIdString(actor);
    const projectIdStr = toIdString(project);
    const safeActionUrl = buildSafeInternalPath(actionUrl, '/notifications');
    const safeMetadata = sanitizeMetadata({
      ...metadata,
      projectName:
        metadata.projectName ||
        (project && typeof project === 'object' ? project.name : undefined),
    });

    const trimmedTitle = String(title || '').trim().slice(0, 160);
    const trimmedMessage = String(message || '').trim().slice(0, 500);
    const trimmedDedupKey =
      typeof deduplicationKey === 'string' && deduplicationKey.trim()
        ? deduplicationKey.trim().slice(0, 240)
        : undefined;

    if (!trimmedTitle || !trimmedMessage) {
      return [];
    }

    const results = await Promise.allSettled(
      recipients.map((recipientId) =>
        Notification.create({
          recipient: recipientId,
          actor: isValidObjectId(actorIdStr) ? actorIdStr : null,
          type,
          title: trimmedTitle,
          message: trimmedMessage,
          entityType,
          entityId: entityIdStr,
          project: isValidObjectId(projectIdStr) ? projectIdStr : null,
          actionUrl: safeActionUrl,
          metadata: safeMetadata,
          deduplicationKey: trimmedDedupKey,
        })
      )
    );

    const created = [];
    for (const outcome of results) {
      if (outcome.status === 'fulfilled' && outcome.value) {
        created.push(outcome.value);
      } else if (outcome.status === 'rejected') {
        const err = outcome.reason;
        if (err && err.code === 11000) {
          // Idempotent deduplication conflict: skip silently
          continue;
        }
        console.error(
          `[notificationService] Failed to persist ${type} notification:`,
          err?.message || err
        );
      }
    }

    return created;
  } catch (error) {
    console.error(
      `[notificationService] Unexpected error creating ${type} notifications:`,
      error?.message || error
    );
    return [];
  }
};

const notifyTaskAssigned = async ({
  actor,
  project,
  task,
  assignedUserIds = [],
  assignedGithubUsernames = [],
  excludeUserIds = [],
  deduplicationKey,
}) => {
  try {
    if (!task || !project) return [];

    const resolvedGithubIds = await resolveAuthorizedAssigneeUserIds(
      project._id,
      assignedGithubUsernames
    );

    const excluded = new Set(
      (Array.isArray(excludeUserIds) ? excludeUserIds : [])
        .map((id) => toIdString(id))
        .filter(Boolean)
    );

    const candidates = [...assignedUserIds, ...resolvedGithubIds].filter((id) => {
      const idStr = toIdString(id);
      return idStr && !excluded.has(idStr);
    });
    if (candidates.length === 0) return [];

    const actorName = getActorDisplayName(actor);
    const projectName = project.name || 'your project';
    const taskTitle = task.title || 'Untitled task';

    return await createNotifications({
      candidateRecipientIds: candidates,
      actor,
      type: 'task_assigned',
      title: 'Task assigned to you',
      message: `${actorName} assigned you to "${taskTitle}" in ${projectName}.`,
      entityType: 'Task',
      entityId: task._id,
      project,
      actionUrl: buildTaskActionUrl(project._id, task._id),
      metadata: {
        projectName,
        taskTitle,
      },
      deduplicationKey,
    });
  } catch (error) {
    console.error('[notificationService] notifyTaskAssigned error:', error?.message || error);
    return [];
  }
};

const notifyTaskStatusChanged = async ({
  actor,
  project,
  task,
  previousStatus,
  newStatus,
  deduplicationKey,
}) => {
  try {
    if (!task || !project || !newStatus || previousStatus === newStatus) {
      return [];
    }

    const githubUsernames = Array.isArray(task.assignees)
      ? task.assignees
          .map((a) => a && (a.githubUsername || a.username || a.login))
          .filter(Boolean)
      : [];
    if (githubUsernames.length === 0 && task.githubUsername) {
      githubUsernames.push(task.githubUsername);
    }

    const resolvedGithubIds = await resolveAuthorizedAssigneeUserIds(
      project._id,
      githubUsernames
    );

    const candidates = [task.assignedTo, task.createdBy, ...resolvedGithubIds];
    const actorName = getActorDisplayName(actor);
    const projectName = project.name || 'your project';
    const taskTitle = task.title || 'Untitled task';

    return await createNotifications({
      candidateRecipientIds: candidates,
      actor,
      type: 'task_status_changed',
      title: 'Task status updated',
      message: `${actorName} moved "${taskTitle}" from ${previousStatus} to ${newStatus} in ${projectName}.`,
      entityType: 'Task',
      entityId: task._id,
      project,
      actionUrl: buildTaskActionUrl(project._id, task._id),
      metadata: {
        projectName,
        taskTitle,
        previousStatus,
        newStatus,
      },
      deduplicationKey,
    });
  } catch (error) {
    console.error(
      '[notificationService] notifyTaskStatusChanged error:',
      error?.message || error
    );
    return [];
  }
};

const notifyTeamMemberAdded = async ({ actor, project, member, recipientId, deduplicationKey }) => {
  try {
    if (!project || !member) return [];

    const targetUserId = recipientId || member.user;
    const actorName = getActorDisplayName(actor);
    const projectName = project.name || 'a project';
    const memberRole = member.role || 'Viewer';

    return await createNotifications({
      candidateRecipientIds: [targetUserId],
      actor,
      type: 'team_member_added',
      title: 'Added to project team',
      message: `${actorName} added you to ${projectName} as ${memberRole}.`,
      entityType: 'Project',
      entityId: project._id,
      project,
      actionUrl: buildProjectActionUrl(project._id),
      metadata: {
        projectName,
        role: memberRole,
      },
      deduplicationKey,
    });
  } catch (error) {
    console.error('[notificationService] notifyTeamMemberAdded error:', error?.message || error);
    return [];
  }
};

const notifyTeamRoleChanged = async ({
  actor,
  project,
  member,
  previousRole,
  newRole,
  deduplicationKey,
}) => {
  try {
    if (!project || !member || !newRole || previousRole === newRole) {
      return [];
    }

    const actorName = getActorDisplayName(actor);
    const projectName = project.name || 'your project';

    return await createNotifications({
      candidateRecipientIds: [member.user],
      actor,
      type: 'team_role_changed',
      title: 'Project role updated',
      message: `${actorName} changed your role in ${projectName} to ${newRole}.`,
      entityType: 'Project',
      entityId: project._id,
      project,
      actionUrl: buildProjectActionUrl(project._id),
      metadata: {
        projectName,
        previousRole,
        newRole,
      },
      deduplicationKey,
    });
  } catch (error) {
    console.error('[notificationService] notifyTeamRoleChanged error:', error?.message || error);
    return [];
  }
};

const notifyWorkspaceInviteJoined = async ({ actor, project, deduplicationKey }) => {
  try {
    if (!project || !actor || !project.owner) return [];

    const actorName = getActorDisplayName(actor);
    const projectName = project.name || 'your project';

    return await createNotifications({
      candidateRecipientIds: [project.owner],
      actor,
      type: 'team_invite_joined',
      title: 'Collaborator joined workspace',
      message: `${actorName} joined ${projectName} using your invite link.`,
      entityType: 'Project',
      entityId: project._id,
      project,
      actionUrl: buildProjectActionUrl(project._id),
      metadata: {
        projectName,
        role: 'Viewer',
      },
      deduplicationKey,
    });
  } catch (error) {
    console.error(
      '[notificationService] notifyWorkspaceInviteJoined error:',
      error?.message || error
    );
    return [];
  }
};

module.exports = {
  buildProjectActionUrl,
  buildSafeInternalPath,
  buildTaskActionUrl,
  createNotifications,
  isPlaceholderUser,
  notifyTaskAssigned,
  notifyTaskStatusChanged,
  notifyTeamMemberAdded,
  notifyTeamRoleChanged,
  notifyWorkspaceInviteJoined,
  resolveAuthorizedAssigneeUserIds,
  resolveEligibleRecipients,
};
