const express = require('express');
const router = express.Router({ mergeParams: true });
const {
  getNotes,
  createNote,
  updateNote,
  deleteNote
} = require('../controllers/noteController');
const { protect } = require('../middleware/authMiddleware');
const { requireProjectRole } = require('../middleware/projectAccessMiddleware');

router.use(protect);

router.route('/')
  .get(requireProjectRole('Viewer'), getNotes)
  .post(requireProjectRole('Editor'), createNote);

router.route('/:noteId')
  .patch(updateNote)
  .delete(deleteNote);

module.exports = router;
