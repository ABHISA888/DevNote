const mongoose = require('mongoose');
const Note = require('../models/Note');
const Project = require('../models/Project');
const { checkProjectAccess, getAuthorizedProjectIds } = require('../utils/roleHelper');

const {
  MAX_NOTE_TITLE_LENGTH,
  MAX_NOTE_CONTENT_LENGTH,
  MAX_NOTE_TAGS,
  MAX_NOTE_TAG_LENGTH,
} = Note.LIMITS;

const ALLOWED_NOTE_UPDATE_FIELDS = ['title', 'content', 'tags', 'isPinned', 'isArchived'];

const isPlainObject = (val) =>
  Boolean(val) && typeof val === 'object' && !Array.isArray(val);

const escapeRegex = (str) => String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Validate and normalize tags array:
 * - Must be an array of strings (trimmed, non-empty, <= MAX_NOTE_TAG_LENGTH)
 * - Case-insensitive deduplication preserving first occurrence
 * - At most MAX_NOTE_TAGS tags
 */
const validateAndNormalizeTags = (rawTags) => {
  if (rawTags === undefined) {
    return { valid: true, tags: undefined };
  }
  if (!Array.isArray(rawTags)) {
    return { valid: false, message: 'Validation Error: tags must be an array of strings.' };
  }

  const seen = new Set();
  const normalized = [];

  for (const item of rawTags) {
    if (typeof item !== 'string') {
      return { valid: false, message: 'Validation Error: each tag must be a string.' };
    }
    const trimmed = item.trim();
    if (!trimmed) continue;
    if (trimmed.length > MAX_NOTE_TAG_LENGTH) {
      return {
        valid: false,
        message: `Validation Error: each tag must be at most ${MAX_NOTE_TAG_LENGTH} characters.`,
      };
    }
    const key = trimmed.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      normalized.push(trimmed);
    }
  }

  if (normalized.length > MAX_NOTE_TAGS) {
    return {
      valid: false,
      message: `Validation Error: notes cannot have more than ${MAX_NOTE_TAGS} tags.`,
    };
  }

  return { valid: true, tags: normalized };
};

/**
 * Validate mutable note fields on create or update payloads.
 */
const validateNoteFields = (body) => {
  if (!isPlainObject(body)) {
    return { valid: false, message: 'Invalid request body.' };
  }

  if (body.title !== undefined) {
    if (typeof body.title !== 'string') {
      return { valid: false, message: 'Validation Error: title must be a string.' };
    }
    if (body.title.trim().length > MAX_NOTE_TITLE_LENGTH) {
      return {
        valid: false,
        message: `Validation Error: title cannot exceed ${MAX_NOTE_TITLE_LENGTH} characters.`,
      };
    }
  }

  if (body.content !== undefined) {
    if (typeof body.content !== 'string') {
      return { valid: false, message: 'Validation Error: content must be a string.' };
    }
    if (body.content.length > MAX_NOTE_CONTENT_LENGTH) {
      return {
        valid: false,
        message: `Validation Error: content cannot exceed ${MAX_NOTE_CONTENT_LENGTH} characters.`,
      };
    }
  }

  if (body.isPinned !== undefined && typeof body.isPinned !== 'boolean') {
    return { valid: false, message: 'Validation Error: isPinned must be a boolean.' };
  }

  if (body.isArchived !== undefined && typeof body.isArchived !== 'boolean') {
    return { valid: false, message: 'Validation Error: isArchived must be a boolean.' };
  }

  const tagResult = validateAndNormalizeTags(body.tags);
  if (!tagResult.valid) {
    return { valid: false, message: tagResult.message };
  }

  return { valid: true, normalizedTags: tagResult.tags };
};

/**
 * Format a Note document for safe API output, preserving all existing fields
 * while falling back `createdBy` to legacy `owner` when absent.
 */
const formatNoteResponse = (noteDoc, extra = {}) => {
  const obj = typeof noteDoc.toObject === 'function' ? noteDoc.toObject() : { ...noteDoc };
  return {
    ...obj,
    createdBy: obj.createdBy || obj.owner || null,
    updatedBy: obj.updatedBy || null,
    ...extra,
  };
};

/**
 * Apply optional search/tag/pinned/archived filters from query string onto a Mongoose filter object.
 */
