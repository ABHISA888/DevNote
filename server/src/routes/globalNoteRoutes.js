const express = require('express');
const router = express.Router();
const {
  getAllNotes,
  createGlobalNote,
  getGlobalNoteById,
  updateGlobalNote,
  togglePinGlobalNote,
  deleteGlobalNote,
} = require('../controllers/noteController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.route('/')
  .get(getAllNotes)
  .post(createGlobalNote);

router.route('/:noteId')
  .get(getGlobalNoteById)
  .patch(updateGlobalNote)
  .delete(deleteGlobalNote);

router.patch('/:noteId/pin', togglePinGlobalNote);

module.exports = router;
