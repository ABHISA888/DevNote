const express = require('express');
const router = express.Router();
const {
  createProject,
  getProjects,
  getProjectById,
  updateProject,
  deleteProject,
  pinProject,
  favoriteProject,
  getGithubRepoInfo,
  getProjectReadme
} = require('../controllers/projectController');
const {
  searchGithubUsers,
  getTeam,
  inviteTeamMember,
  updateTeamMemberRole,
  removeTeamMember
} = require('../controllers/teamController');
const { protect } = require('../middleware/authMiddleware');
const { requireProjectRole } = require('../middleware/projectAccessMiddleware');
// 🎓 TEACHING MOMENT: Route Protection middleware
// By mounting `protect` as a router-level middleware, we guarantee that all routes
// defined in this file require a valid JWT token.
router.use(protect);

// Project Invitation Routes - moved to workspaceRoutes

// GitHub user search proxy (before parameterised routes)
router.get('/github/search', searchGithubUsers);
router.get('/github/repo', getGithubRepoInfo);

router.post('/', createProject);
router.get('/', getProjects);
router.get('/:id', requireProjectRole('Viewer', 'id'), getProjectById);
router.get('/:id/readme', requireProjectRole('Viewer', 'id'), getProjectReadme);
router.put('/:id', requireProjectRole('Editor', 'id'), updateProject);
router.delete('/:id', requireProjectRole('Owner', 'id'), deleteProject);
router.patch('/:id/pin', requireProjectRole('Editor', 'id'), pinProject);
router.patch('/:id/favorite', requireProjectRole('Editor', 'id'), favoriteProject);

// Project team member routes
router.get('/:projectId/team', requireProjectRole('Viewer'), getTeam);
router.post('/:projectId/team', requireProjectRole('Owner'), inviteTeamMember);
router.put('/:projectId/team/:memberId', requireProjectRole('Owner'), updateTeamMemberRole);
router.delete('/:projectId/team/:memberId', requireProjectRole('Owner'), removeTeamMember);

module.exports = router;