const applyNoteQueryFilters = (filter, query = {}) => {
  const { search, tag, pinned, archived } = query;

  if (typeof search === 'string' && search.trim()) {
    const safeRegex = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [{ title: safeRegex }, { content: safeRegex }, { tags: safeRegex }];
  }

  if (typeof tag === 'string' && tag.trim()) {
    filter.tags = new RegExp(`^${escapeRegex(tag.trim())}$`, 'i');
  }

  if (pinned === 'true') {
    filter.isPinned = true;
  } else if (pinned === 'false') {
    filter.isPinned = false;
  }

  if (archived === 'true') {
    filter.isArchived = true;
  } else if (archived === 'false') {
    filter.isArchived = { $ne: true };
  }

  return filter;
};

// ---------------------------------------------------------------------------
// Project-Scoped Note Handlers (/api/projects/:projectId/notes)
// ---------------------------------------------------------------------------

// @desc    Get all notes for a specific project
// @route   GET /api/projects/:projectId/notes
// @access  Private (Viewer+)
exports.getNotes = async (req, res, next) => {
  try {
    const project = req.project;
    const filter = applyNoteQueryFilters({ project: project._id }, req.query);

    const [notes, canEdit] = await Promise.all([
      Note.find(filter)
        .populate('createdBy', 'name email')
        .populate('updatedBy', 'name email')
        .sort({ isPinned: -1, updatedAt: -1 }),
      checkProjectAccess(project, req.user._id, 'Editor'),
    ]);

    return res.status(200).json({
      success: true,
      data: notes.map((n) => formatNoteResponse(n, { canEdit })),
    });
  } catch (err) {
    return next(err);
  }
};

// @desc    Create a new note in a project
// @route   POST /api/projects/:projectId/notes
// @access  Private (Editor+)
exports.createNote = async (req, res, next) => {
  try {
    const validation = validateNoteFields(req.body);
    if (!validation.valid) {
      return res.status(400).json({ success: false, message: validation.message });
    }

    const note = await Note.create({
      project: req.project._id,
      title: req.body.title !== undefined ? req.body.title.trim() : '',
      content: req.body.content !== undefined ? req.body.content : '',
      tags: validation.normalizedTags || [],
      isPinned: req.body.isPinned === true,
      isArchived: req.body.isArchived === true,
      owner: req.user._id,
      createdBy: req.user._id,
      updatedBy: req.user._id,
    });

    await note.populate([
      { path: 'createdBy', select: 'name email' },
      { path: 'updatedBy', select: 'name email' },
    ]);

    return res.status(201).json({
      success: true,
      data: formatNoteResponse(note, { canEdit: true }),
    });
  } catch (err) {
    return next(err);
  }
};

// @desc    Get single note belonging to a project
// @route   GET /api/projects/:projectId/notes/:noteId
// @access  Private (Viewer+)
exports.getProjectNoteById = async (req, res, next) => {
  try {
    const { noteId } = req.params;
    if (typeof noteId !== 'string' || !mongoose.Types.ObjectId.isValid(noteId)) {
      return res.status(400).json({ success: false, message: 'Invalid note ID format' });
    }

    const note = await Note.findOne({ _id: noteId, project: req.project._id })
      .populate('createdBy', 'name email')
      .populate('updatedBy', 'name email');

    if (!note) {
      return res.status(404).json({ success: false, message: 'Note not found in this project' });
    }

    const canEdit = await checkProjectAccess(req.project, req.user._id, 'Editor');
    return res.status(200).json({
      success: true,
      data: formatNoteResponse(note, { canEdit }),
    });
  } catch (err) {
    return next(err);
  }
};

// @desc    Update a note belonging to a project
// @route   PATCH /api/projects/:projectId/notes/:noteId
// @access  Private (Editor+)
exports.updateNote = async (req, res, next) => {
  try {
    const { noteId } = req.params;
    if (typeof noteId !== 'string' || !mongoose.Types.ObjectId.isValid(noteId)) {
      return res.status(400).json({ success: false, message: 'Invalid note ID format' });
    }

    const validation = validateNoteFields(req.body);
    if (!validation.valid) {
      return res.status(400).json({ success: false, message: validation.message });
    }

    const note = await Note.findOne({ _id: noteId, project: req.project._id });
    if (!note) {
      return res.status(404).json({ success: false, message: 'Note not found in this project' });
    }

    for (const field of ALLOWED_NOTE_UPDATE_FIELDS) {
      if (Object.prototype.hasOwnProperty.call(req.body, field) && req.body[field] !== undefined) {
        if (field === 'tags') {
          note.tags = validation.normalizedTags;
        } else if (field === 'title') {
          note.title = req.body.title.trim();
        } else {
          note[field] = req.body[field];
        }
      }
    }

    note.updatedBy = req.user._id;
    const updatedNote = await note.save();
    await updatedNote.populate([
      { path: 'createdBy', select: 'name email' },
      { path: 'updatedBy', select: 'name email' },
    ]);

    return res.status(200).json({
      success: true,
      data: formatNoteResponse(updatedNote, { canEdit: true }),
    });
  } catch (err) {
    return next(err);
  }
};

