const express = require('express');
const router = express.Router();
const { joinWorkspace, getWorkspaceByInviteToken, getWorkspaceInviteLink } = require('../controllers/projectController');
const { protect } = require('../middleware/authMiddleware');

// Get workspace details via invite token
router.get('/invite/:inviteToken', protect, getWorkspaceByInviteToken);

// Join a workspace via invite token
router.post('/join/:inviteToken', protect, joinWorkspace);

// Get workspace invite link for project owners
router.get('/project/:projectId/invite-link', protect, getWorkspaceInviteLink);

module.exports = router;
