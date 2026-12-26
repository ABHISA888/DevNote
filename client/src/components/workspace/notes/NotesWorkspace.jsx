import { forwardRef, useCallback, useEffect, useImperativeHandle, useMemo, useState } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import {
  AlertTriangle,
  Archive,
  FileText,
  Folder,
  Lock,
  PanelLeft,
  Pin,
  Plus,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../../context/AuthContext';
import { noteService } from '../../../services/api/noteService';
import { projectService } from '../../../services/api/projectService';
import ErrorState from '../../common/ErrorState';
import { DN_EASE, modalBackdropVariants, modalPanelVariants } from '../../motion';
import NotesList from './NotesList';
import NoteEditor from './NoteEditor';
import DeleteNoteModal from './DeleteNoteModal';
import { useNoteAutosave } from './useNoteAutosave';
import { resolveProjectOwnerId } from './noteUtils';

/**
 * Shared Stage 3 NotesWorkspace supporting both:
 * - Project Mode (`{ project, canEdit }`)
 * - Global Mode (no `project` prop; uses server-resolved `note.canEdit` + authorized project roles)
 *
 * Exposes imperative guard API (`ref.current.{ hasPendingChanges, flushAll, getPendingNotes, discardAllPending }`)
 * and reactive `onPendingStateChange` callback for Stage 4 SPA navigation / tab guards.
 */
const NotesWorkspace = forwardRef(function NotesWorkspace(
  { project = null, canEdit = true, onPendingStateChange },
  ref
) {
  const { user } = useAuth();
  const currentUserId = user?._id || user?.id || '';
  const projectId = project?._id || project?.id || null;
  const isGlobal = !projectId;

  const [notes, setNotes] = useState([]);
  const [projects, setProjects] = useState(project ? [project] : []);
  const [editableProjectIds, setEditableProjectIds] = useState(() => new Set());
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);

  const [activeNoteId, setActiveNoteId] = useState(null);
  const [draftsByNote, setDraftsByNote] = useState({});

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [projectFilter, setProjectFilter] = useState('All');
  const [tagFilter, setTagFilter] = useState('All');
  const [pinnedOnly, setPinnedOnly] = useState(false);
  const [archiveFilter, setArchiveFilter] = useState('active');

  // Global Note Creation Target Project
  const [createTargetProjectId, setCreateTargetProjectId] = useState(projectId || '');
  const [isCreating, setIsCreating] = useState(false);
  const [isPinning, setIsPinning] = useState(false);
  const [isArchiving, setIsArchiving] = useState(false);

  // Delete & Switch-Conflict Modals + Mobile List Drawer
  const [noteToDelete, setNoteToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [pendingSwitchNote, setPendingSwitchNote] = useState(null);
  const [isMobileListOpen, setIsMobileListOpen] = useState(false);

  // Persistence callback wired to `useNoteAutosave`
  const persistNoteFn = useCallback(
    async (noteId, payload) => {
      const res = projectId
        ? await noteService.updateNote(projectId, noteId, payload)
        : await noteService.updateGlobalNote(noteId, payload);
      return res?.data;
    },
    [projectId]
  );

  // Sync confirmed server metadata back into `notes` without overwriting newer local drafts
  const handleSavedNote = useCallback((noteId, serverNote, isLatest) => {
    if (!serverNote) return;
    setNotes((prev) =>
      prev.map((item) => {
        if ((item._id || item.id) !== noteId) return item;
        if (isLatest) {
          return { ...item, ...serverNote };
        }
        return {
          ...item,
          updatedAt: serverNote.updatedAt || item.updatedAt,
          updatedBy: serverNote.updatedBy || item.updatedBy,
        };
      })
    );
    if (isLatest) {
      setDraftsByNote((prev) => {
        const next = { ...prev };
        delete next[noteId];
        return next;
      });
    }
  }, []);

  const {
    statuses: saveStatuses,
    initNote,
    queueEdit,
    saveNow,
    flushNote,
    flushAll,
    discardDraft,
    removeNote,
    hasPendingChanges,
    getPendingNotes,
  } = useNoteAutosave({
    persistFn: persistNoteFn,
    onSavedNote: handleSavedNote,
  });

  const buildPendingNotesSummary = useCallback(() => {
    const rawPending = getPendingNotes();
    const noteMap = new Map(notes.map((n) => [String(n._id || n.id), n]));
    return rawPending.map((item) => {
      const match = noteMap.get(String(item.noteId));
      return {
        ...item,
        title: item.draft?.title || match?.title || 'Untitled Note',
      };
    });
  }, [getPendingNotes, notes]);

  const discardAllPending = useCallback(() => {
    const rawPending = getPendingNotes();
    const noteMap = new Map(notes.map((n) => [String(n._id || n.id), n]));
    const discardedIds = [];
    const skippedInFlightIds = [];

    rawPending.forEach(({ noteId }) => {
      const idStr = String(noteId);
      const serverRecord = noteMap.get(idStr);
      const didDiscard = discardDraft(noteId, serverRecord || {});
      if (didDiscard) {
        discardedIds.push(idStr);
      } else {
        skippedInFlightIds.push(idStr);
      }
    });

    if (discardedIds.length > 0) {
      setDraftsByNote((prev) => {
        const next = { ...prev };
        discardedIds.forEach((id) => {
          delete next[id];
        });
        return next;
      });
    }

    return { discardedIds, skippedInFlightIds };
  }, [getPendingNotes, notes, discardDraft]);

  useImperativeHandle(
    ref,
    () => ({
      hasPendingChanges: () => hasPendingChanges(),
      flushAll: (opts) => flushAll(opts),
      getPendingNotes: () => buildPendingNotesSummary(),
      discardAllPending,
    }),
    [hasPendingChanges, flushAll, buildPendingNotesSummary, discardAllPending]
  );

  // Notify parent page/workspace container (Stage 4 SPA navigation / tab guards)
  useEffect(() => {
    if (!onPendingStateChange) return;
    const pendingNotes = buildPendingNotesSummary();
    onPendingStateChange({
      hasPendingChanges: pendingNotes.length > 0 || hasPendingChanges(),
      pendingCount: pendingNotes.length,
      pendingNotes,
    });
  }, [onPendingStateChange, saveStatuses, buildPendingNotesSummary, hasPendingChanges]);

  // Load workspace notes (and authorized projects/permissions in global mode)
  const fetchWorkspaceData = useCallback(async () => {
    setLoading(true);
    setLoadError(null);

    try {
      if (projectId) {
        const res = await noteService.getNotes(projectId);
        const list = res?.data || [];
        setNotes(list);
        setProjects(project ? [project] : []);
        list.forEach((n) =>
          initNote(
            n._id || n.id,
            { title: n.title, content: n.content, tags: n.tags },
            n.updatedAt
          )
        );
        setActiveNoteId((prev) => {
          if (prev && list.some((n) => (n._id || n.id) === prev)) return prev;
          const preferred = list.find((n) => !n.isArchived) || list[0];
          return preferred?._id || preferred?.id || null;
        });
      } else {
        const [notesRes, projectsRes] = await Promise.all([
          noteService.getAllNotes(),
          projectService.getProjects().catch(() => ({ data: [] })),
        ]);
        const list = notesRes?.data || [];
        const projList = projectsRes?.data || projectsRes?.projects || [];

        // Determine which projects allow Editor+ creation without assuming all are editable
        const editSet = new Set();
        const unresolvedProjects = [];

        list.forEach((n) => {
          const pid = n.project?._id || n.project?.id || (typeof n.project === 'string' ? n.project : null);
          if (pid && n.canEdit === true) editSet.add(String(pid));
        });

        projList.forEach((p) => {
          const pid = String(p._id || p.id || '');
          if (!pid) return;
          const ownerId = resolveProjectOwnerId(p);
          if (currentUserId && ownerId && ownerId === String(currentUserId)) {
            editSet.add(pid);
          } else if (!editSet.has(pid)) {
            const hasNoteSayingViewer = list.some((n) => {
              const npid = n.project?._id || n.project?.id || n.project;
              return String(npid || '') === pid && n.canEdit === false;
            });
            if (!hasNoteSayingViewer) {
              unresolvedProjects.push(p);
            }
          }
        });

        if (unresolvedProjects.length > 0 && currentUserId) {
          const teamChecks = await Promise.allSettled(
            unresolvedProjects.map(async (p) => {
              const pid = String(p._id || p.id);
              const teamRes = await projectService.getTeam(pid);
              const members = teamRes?.data || teamRes?.members || [];
              const me = members.find((m) => {
                const uid = m.user?._id ? String(m.user._id) : m.user ? String(m.user) : '';
                return uid === String(currentUserId);
              });
              return { pid, canEditRole: me?.role === 'Owner' || me?.role === 'Editor' };
            })
          );
          teamChecks.forEach((r) => {
            if (r.status === 'fulfilled' && r.value.canEditRole) {
              editSet.add(r.value.pid);
            }
          });
        }

        setNotes(list);
        setProjects(projList);
        setEditableProjectIds(editSet);

        list.forEach((n) =>
          initNote(
            n._id || n.id,
            { title: n.title, content: n.content, tags: n.tags },
            n.updatedAt
          )
        );
        setActiveNoteId((prev) => {
          if (prev && list.some((n) => (n._id || n.id) === prev)) return prev;
          const preferred = list.find((n) => !n.isArchived) || list[0];
          return preferred?._id || preferred?.id || null;
        });
      }
    } catch (err) {
      console.error('Failed to load notes workspace:', err);
      const msg = err?.response?.data?.message || 'Failed to load notes from the server.';
      setLoadError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, [projectId, project, currentUserId, initNote]);

  useEffect(() => {
    fetchWorkspaceData();
  }, [fetchWorkspaceData]);

  // Warn before browser tab close/reload if any note has unsaved changes or an active/failed save
  useEffect(() => {
    const handleBeforeUnload = (e) => {
      if (hasPendingChanges()) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [hasPendingChanges, saveStatuses]);

  // Close mobile drawer on Escape
  useEffect(() => {
    if (!isMobileListOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setIsMobileListOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isMobileListOpen]);

  const editableProjects = useMemo(() => {
    if (!isGlobal) return project ? [project] : [];
    return projects.filter((p) => editableProjectIds.has(String(p._id || p.id || '')));
  }, [isGlobal, project, projects, editableProjectIds]);

  // Keep global New Note selector pointed at an actually editable project
  useEffect(() => {
    if (!isGlobal) {
      setCreateTargetProjectId(projectId || '');
      return;
    }
    if (
      projectFilter !== 'All' &&
      editableProjectIds.has(String(projectFilter))
    ) {
      setCreateTargetProjectId(String(projectFilter));
      return;
    }
    setCreateTargetProjectId((prev) => {
      if (prev && editableProjectIds.has(String(prev))) return prev;
      const first = editableProjects[0];
      return first ? String(first._id || first.id) : '';
    });
  }, [isGlobal, projectId, projectFilter, editableProjectIds, editableProjects]);

  const tagOptions = useMemo(() => {
    const unique = new Set();
    notes.forEach((n) => {
      if (Array.isArray(n.tags)) {
        n.tags.forEach((t) => {
          const clean = String(t || '').trim();
          if (clean) unique.add(clean);
        });
      }
    });
    return Array.from(unique).sort((a, b) => a.localeCompare(b));
  }, [notes]);

  const filteredNotes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return notes
      .filter((n) => {
        if (isGlobal) {
          if (archiveFilter === 'active' && n.isArchived) return false;
          if (archiveFilter === 'archived' && !n.isArchived) return false;
        }

        if (pinnedOnly && !n.isPinned) return false;

        if (isGlobal && projectFilter !== 'All') {
          const npid = n.project?._id || n.project?.id || n.project;
          if (String(npid || '') !== String(projectFilter)) return false;
        }

        if (tagFilter !== 'All') {
          const hasTag =
            Array.isArray(n.tags) &&
            n.tags.some((t) => String(t).toLowerCase() === tagFilter.toLowerCase());
          if (!hasTag) return false;
        }

        if (q) {
          const nid = n._id || n.id;
          const draft = draftsByNote[nid];
          const title = (draft?.title ?? n.title ?? '').toLowerCase();
          const content = (draft?.content ?? n.content ?? '').toLowerCase();
          const tagsStr = (draft?.tags ?? n.tags ?? []).join(' ').toLowerCase();
          const projStr = (n.project?.name || '').toLowerCase();
          if (
            !title.includes(q) &&
            !content.includes(q) &&
            !tagsStr.includes(q) &&
            !projStr.includes(q)
          ) {
            return false;
          }
        }

        return true;
      })
      .sort((a, b) => {
        if (Boolean(b.isPinned) !== Boolean(a.isPinned)) {
          return b.isPinned ? 1 : -1;
        }
        return (
          new Date(b.updatedAt || b.createdAt || 0).getTime() -
          new Date(a.updatedAt || a.createdAt || 0).getTime()
        );
      });
  }, [notes, draftsByNote, searchQuery, projectFilter, tagFilter, pinnedOnly, archiveFilter, isGlobal]);

  const hasActiveFilters = Boolean(
    searchQuery.trim() ||
      tagFilter !== 'All' ||
      pinnedOnly ||
      (isGlobal && (projectFilter !== 'All' || archiveFilter !== 'active'))
  );

  const activeNote = useMemo(
    () => notes.find((n) => (n._id || n.id) === activeNoteId) || null,
    [notes, activeNoteId]
  );

  const canEditNote = useCallback(
    (targetNote) => {
      if (!targetNote) return false;
      if (!isGlobal) return Boolean(canEdit);
      if (typeof targetNote.canEdit === 'boolean') return targetNote.canEdit;
      const pid = targetNote.project?._id || targetNote.project?.id || targetNote.project;
      return editableProjectIds.has(String(pid || ''));
    },
    [isGlobal, canEdit, editableProjectIds]
  );

  const activeNoteCanEdit = useMemo(
    () => canEditNote(activeNote),
    [activeNote, canEditNote]
  );

  const activeProjectName = useMemo(() => {
    if (!activeNote) return project?.name || '';
    return activeNote.project?.name || project?.name || '';
  }, [activeNote, project?.name]);

  const activeSaveInfo = saveStatuses[activeNoteId] || {
    status: 'saved',
    error: null,
    lastSavedAt: activeNote?.updatedAt || null,
  };

  // Actions
  const handleSelectNote = async (targetNote) => {
    const nextId = targetNote?._id || targetNote?.id;
    if (!nextId) return;

    if (nextId === activeNoteId) {
      setIsMobileListOpen(false);
      return;
    }

    if (activeNoteId && activeNoteCanEdit && hasPendingChanges(activeNoteId)) {
      const ok = await flushNote(activeNoteId);
      if (!ok) {
        setPendingSwitchNote(targetNote);
        return;
      }
    }

    setActiveNoteId(nextId);
    setIsMobileListOpen(false);
  };

  const handleRetryAndSwitch = async () => {
    if (!pendingSwitchNote || !activeNoteId) return;
    const ok = await flushNote(activeNoteId);
    if (ok) {
      const nextId = pendingSwitchNote._id || pendingSwitchNote.id;
      setPendingSwitchNote(null);
      setActiveNoteId(nextId);
      setIsMobileListOpen(false);
    }
  };

  const handleDiscardAndSwitch = () => {
    if (!pendingSwitchNote) return;
    if (activeNote) {
      const activeId = activeNote._id || activeNote.id;
      const didDiscard = discardDraft(activeId, activeNote);
      if (!didDiscard) {
        toast.error('Cannot discard while a save request is still in flight.');
        return;
      }
      setDraftsByNote((prev) => {
        const next = { ...prev };
        delete next[activeId];
        return next;
      });
    }
    const nextId = pendingSwitchNote._id || pendingSwitchNote.id;
    setPendingSwitchNote(null);
    setActiveNoteId(nextId);
    setIsMobileListOpen(false);
  };

  const handleCreateNote = async () => {
    if (isCreating) return;
    if (!isGlobal && !canEdit) return;
    if (isGlobal && !createTargetProjectId) {
      toast.error('No editable project selected to create a note.');
      return;
    }

    // Flush active note first so creating a new note never leaves stale edits dangling
    if (activeNoteId && activeNoteCanEdit && hasPendingChanges(activeNoteId)) {
      const ok = await flushNote(activeNoteId);
      if (!ok) {
        toast.error('Save or retry the current note before creating a new one.');
        return;
      }
    }

    setIsCreating(true);
    try {
      const payload = { title: 'Untitled Note', content: '', tags: [] };
      const res = projectId
        ? await noteService.createNote(projectId, payload)
        : await noteService.createGlobalNote({
            ...payload,
            project: createTargetProjectId,
          });

      const created = res?.data;
      if (created) {
        const cid = created._id || created.id;
        initNote(
          cid,
          { title: created.title, content: created.content, tags: created.tags },
          created.updatedAt
        );
        setNotes((prev) => [created, ...prev]);
        setActiveNoteId(cid);
        setIsMobileListOpen(false);
        toast.success('Note created');
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to create note.');
    } finally {
      setIsCreating(false);
    }
  };

  const handleDraftChange = useCallback(
    (noteId, nextDraft) => {
      setDraftsByNote((prev) => ({ ...prev, [noteId]: nextDraft }));
      queueEdit(noteId, nextDraft);
    },
    [queueEdit]
  );

  const handleTogglePin = async (note, nextPinned) => {
    if (isPinning || !note) return;
    const id = note._id || note.id;
    if (!canEditNote(note)) return;

    setIsPinning(true);
    try {
      const res = projectId
        ? await noteService.toggleProjectNotePin(projectId, id, Boolean(nextPinned))
        : await noteService.toggleGlobalNotePin(id, Boolean(nextPinned));
      const updated = res?.data;
      if (updated) {
        setNotes((prev) =>
          prev.map((item) =>
            (item._id || item.id) === id
              ? {
                  ...item,
                  isPinned: updated.isPinned,
                  updatedAt: updated.updatedAt || item.updatedAt,
                  updatedBy: updated.updatedBy || item.updatedBy,
                }
              : item
          )
        );
        toast.success(updated.isPinned ? 'Note pinned' : 'Note unpinned');
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to update pin state.');
    } finally {
      setIsPinning(false);
    }
  };

  const handleToggleArchive = async (note, nextArchived) => {
    if (!isGlobal || isArchiving || !note) return;
    const id = note._id || note.id;
    if (!canEditNote(note)) return;

    setIsArchiving(true);
    try {
      const res = await noteService.updateGlobalNote(id, {
        isArchived: Boolean(nextArchived),
      });
      const updated = res?.data;
      if (updated) {
        setNotes((prev) =>
          prev.map((item) =>
            (item._id || item.id) === id
              ? {
                  ...item,
                  isArchived: Boolean(updated.isArchived),
                  updatedAt: updated.updatedAt || item.updatedAt,
                  updatedBy: updated.updatedBy || item.updatedBy,
                }
              : item
          )
        );
        toast.success(updated.isArchived ? 'Note archived' : 'Note restored');
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to update archive state.');
    } finally {
      setIsArchiving(false);
    }
  };

  const handleConfirmDelete = async (noteId) => {
    if (!noteId || isDeleting) return;
    setIsDeleting(true);
    try {
      if (projectId) {
        await noteService.deleteNote(projectId, noteId);
      } else {
        await noteService.deleteGlobalNote(noteId);
      }
      removeNote(noteId);
      setDraftsByNote((prev) => {
        const next = { ...prev };
        delete next[noteId];
        return next;
      });
      setNotes((prev) => {
        const remaining = prev.filter((n) => (n._id || n.id) !== noteId);
        if (activeNoteId === noteId) {
          setActiveNoteId(remaining[0]?._id || remaining[0]?.id || null);
        }
        return remaining;
      });
      setNoteToDelete(null);
      toast.success('Note deleted');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to delete note.');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleClearFilters = () => {
    setSearchQuery('');
    setProjectFilter('All');
    setTagFilter('All');
    setPinnedOnly(false);
    if (isGlobal) setArchiveFilter('active');
  };

  const canCreateInCurrentMode = isGlobal
    ? editableProjects.length > 0 && Boolean(createTargetProjectId)
    : Boolean(canEdit);

  const renderSidebarContent = () => (
    <div className="flex h-full flex-col gap-3 p-3.5">
      {/* Sidebar Header + New Note Action */}
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold tracking-tight text-[var(--dn-text-primary)]">
            {isGlobal ? 'Notes Library' : 'Project Notes'}
          </h2>
          <p className="font-mono text-[10px] text-[var(--dn-text-muted)]">
            {filteredNotes.length === notes.length
              ? `${notes.length} ${notes.length === 1 ? 'note' : 'notes'}`
              : `${filteredNotes.length} of ${notes.length}`}
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          {canCreateInCurrentMode ? (
            <button
              type="button"
              disabled={isCreating}
              onClick={handleCreateNote}
              aria-label="Create new note"
              className="inline-flex h-8 items-center gap-1 rounded-[var(--dn-radius-md)] bg-[var(--dn-brand-primary-btn)] px-2.5 text-xs font-semibold text-[var(--dn-brand-primary-fg)] transition-colors hover:bg-[var(--dn-brand-primary-hover)] disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
            >
              <Plus size={13} aria-hidden="true" />
              <span>{isCreating ? 'Creating...' : 'New'}</span>
            </button>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-[var(--dn-radius-md)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] px-2 py-1 font-mono text-[10px] text-[var(--dn-text-muted)]">
              <Lock size={10} aria-hidden="true" />
              <span>View only</span>
            </span>
          )}

          {isMobileListOpen && (
            <button
              type="button"
              onClick={() => setIsMobileListOpen(false)}
              aria-label="Close notes drawer"
              className="inline-flex h-8 w-8 items-center justify-center rounded-[var(--dn-radius-md)] text-[var(--dn-text-muted)] hover:bg-[var(--dn-bg-elevated)] hover:text-[var(--dn-text-primary)] md:hidden"
            >
              <X size={16} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Global Mode: Project Selector for New Notes or Editable Hint */}
      {isGlobal && !loading && (
        editableProjects.length > 0 ? (
          <div className="flex items-center gap-1.5 rounded-[var(--dn-radius-md)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] px-2.5 py-1.5">
            <Folder
              size={12}
              aria-hidden="true"
              className="shrink-0 text-[var(--dn-brand-primary-text)]"
            />
            <label htmlFor="notes-create-project-select" className="sr-only">
              Target project for new notes
            </label>
            <select
              id="notes-create-project-select"
              value={createTargetProjectId}
              onChange={(e) => setCreateTargetProjectId(e.target.value)}
              className="w-full truncate bg-transparent text-[11px] font-medium text-[var(--dn-text-primary)] outline-none"
            >
              {editableProjects.map((p) => {
                const pid = String(p._id || p.id);
                return (
                  <option key={pid} value={pid}>
                    New in: {p.name}
                  </option>
                );
              })}
            </select>
          </div>
        ) : (
          <div className="rounded-[var(--dn-radius-md)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] px-3 py-2 text-[11px] leading-relaxed text-[var(--dn-text-muted)]">
            No editable projects available. Owner or Editor permission is required to create notes.
          </div>
        )
      )}

      {/* Search Input */}
      <div className="relative">
        <Search
          size={13}
          aria-hidden="true"
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--dn-text-muted)]"
        />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          aria-label="Search notes"
          placeholder="Search title, markdown, tags..."
          className="h-9 w-full rounded-[var(--dn-radius-md)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] pl-8 pr-8 text-xs text-[var(--dn-text-primary)] placeholder:text-[var(--dn-text-muted)] outline-none transition-colors focus:border-[var(--dn-border-focus)]"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            aria-label="Clear search"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-[var(--dn-text-muted)] hover:text-[var(--dn-text-primary)]"
          >
            <X size={12} aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Filters Row: Project (global) + Tag + Pinned + Archive (global) */}
      <div className="flex flex-wrap items-center gap-1.5">
        {isGlobal && projects.length > 0 && (
          <select
            aria-label="Filter notes by project"
            value={projectFilter}
            onChange={(e) => setProjectFilter(e.target.value)}
            className="h-7 min-w-[104px] flex-1 rounded-[var(--dn-radius-sm)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] px-2 text-[11px] font-medium text-[var(--dn-text-primary)] outline-none focus:border-[var(--dn-border-focus)]"
          >
            <option value="All">All Projects</option>
            {projects.map((p) => {
              const pid = String(p._id || p.id);
              return (
                <option key={pid} value={pid}>
                  {p.name}
                </option>
              );
            })}
          </select>
        )}

        <select
          aria-label="Filter notes by tag"
          value={tagFilter}
          onChange={(e) => setTagFilter(e.target.value)}
          className={`h-7 ${isGlobal ? 'min-w-[96px]' : 'min-w-0'} flex-1 rounded-[var(--dn-radius-sm)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] px-2 text-[11px] font-medium text-[var(--dn-text-primary)] outline-none focus:border-[var(--dn-border-focus)]`}
        >
          <option value="All">All Tags</option>
          {tagOptions.map((t) => (
            <option key={t} value={t}>
              #{t}
            </option>
          ))}
        </select>

        <button
          type="button"
          aria-pressed={pinnedOnly}
          onClick={() => setPinnedOnly((p) => !p)}
          title="Filter pinned notes"
          className={`inline-flex h-7 items-center gap-1 rounded-[var(--dn-radius-sm)] border px-2 font-mono text-[10px] font-medium transition-colors ${
            pinnedOnly
              ? 'border-[var(--dn-brand-primary)]/40 bg-[var(--dn-brand-primary-subtle)] text-[var(--dn-brand-primary-text)]'
              : 'border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] text-[var(--dn-text-secondary)] hover:text-[var(--dn-text-primary)]'
          }`}
        >
          <Pin size={10} aria-hidden="true" />
          <span>Pinned</span>
        </button>

        {isGlobal && (
          <div className="inline-flex h-7 items-center gap-1 rounded-[var(--dn-radius-sm)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] px-1.5">
            <Archive size={10} className="shrink-0 text-[var(--dn-text-muted)]" aria-hidden="true" />
            <select
              aria-label="Filter archived notes"
              value={archiveFilter}
              onChange={(e) => setArchiveFilter(e.target.value)}
              className="bg-transparent text-[11px] font-medium text-[var(--dn-text-primary)] outline-none"
            >
              <option value="active">Active</option>
              <option value="archived">Archived</option>
              <option value="all">All Statuses</option>
            </select>
          </div>
        )}

        {hasActiveFilters && (
          <button
            type="button"
            onClick={handleClearFilters}
            aria-label="Reset note filters"
            title="Reset filters"
            className="inline-flex h-7 items-center justify-center rounded-[var(--dn-radius-sm)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] px-2 text-[var(--dn-text-muted)] hover:text-[var(--dn-text-primary)]"
          >
            <RotateCcw size={11} aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Grouped Notes List */}
      <NotesList
        notes={filteredNotes}
        activeNoteId={activeNoteId}
        onSelectNote={handleSelectNote}
        loading={loading}
        showProject={isGlobal}
        hasActiveFilters={hasActiveFilters}
        canEdit={canCreateInCurrentMode}
        onCreateNote={canCreateInCurrentMode ? handleCreateNote : undefined}
        onClearFilters={handleClearFilters}
      />
    </div>
  );

  if (loadError && notes.length === 0) {
    return (
      <ErrorState
        title="Unable to Load Notes"
        message={loadError}
        onRetry={fetchWorkspaceData}
      />
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative flex h-[calc(100vh-148px)] min-h-[540px] w-full overflow-hidden rounded-[var(--dn-radius-xl)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] shadow-[var(--dn-shadow-xs)]">
        {/* Desktop / Tablet Persistent Sidebar */}
        <aside
          aria-label="Notes library"
          className="hidden w-72 shrink-0 flex-col border-r border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] md:flex xl:w-80"
        >
          {renderSidebarContent()}
        </aside>

        {/* Mobile Slide-Over Notes Drawer */}
        <AnimatePresence>
          {isMobileListOpen && (
            <motion.div
              key="mobile-notes-drawer-backdrop"
              variants={modalBackdropVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              onClick={(e) => {
                if (e.target === e.currentTarget) setIsMobileListOpen(false);
              }}
              className="fixed inset-0 z-[90] flex bg-[var(--dn-bg-overlay,rgba(8,9,13,0.68))] backdrop-blur-sm md:hidden"
            >
              <motion.aside
                initial={{ x: '-100%' }}
                animate={{ x: 0 }}
                exit={{ x: '-100%' }}
                transition={{ duration: 0.2, ease: DN_EASE }}
                aria-label="Mobile notes library"
                className="flex h-full w-80 max-w-[85vw] flex-col border-r border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] shadow-[var(--dn-shadow-lg)]"
              >
                {renderSidebarContent()}
              </motion.aside>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Editor Pane */}
        <main className="flex min-w-0 flex-1 flex-col overflow-hidden">
          {activeNote ? (
            <NoteEditor
              note={activeNote}
              draft={draftsByNote[activeNote._id || activeNote.id]}
              projectName={activeProjectName}
              canEdit={activeNoteCanEdit}
              saveState={activeSaveInfo.status}
              saveError={activeSaveInfo.error}
              lastSavedAt={activeSaveInfo.lastSavedAt || activeNote.updatedAt}
              isPinning={isPinning}
              isArchiving={isArchiving}
              onDraftChange={handleDraftChange}
              onSaveNow={saveNow}
              onRetrySave={saveNow}
              onTogglePin={handleTogglePin}
              onToggleArchive={isGlobal ? handleToggleArchive : undefined}
              onRequestDelete={setNoteToDelete}
              onOpenMobileList={() => setIsMobileListOpen(true)}
            />
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] text-[var(--dn-text-muted)]">
                <FileText size={22} aria-hidden="true" />
              </div>
              <h3 className="text-sm font-semibold text-[var(--dn-text-primary)]">
                {notes.length === 0 ? 'No notes in this workspace yet' : 'Select a note'}
              </h3>
              <p className="mt-1 max-w-sm text-xs leading-relaxed text-[var(--dn-text-secondary)]">
                {notes.length === 0
                  ? canCreateInCurrentMode
                    ? 'Create your first Markdown note to document architecture, setup steps, or debugging snippets.'
                    : 'No notes have been created yet, and you currently have read-only access.'
                  : 'Choose a note from the sidebar to read or continue editing.'}
              </p>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsMobileListOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-[var(--dn-radius-md)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-elevated)] px-3.5 py-2 text-xs font-medium text-[var(--dn-text-primary)] md:hidden"
                >
                  <PanelLeft size={13} aria-hidden="true" />
                  <span>Browse Notes</span>
                </button>
                {canCreateInCurrentMode && (
                  <button
                    type="button"
                    disabled={isCreating}
                    onClick={handleCreateNote}
                    className="inline-flex items-center gap-1.5 rounded-[var(--dn-radius-md)] bg-[var(--dn-brand-primary-btn)] px-4 py-2 text-xs font-semibold text-[var(--dn-brand-primary-fg)] transition-colors hover:bg-[var(--dn-brand-primary-hover)] disabled:opacity-50"
                  >
                    <Plus size={13} aria-hidden="true" />
                    <span>New Note</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </main>

        {/* Delete Confirmation Modal */}
        <DeleteNoteModal
          isOpen={Boolean(noteToDelete)}
          note={noteToDelete}
          loading={isDeleting}
          onClose={() => {
            if (!isDeleting) setNoteToDelete(null);
          }}
          onConfirm={handleConfirmDelete}
        />

        {/* Unsaved Changes Switch Guard Modal */}
        <AnimatePresence>
          {pendingSwitchNote && (
            <motion.div
              key="unsaved-switch-backdrop"
              variants={modalBackdropVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              role="dialog"
              aria-modal="true"
              aria-labelledby="unsaved-switch-title"
              className="fixed inset-0 z-[105] flex items-center justify-center bg-[var(--dn-bg-overlay,rgba(8,9,13,0.68))] p-4 backdrop-blur-sm"
            >
              <motion.div
                variants={modalPanelVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                className="w-full max-w-sm overflow-hidden rounded-[var(--dn-radius-xl)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)] p-6 shadow-[var(--dn-shadow-lg)]"
              >
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--dn-status-warning-border)] bg-[var(--dn-status-warning-bg)] text-[var(--dn-status-warning)]">
                    <AlertTriangle size={18} aria-hidden="true" />
                  </div>
                  <div>
                    <h3
                      id="unsaved-switch-title"
                      className="text-sm font-semibold text-[var(--dn-text-primary)]"
                    >
                      Unsaved Changes Failed to Sync
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--dn-text-secondary)]">
                      Your latest edits could not be persisted to MongoDB. Retry saving or discard those changes before opening{' '}
                      <span className="font-semibold text-[var(--dn-text-primary)]">
                        &ldquo;{pendingSwitchNote.title || 'Untitled Note'}&rdquo;
                      </span>
                      .
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setPendingSwitchNote(null)}
                    className="rounded-[var(--dn-radius-md)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--dn-text-primary)] hover:bg-[var(--dn-bg-elevated)]"
                  >
                    Stay Here
                  </button>
                  <button
                    type="button"
                    onClick={handleDiscardAndSwitch}
                    className="rounded-[var(--dn-radius-md)] border border-[var(--dn-status-danger-border)] bg-[var(--dn-status-danger-bg)] px-3 py-1.5 text-xs font-semibold text-[var(--dn-status-danger)] hover:opacity-90"
                  >
                    Discard &amp; Switch
                  </button>
                  <button
                    type="button"
                    onClick={handleRetryAndSwitch}
                    className="rounded-[var(--dn-radius-md)] bg-[var(--dn-brand-primary-btn)] px-3.5 py-1.5 text-xs font-semibold text-[var(--dn-brand-primary-fg)] hover:bg-[var(--dn-brand-primary-hover)]"
                  >
                    Retry Save
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
});

export default NotesWorkspace;