// @desc    Pin or unpin a note belonging to a project
// @route   PATCH /api/projects/:projectId/notes/:noteId/pin
// @access  Private (Editor+)
exports.toggleProjectNotePin = async (req, res, next) => {
  try {
    const { noteId } = req.params;
    if (typeof noteId !== 'string' || !mongoose.Types.ObjectId.isValid(noteId)) {
      return res.status(400).json({ success: false, message: 'Invalid note ID format' });
    }

    if (req.body && req.body.isPinned !== undefined && typeof req.body.isPinned !== 'boolean') {
      return res.status(400).json({ success: false, message: 'Validation Error: isPinned must be a boolean.' });
    }

    const note = await Note.findOne({ _id: noteId, project: req.project._id });
    if (!note) {
      return res.status(404).json({ success: false, message: 'Note not found in this project' });
    }

    note.isPinned =
      req.body && typeof req.body.isPinned === 'boolean' ? req.body.isPinned : !note.isPinned;
    note.updatedBy = req.user._id;

    const updatedNote = await note.save();
    await updatedNote.populate([
      { path: 'createdBy', select: 'name email' },
      { path: 'updatedBy', select: 'name email' },
    ]);

    return res.status(200).json({
      success: true,
      data: formatNoteResponse(updatedNote, { canEdit: true }),
    });
  } catch (err) {
    return next(err);
  }
};

// @desc    Delete a note belonging to a project
// @route   DELETE /api/projects/:projectId/notes/:noteId
// @access  Private (Editor+)
exports.deleteNote = async (req, res, next) => {
  try {
    const { noteId } = req.params;
    if (typeof noteId !== 'string' || !mongoose.Types.ObjectId.isValid(noteId)) {
      return res.status(400).json({ success: false, message: 'Invalid note ID format' });
    }

    const deleted = await Note.findOneAndDelete({ _id: noteId, project: req.project._id });
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Note not found in this project' });
    }

    return res.status(200).json({
      success: true,
      message: 'Note deleted successfully',
    });
  } catch (err) {
    return next(err);
  }
};

// ---------------------------------------------------------------------------
// Global Notes Workspace Handlers (/api/notes)
// ---------------------------------------------------------------------------

// @desc    Get all notes across projects the authenticated user can access
// @route   GET /api/notes
// @access  Private
exports.getAllNotes = async (req, res, next) => {
  try {
    if (!req.user || !req.user._id) {
      return res.status(401).json({
        success: false,
        message: 'Authentication failed. User session not found.',
      });
    }

    let targetProjectIds;
    const { projectId } = req.query;

    if (projectId !== undefined && projectId !== '') {
      if (typeof projectId !== 'string' || !mongoose.Types.ObjectId.isValid(projectId)) {
        return res.status(400).json({ success: false, message: 'Invalid project ID format' });
      }

      const project = await Project.findById(projectId);
      if (!project) {
        return res.status(404).json({ success: false, message: 'Project not found' });
      }

      const hasAccess = await checkProjectAccess(project, req.user._id, 'Viewer');
      if (!hasAccess) {
        return res.status(403).json({
          success: false,
          message: 'Access Forbidden: You do not have permission to view notes for this project',
        });
      }

      targetProjectIds = [project._id];
    } else {
      targetProjectIds = await getAuthorizedProjectIds(req.user._id);
    }

    const filter = applyNoteQueryFilters(
      { project: { $in: targetProjectIds } },
      req.query
    );

    const notes = await Note.find(filter)
      .populate('project', 'name themeColor category status owner')
      .populate('createdBy', 'name email')
      .populate('updatedBy', 'name email')
      .sort({ isPinned: -1, updatedAt: -1 });

    // Resolve `canEdit` per unique project via roleHelper
    const editCache = new Map();
    const formatted = await Promise.all(
      notes.map(async (note) => {
        const proj = note.project;
        const pid = proj?._id ? String(proj._id) : proj ? String(proj) : null;
        let canEdit = false;
        if (pid) {
          if (!editCache.has(pid)) {
            editCache.set(
              pid,
              proj && typeof proj === 'object'
                ? await checkProjectAccess(proj, req.user._id, 'Editor')
                : false
            );
          }
          canEdit = editCache.get(pid);
        }
        return formatNoteResponse(note, { canEdit });
      })
    );

    return res.status(200).json({
      success: true,
      count: formatted.length,
      data: formatted,
    });
  } catch (err) {
    return next(err);
  }
};

