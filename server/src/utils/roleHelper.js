const TeamMember = require('../models/TeamMember');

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

module.exports = {
  checkProjectAccess
};
