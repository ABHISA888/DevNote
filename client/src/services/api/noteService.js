import api from './axios';

/**
 * Normalize query parameters for GET /notes and GET /projects/:projectId/notes.
 * Serializes boolean filters strictly as `'true'` / `'false'` strings and omits empty values.
 */
const buildNoteQueryParams = (filters = {}) => {
  const params = {};

  if (typeof filters.search === 'string' && filters.search.trim()) {
    params.search = filters.search.trim();
  }
  if (typeof filters.projectId === 'string' && filters.projectId.trim()) {
    params.projectId = filters.projectId.trim();
  }
  if (typeof filters.tag === 'string' && filters.tag.trim()) {
    params.tag = filters.tag.trim();
  }
  if (typeof filters.pinned === 'boolean') {
    params.pinned = filters.pinned ? 'true' : 'false';
  }
  if (typeof filters.archived === 'boolean') {
    params.archived = filters.archived ? 'true' : 'false';
  }

  return params;
};

/**
 * Enforce strict boolean `isPinned` parameter without truthiness coercion.
 */
const assertBooleanPin = (isPinned) => {
  if (typeof isPinned !== 'boolean') {
    throw new TypeError(
      `Expected boolean isPinned argument, received ${isPinned === null ? 'null' : typeof isPinned}`
    );
  }
};

export const noteService = {
  // -------------------------------------------------------------------------
  // Project-Scoped Endpoints (/api/projects/:projectId/notes)
  // -------------------------------------------------------------------------

  /**
   * Fetch all notes inside a project.
   * @param {string} projectId
   * @param {Object} [filters]
   * @returns {Promise<{ success: boolean, data: Array<Object> }>}
   */
  getNotes: async (projectId, filters = {}) => {
    const params = buildNoteQueryParams(filters);
    const response = await api.get(`/projects/${projectId}/notes`, { params });
    return response.data;
  },

  /**
   * Fetch a single note scoped to a project.
   * @param {string} projectId
   * @param {string} noteId
   * @returns {Promise<{ success: boolean, data: Object }>}
   */
  getProjectNote: async (projectId, noteId) => {
    const response = await api.get(`/projects/${projectId}/notes/${noteId}`);
    return response.data;
  },

  /**
   * Create a note inside a project.
   * @param {string} projectId
   * @param {{ title?: string, content?: string, tags?: string[], isPinned?: boolean, isArchived?: boolean }} noteData
   * @returns {Promise<{ success: boolean, data: Object }>}
   */
  createNote: async (projectId, noteData) => {
    const response = await api.post(`/projects/${projectId}/notes`, noteData);
    return response.data;
  },

  /**
   * Update an existing project-scoped note.
   * @param {string} projectId
   * @param {string} noteId
   * @param {{ title?: string, content?: string, tags?: string[], isPinned?: boolean, isArchived?: boolean }} noteData
   * @returns {Promise<{ success: boolean, data: Object }>}
   */
  updateNote: async (projectId, noteId, noteData) => {
    const response = await api.patch(`/projects/${projectId}/notes/${noteId}`, noteData);
    return response.data;
  },

  /**
   * Explicitly set pin state for a project-scoped note.
   * @param {string} projectId
   * @param {string} noteId
   * @param {boolean} isPinned
   * @returns {Promise<{ success: boolean, data: Object }>}
   */
  toggleProjectNotePin: async (projectId, noteId, isPinned) => {
    assertBooleanPin(isPinned);
    const response = await api.patch(`/projects/${projectId}/notes/${noteId}/pin`, {
      isPinned,
    });
    return response.data;
  },

  /**
   * Delete a project-scoped note.
   * @param {string} projectId
   * @param {string} noteId
   * @returns {Promise<{ success: boolean, message: string }>}
   */
  deleteNote: async (projectId, noteId) => {
    const response = await api.delete(`/projects/${projectId}/notes/${noteId}`);
    return response.data;
  },

  // -------------------------------------------------------------------------
  // Global Notes Workspace Endpoints (/api/notes)
  // -------------------------------------------------------------------------

  /**
   * Fetch all notes across projects the authenticated user can access.
   * @param {{ search?: string, projectId?: string, tag?: string, pinned?: boolean, archived?: boolean }} [filters]
   * @returns {Promise<{ success: boolean, count: number, data: Array<Object> }>}
   */
  getAllNotes: async (filters = {}) => {
    const params = buildNoteQueryParams(filters);
    const response = await api.get('/notes', { params });
    return response.data;
  },

  /**
   * Create a note linked to a project via global /api/notes.
   * @param {{ project: string, title?: string, content?: string, tags?: string[], isPinned?: boolean, isArchived?: boolean }} noteData
   * @returns {Promise<{ success: boolean, data: Object }>}
   */
  createGlobalNote: async (noteData) => {
    const response = await api.post('/notes', noteData);
    return response.data;
  },

  /**
   * Fetch a single note by ID across authorized projects.
   * @param {string} noteId
   * @returns {Promise<{ success: boolean, data: Object }>}
   */
  getGlobalNote: async (noteId) => {
    const response = await api.get(`/notes/${noteId}`);
    return response.data;
  },

  /**
   * Update a note by ID via global /api/notes/:noteId.
   * @param {string} noteId
   * @param {{ title?: string, content?: string, tags?: string[], isPinned?: boolean, isArchived?: boolean }} noteData
   * @returns {Promise<{ success: boolean, data: Object }>}
   */
  updateGlobalNote: async (noteId, noteData) => {
    const response = await api.patch(`/notes/${noteId}`, noteData);
    return response.data;
  },

  /**
   * Explicitly set pin state for a note via /api/notes/:noteId/pin.
   * @param {string} noteId
   * @param {boolean} isPinned
   * @returns {Promise<{ success: boolean, data: Object }>}
   */
  toggleGlobalNotePin: async (noteId, isPinned) => {
    assertBooleanPin(isPinned);
    const response = await api.patch(`/notes/${noteId}/pin`, {
      isPinned,
    });
    return response.data;
  },

  /**
   * Delete a note by ID via global /api/notes/:noteId.
   * @param {string} noteId
   * @returns {Promise<{ success: boolean, message: string }>}
   */
  deleteGlobalNote: async (noteId) => {
    const response = await api.delete(`/notes/${noteId}`);
    return response.data;
  },
};