// @desc    Create a note linked to an authorized project
// @route   POST /api/notes
// @access  Private (Editor+ on target project)
exports.createGlobalNote = async (req, res, next) => {
  try {
    if (!req.user || !req.user._id) {
      return res.status(401).json({
        success: false,
        message: 'Authentication failed. User session not found.',
      });
    }

    const validation = validateNoteFields(req.body);
    if (!validation.valid) {
      return res.status(400).json({ success: false, message: validation.message });
    }

    const rawProjectId = req.body.project || req.body.projectId;
    if (typeof rawProjectId !== 'string' || !mongoose.Types.ObjectId.isValid(rawProjectId)) {
      return res.status(400).json({
        success: false,
        message: 'A valid project ID is required to create a note.',
      });
    }

    const project = await Project.findById(rawProjectId);
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    const hasAccess = await checkProjectAccess(project, req.user._id, 'Editor');
    if (!hasAccess) {
      return res.status(403).json({
        success: false,
        message: 'Access Forbidden: Editor access is required to create notes in this project',
      });
    }

    const note = await Note.create({
      project: project._id,
      title: req.body.title !== undefined ? req.body.title.trim() : '',
      content: req.body.content !== undefined ? req.body.content : '',
      tags: validation.normalizedTags || [],
      isPinned: req.body.isPinned === true,
      isArchived: req.body.isArchived === true,
      owner: req.user._id,
      createdBy: req.user._id,
      updatedBy: req.user._id,
    });

    await note.populate([
      { path: 'project', select: 'name themeColor category status owner' },
      { path: 'createdBy', select: 'name email' },
      { path: 'updatedBy', select: 'name email' },
    ]);

    return res.status(201).json({
      success: true,
      data: formatNoteResponse(note, { canEdit: true }),
    });
  } catch (err) {
    return next(err);
  }
};

// @desc    Get single note by ID across authorized projects
// @route   GET /api/notes/:noteId
// @access  Private (Viewer+ on note's project)
exports.getGlobalNoteById = async (req, res, next) => {
  try {
    const { noteId } = req.params;
    if (typeof noteId !== 'string' || !mongoose.Types.ObjectId.isValid(noteId)) {
      return res.status(400).json({ success: false, message: 'Invalid note ID format' });
    }

    const note = await Note.findById(noteId)
      .populate('project', 'name themeColor category status owner')
      .populate('createdBy', 'name email')
      .populate('updatedBy', 'name email');

    if (!note) {
      return res.status(404).json({ success: false, message: 'Note not found' });
    }

    if (!note.project) {
      return res.status(404).json({ success: false, message: 'Parent project not found' });
    }

    const canView = await checkProjectAccess(note.project, req.user._id, 'Viewer');
    if (!canView) {
      return res.status(403).json({
        success: false,
        message: 'Access Forbidden: You do not have permission to view this note',
      });
    }

    const canEdit = await checkProjectAccess(note.project, req.user._id, 'Editor');
    return res.status(200).json({
      success: true,
      data: formatNoteResponse(note, { canEdit }),
    });
  } catch (err) {
    return next(err);
  }
};

