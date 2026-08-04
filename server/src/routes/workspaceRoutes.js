const express = require('express');
const router = express.Router();
const { joinWorkspace, getWorkspaceByInviteToken, getWorkspaceInviteLink } = require('../controllers/projectController');
const { protect, optionalProtect } = require('../middleware/authMiddleware');
const { requireProjectRole } = require('../middleware/projectAccessMiddleware');

// Get workspace details via invite token
router.get('/invite/:inviteToken', optionalProtect, getWorkspaceByInviteToken);

// Join a workspace via invite token
router.post('/join/:inviteToken', protect, joinWorkspace);

// Get workspace invite link for project owners
router.get('/project/:projectId/invite-link', protect, requireProjectRole('Owner'), getWorkspaceInviteLink);

module.exports = router;
