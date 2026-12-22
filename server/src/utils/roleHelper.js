const TeamMember = require('../models/TeamMember');
const Project = require('../models/Project');

/**
 * Checks if a user has the required role access for a project.
 * 
 * Hierarchy: Owner > Editor > Viewer
 * 
 * @param {Object} project - The Mongoose Project document
 * @param {String} userId - The ID of the user requesting access
 * @param {String} requiredRole - 'Owner', 'Editor', or 'Viewer'
 * @returns {Promise<Boolean>} - True if user has access, false otherwise
 */
const checkProjectAccess = async (project, userId, requiredRole) => {
  if (!project || !userId) return false;

  // Safe check for populated or non-populated owner object
  const ownerId = project.owner 
    ? (typeof project.owner === 'object' && project.owner._id 
      ? project.owner._id.toString() 
      : project.owner.toString())
    : null;
  
  const requesterId = userId.toString();

  // Project Owner inherently has all permissions
  if (ownerId && ownerId === requesterId) {
    return true;
  }

  if (!project._id) {
    return false;
  }

  // If the user isn't the owner, they must be a TeamMember
  const member = await TeamMember.findOne({
    project: project._id,
    user: requesterId
  });

  if (!member) {
    return false;
  }

  const role = member.role;

  // Role hierarchy evaluation
  if (requiredRole === 'Viewer') {
    return role === 'Owner' || role === 'Editor' || role === 'Viewer';
  }
  
  if (requiredRole === 'Editor') {
    return role === 'Owner' || role === 'Editor';
  }

  if (requiredRole === 'Owner') {
    return role === 'Owner';
  }

  return false;
};

/**
 * Returns the list of existing Project IDs that a user is authorized to access
 * either as the canonical project owner or as a TeamMember (Owner/Editor/Viewer).
 *
 * @param {String|ObjectId} userId
 * @returns {Promise<Array>}
 */
const getAuthorizedProjectIds = async (userId) => {
  if (!userId) return [];

  const memberships = await TeamMember.find({
    user: userId,
    role: { $in: ['Owner', 'Editor', 'Viewer'] },
  }).select('project');

  const joinedProjectIds = memberships.map((membership) => membership.project);

  const authorizedProjects = await Project.find({
    $or: [
      { owner: userId },
      { _id: { $in: joinedProjectIds } },
    ],
  }).select('_id');

  return authorizedProjects.map((project) => project._id);
};

module.exports = {
  checkProjectAccess,
  getAuthorizedProjectIds,
};