// @desc    Update a note by ID
// @route   PATCH /api/notes/:noteId
// @access  Private (Editor+ on note's project)
exports.updateGlobalNote = async (req, res, next) => {
  try {
    const { noteId } = req.params;
    if (typeof noteId !== 'string' || !mongoose.Types.ObjectId.isValid(noteId)) {
      return res.status(400).json({ success: false, message: 'Invalid note ID format' });
    }

    const validation = validateNoteFields(req.body);
    if (!validation.valid) {
      return res.status(400).json({ success: false, message: validation.message });
    }

    const note = await Note.findById(noteId).populate('project', 'name themeColor category status owner');
    if (!note) {
      return res.status(404).json({ success: false, message: 'Note not found' });
    }

    if (!note.project) {
      return res.status(404).json({ success: false, message: 'Parent project not found' });
    }

    const hasAccess = await checkProjectAccess(note.project, req.user._id, 'Editor');
    if (!hasAccess) {
      return res.status(403).json({
        success: false,
        message: 'Access Forbidden: Editor access is required to edit this note',
      });
    }

    for (const field of ALLOWED_NOTE_UPDATE_FIELDS) {
      if (Object.prototype.hasOwnProperty.call(req.body, field) && req.body[field] !== undefined) {
        if (field === 'tags') {
          note.tags = validation.normalizedTags;
        } else if (field === 'title') {
          note.title = req.body.title.trim();
        } else {
          note[field] = req.body[field];
        }
      }
    }

    note.updatedBy = req.user._id;
    const updatedNote = await note.save();
    await updatedNote.populate([
      { path: 'project', select: 'name themeColor category status owner' },
      { path: 'createdBy', select: 'name email' },
      { path: 'updatedBy', select: 'name email' },
    ]);

    return res.status(200).json({
      success: true,
      data: formatNoteResponse(updatedNote, { canEdit: true }),
    });
  } catch (err) {
    return next(err);
  }
};

// @desc    Pin or unpin a note by ID
// @route   PATCH /api/notes/:noteId/pin
// @access  Private (Editor+ on note's project)
exports.togglePinGlobalNote = async (req, res, next) => {
  try {
    const { noteId } = req.params;
    if (typeof noteId !== 'string' || !mongoose.Types.ObjectId.isValid(noteId)) {
      return res.status(400).json({ success: false, message: 'Invalid note ID format' });
    }

    if (req.body && req.body.isPinned !== undefined && typeof req.body.isPinned !== 'boolean') {
      return res.status(400).json({ success: false, message: 'Validation Error: isPinned must be a boolean.' });
    }

    const note = await Note.findById(noteId).populate('project', 'name themeColor category status owner');
    if (!note) {
      return res.status(404).json({ success: false, message: 'Note not found' });
    }

    if (!note.project) {
      return res.status(404).json({ success: false, message: 'Parent project not found' });
    }

    const hasAccess = await checkProjectAccess(note.project, req.user._id, 'Editor');
    if (!hasAccess) {
      return res.status(403).json({
        success: false,
        message: 'Access Forbidden: Editor access is required to pin this note',
      });
    }

    note.isPinned =
      req.body && typeof req.body.isPinned === 'boolean' ? req.body.isPinned : !note.isPinned;
    note.updatedBy = req.user._id;

    const updatedNote = await note.save();
    await updatedNote.populate([
      { path: 'project', select: 'name themeColor category status owner' },
      { path: 'createdBy', select: 'name email' },
      { path: 'updatedBy', select: 'name email' },
    ]);

    return res.status(200).json({
      success: true,
      data: formatNoteResponse(updatedNote, { canEdit: true }),
    });
  } catch (err) {
    return next(err);
  }
};

// @desc    Delete a note by ID
// @route   DELETE /api/notes/:noteId
// @access  Private (Editor+ on note's project)
exports.deleteGlobalNote = async (req, res, next) => {
  try {
    const { noteId } = req.params;
    if (typeof noteId !== 'string' || !mongoose.Types.ObjectId.isValid(noteId)) {
      return res.status(400).json({ success: false, message: 'Invalid note ID format' });
    }

    const note = await Note.findById(noteId).populate('project');
    if (!note) {
      return res.status(404).json({ success: false, message: 'Note not found' });
    }

    if (!note.project) {
      return res.status(404).json({ success: false, message: 'Parent project not found' });
    }

    const hasAccess = await checkProjectAccess(note.project, req.user._id, 'Editor');
    if (!hasAccess) {
      return res.status(403).json({
        success: false,
        message: 'Access Forbidden: Editor access is required to delete this note',
      });
    }

    await Note.deleteOne({ _id: note._id });

    return res.status(200).json({
      success: true,
      message: 'Note deleted successfully',
    });
  } catch (err) {
    return next(err);
  }
};
