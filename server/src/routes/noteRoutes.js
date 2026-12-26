const express = require('express');
const router = express.Router({ mergeParams: true });
const {
  getNotes,
  createNote,
  getProjectNoteById,
  updateNote,
  toggleProjectNotePin,
  deleteNote,
} = require('../controllers/noteController');
const { protect } = require('../middleware/authMiddleware');
const { requireProjectRole } = require('../middleware/projectAccessMiddleware');

router.use(protect);

router.route('/')
  .get(requireProjectRole('Viewer'), getNotes)
  .post(requireProjectRole('Editor'), createNote);

router.route('/:noteId')
  .get(requireProjectRole('Viewer'), getProjectNoteById)
  .patch(requireProjectRole('Editor'), updateNote)
  .delete(requireProjectRole('Editor'), deleteNote);

router.patch('/:noteId/pin', requireProjectRole('Editor'), toggleProjectNotePin);

module.exports = router;
