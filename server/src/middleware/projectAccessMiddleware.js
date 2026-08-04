const Project = require('../models/Project');
const { checkProjectAccess } = require('../utils/roleHelper');

// Reusable route guard for endpoints whose project id is supplied as a route
// parameter. It centralizes project loading, role validation, and consistent
// 404/403 responses, then exposes the document as req.project.
const requireProjectRole = (requiredRole, paramName = 'projectId') => async (req, res, next) => {
  try {
    const project = await Project.findById(req.params[paramName]);
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    if (!(await checkProjectAccess(project, req.user._id, requiredRole))) {
      return res.status(403).json({
        success: false,
        message: `Access Forbidden: ${requiredRole} access is required for this workspace`,
      });
    }

    req.project = project;
    return next();
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ success: false, message: 'Invalid project ID format' });
    }
    return next(error);
  }
};

module.exports = { requireProjectRole };
