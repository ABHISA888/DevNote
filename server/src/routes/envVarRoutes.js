const express = require('express');
const rateLimit = require('express-rate-limit');
const router = express.Router({ mergeParams: true });
const {
  getEnvVars,
  createEnvVar,
  updateEnvVar,
  deleteEnvVar,
  revealEnvVar,
} = require('../controllers/envVarController');
const { protect } = require('../middleware/authMiddleware');
const { requireProjectRole } = require('../middleware/projectAccessMiddleware');

const revealRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 20,
  message: {
    success: false,
    message: 'Too many secret reveal requests. Please try again later.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

router.use(protect);

router.route('/')
  .get(requireProjectRole('Viewer'), getEnvVars)
  .post(requireProjectRole('Editor'), createEnvVar);

router.route('/:envVarId')
  .patch(requireProjectRole('Editor'), updateEnvVar)
  .delete(requireProjectRole('Editor'), deleteEnvVar);

router.post('/:envVarId/reveal', revealRateLimiter, requireProjectRole('Owner'), revealEnvVar);

module.exports = router;
