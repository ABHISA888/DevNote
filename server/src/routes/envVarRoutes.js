const express = require('express');
const router = express.Router({ mergeParams: true });
const {
  getEnvVars,
  createEnvVar,
  updateEnvVar,
  deleteEnvVar
} = require('../controllers/envVarController');
const { protect } = require('../middleware/authMiddleware');
const { requireProjectRole } = require('../middleware/projectAccessMiddleware');

router.use(protect);

router.route('/')
  .get(requireProjectRole('Viewer'), getEnvVars)
  .post(requireProjectRole('Editor'), createEnvVar);

router.route('/:envVarId')
  .patch(updateEnvVar)
  .delete(deleteEnvVar);

module.exports = router;
