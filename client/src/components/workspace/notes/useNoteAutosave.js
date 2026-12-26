import { useCallback, useEffect, useRef, useState } from 'react';

const DEFAULT_DEBOUNCE_MS = 1200;

/**
 * Pure concurrency-safe autosave controller for notes.
 * Guarantees:
 * - Per-note monotonic sequence tracking (`seqByNote`)
 * - Debounced timers isolated per `noteId` (never leaking across notes)
 * - In-flight coalescing: edits made mid-request dispatch a follow-up save automatically
 * - Stale response protection: late responses never overwrite newer drafts or falsely mark `saved`
 * - Honest state machine: `'saved' | 'unsaved' | 'saving' | 'error'`
 * - Safe unmount lifecycle: flushes pending debounced edits without aborting active saves,
 *   suppresses post-unmount UI callbacks, and keeps failed drafts recoverable.
 */
export function createNoteAutosaveController({
  persistFn,
  debounceMs = DEFAULT_DEBOUNCE_MS,
  onStatusUpdate,
  onSavedSuccess,
}) {
  const seqByNote = new Map();
  const savedSeqByNote = new Map();
  const draftByNote = new Map();
  const timerByNote = new Map();
  const inFlightByNote = new Map(); // noteId -> { seq, promise }
  const stateByNote = new Map(); // noteId -> { status, error, lastSavedAt }
  let mounted = true;
  let hardDestroyed = false;

  const getState = (noteId) =>
    stateByNote.get(noteId) || { status: 'saved', error: null, lastSavedAt: null };

  const setStatus = (noteId, patch) => {
    if (hardDestroyed) return;
    const prev = getState(noteId);
    const next = { ...prev, ...patch };
    stateByNote.set(noteId, next);
    if (mounted) {
      onStatusUpdate?.(noteId, next);
    }
  };

  const clearTimer = (noteId) => {
    const t = timerByNote.get(noteId);
    if (t) {
      clearTimeout(t);
      timerByNote.delete(noteId);
    }
  };

  const runPersist = async (noteId) => {
    if (hardDestroyed || !noteId) return false;
    clearTimer(noteId);

    // If a save is already running for this note, wait for it, then decide cleanly
    const existing = inFlightByNote.get(noteId);
    if (existing) {
      const existingSucceeded = await existing.promise;
      if (hardDestroyed) return false;
      const latestSeq = seqByNote.get(noteId) || 0;
      const savedSeq = savedSeqByNote.get(noteId) || 0;
      const currentStatus = getState(noteId).status;
      if (latestSeq === savedSeq && currentStatus === 'saved') {
        return true;
      }
      // Do not automatically retry if that exact request failed with no newer edits
      if (!existingSucceeded && currentStatus === 'error' && latestSeq === existing.seq) {
        return false;
      }
      if (inFlightByNote.has(noteId) || latestSeq > savedSeq) {
        return runPersist(noteId);
      }
      return existingSucceeded && currentStatus === 'saved';
    }

    const targetSeq = seqByNote.get(noteId) || 0;
    const savedSeq = savedSeqByNote.get(noteId) || 0;
    const draft = draftByNote.get(noteId);

    if (!draft || (targetSeq === savedSeq && getState(noteId).status === 'saved')) {
      return true;
    }

    const payloadSnapshot = {
      title: draft.title ?? '',
      content: draft.content ?? '',
      tags: Array.isArray(draft.tags) ? [...draft.tags] : [],
    };

    setStatus(noteId, { status: 'saving', error: null });

    let succeeded = false;
    const requestPromise = (async () => {
      try {
        const updatedServerNote = await persistFn(noteId, payloadSnapshot);
        if (hardDestroyed) return false;

        savedSeqByNote.set(noteId, Math.max(savedSeqByNote.get(noteId) || 0, targetSeq));
        const newestSeq = seqByNote.get(noteId) || 0;

        // Only mark saved if no newer edits occurred while this request was in flight
        if (newestSeq === targetSeq) {
          const savedAt = updatedServerNote?.updatedAt || new Date().toISOString();
          setStatus(noteId, { status: 'saved', error: null, lastSavedAt: savedAt });
          if (mounted) {
            onSavedSuccess?.(noteId, updatedServerNote, true);
          }
          succeeded = true;
          return true;
        }

        // Newer edits occurred mid-flight: preserve newer local draft & update non-draft metadata only
        if (mounted) {
          onSavedSuccess?.(noteId, updatedServerNote, false);
        }
        return false;
      } catch (err) {
        if (hardDestroyed) return false;
        const newestSeq = seqByNote.get(noteId) || 0;

        // If newer edits already arrived, defer status until follow-up save attempts them
        if (newestSeq > targetSeq) {
          return false;
        }

        const errMessage =
          err?.response?.data?.message ||
          err?.message ||
          'Failed to save changes. Please retry.';
        setStatus(noteId, { status: 'error', error: errMessage });
        return false;
      } finally {
        if (inFlightByNote.get(noteId)?.seq === targetSeq) {
          inFlightByNote.delete(noteId);
        }
      }
    })();

    inFlightByNote.set(noteId, { seq: targetSeq, promise: requestPromise });
    await requestPromise;

    if (!hardDestroyed) {
      const newestSeq = seqByNote.get(noteId) || 0;
      if (newestSeq > targetSeq) {
        // Coalesce immediately when newer edits arrived while this request was active
        return runPersist(noteId);
      }
    }

    return succeeded;
  };

  const flushNote = async (noteId) => {
    if (hardDestroyed || !noteId) return true;
    clearTimer(noteId);
    const latestSeq = seqByNote.get(noteId) || 0;
    const savedSeq = savedSeqByNote.get(noteId) || 0;
    const status = getState(noteId).status;
    if (latestSeq === savedSeq && !inFlightByNote.has(noteId) && status !== 'error') {
      return true;
    }
    return runPersist(noteId);
  };

  const flushAll = async ({ includeErrors = true } = {}) => {
    if (hardDestroyed) return true;
    const idsToFlush = [];
    for (const id of draftByNote.keys()) {
      const st = getState(id).status;
      const latestSeq = seqByNote.get(id) || 0;
      const savedSeq = savedSeqByNote.get(id) || 0;
      const hasTimer = timerByNote.has(id);
      const isInFlight = inFlightByNote.has(id);

      if (hasTimer || isInFlight || st === 'unsaved' || st === 'saving' || (latestSeq > savedSeq && st !== 'error')) {
        idsToFlush.push(id);
      } else if (includeErrors && st === 'error') {
        idsToFlush.push(id);
      }
    }

    if (idsToFlush.length === 0) return true;
    const results = await Promise.all(idsToFlush.map((id) => flushNote(id)));
    return results.every(Boolean);
  };

  return {
    mount() {
      if (!hardDestroyed) {
        mounted = true;
      }
    },

    /**
     * Safe React unmount handler:
     * - Suppresses post-unmount UI callbacks (`mounted = false`)
     * - Flushes pending debounced/unsaved edits & waits for active saves without canceling them
     * - Does not enter uncontrolled retry loops on already-errored notes (`includeErrors: false`)
     * - Keeps unsaved/failed drafts intact & recoverable in `getPendingNotes()` / `getDraft()`
     */
    unmount() {
      mounted = false;
      return flushAll({ includeErrors: false });
    },

    initNote(noteId, initialDraft, savedAt = null) {
      if (!noteId) return;
      if (!draftByNote.has(noteId)) {
        draftByNote.set(noteId, {
          title: initialDraft?.title ?? '',
          content: initialDraft?.content ?? '',
          tags: Array.isArray(initialDraft?.tags) ? [...initialDraft.tags] : [],
        });
        seqByNote.set(noteId, 0);
        savedSeqByNote.set(noteId, 0);
        stateByNote.set(noteId, { status: 'saved', error: null, lastSavedAt: savedAt });
      }
    },

    queueEdit(noteId, nextDraft) {
      if (hardDestroyed || !noteId) return;
      const nextSeq = (seqByNote.get(noteId) || 0) + 1;
      seqByNote.set(noteId, nextSeq);
      draftByNote.set(noteId, {
        title: nextDraft?.title ?? '',
        content: nextDraft?.content ?? '',
        tags: Array.isArray(nextDraft?.tags) ? [...nextDraft.tags] : [],
      });

      if (!inFlightByNote.has(noteId)) {
        setStatus(noteId, { status: 'unsaved', error: null });
      } else {
        setStatus(noteId, { error: null });
      }

      clearTimer(noteId);
      const timerId = setTimeout(() => {
        timerByNote.delete(noteId);
        void runPersist(noteId);
      }, debounceMs);
      timerByNote.set(noteId, timerId);
    },

    async saveNow(noteId) {
      return runPersist(noteId);
    },

    flushNote,
    flushAll,

    discardDraft(noteId, serverNote) {
      if (!noteId || inFlightByNote.has(noteId)) {
        return false;
      }
      clearTimer(noteId);
      const nextSeq = (seqByNote.get(noteId) || 0) + 1;
      seqByNote.set(noteId, nextSeq);
      savedSeqByNote.set(noteId, nextSeq);
      draftByNote.set(noteId, {
        title: serverNote?.title ?? '',
        content: serverNote?.content ?? '',
        tags: Array.isArray(serverNote?.tags) ? [...serverNote.tags] : [],
      });
      setStatus(noteId, {
        status: 'saved',
        error: null,
        lastSavedAt: serverNote?.updatedAt || null,
      });
      return true;
    },

    removeNote(noteId) {
      clearTimer(noteId);
      seqByNote.delete(noteId);
      savedSeqByNote.delete(noteId);
      draftByNote.delete(noteId);
      stateByNote.delete(noteId);
    },

    getDraft(noteId) {
      return draftByNote.get(noteId) || null;
    },

    getNoteState(noteId) {
      return getState(noteId);
    },

    hasPendingChanges(noteId) {
      if (noteId) {
        const st = getState(noteId).status;
        return (
          st === 'unsaved' ||
          st === 'saving' ||
          st === 'error' ||
          (seqByNote.get(noteId) || 0) > (savedSeqByNote.get(noteId) || 0)
        );
      }
      for (const id of stateByNote.keys()) {
        const st = getState(id).status;
        if (
          st === 'unsaved' ||
          st === 'saving' ||
          st === 'error' ||
          (seqByNote.get(id) || 0) > (savedSeqByNote.get(id) || 0)
        ) {
          return true;
        }
      }
      return false;
    },

    getPendingNotes() {
      const pending = [];
      for (const id of stateByNote.keys()) {
        const st = getState(id);
        const latestSeq = seqByNote.get(id) || 0;
        const savedSeq = savedSeqByNote.get(id) || 0;
        if (
          st.status === 'unsaved' ||
          st.status === 'saving' ||
          st.status === 'error' ||
          latestSeq > savedSeq
        ) {
          pending.push({
            noteId: id,
            status: st.status,
            error: st.error,
            draft: draftByNote.get(id) || null,
          });
        }
      }
      return pending;
    },

    destroy() {
      hardDestroyed = true;
      mounted = false;
      for (const timerId of timerByNote.values()) {
        clearTimeout(timerId);
      }
      timerByNote.clear();
    },
  };
}

/**
 * React hook wrapping `createNoteAutosaveController`.
 */
export function useNoteAutosave({ persistFn, debounceMs = DEFAULT_DEBOUNCE_MS, onSavedNote }) {
  const persistRef = useRef(persistFn);
  const onSavedNoteRef = useRef(onSavedNote);
  const [statuses, setStatuses] = useState({});

  useEffect(() => {
    persistRef.current = persistFn;
  }, [persistFn]);

  useEffect(() => {
    onSavedNoteRef.current = onSavedNote;
  }, [onSavedNote]);

  const controllerRef = useRef(null);
  if (!controllerRef.current) {
    controllerRef.current = createNoteAutosaveController({
      persistFn: (noteId, payload) => persistRef.current(noteId, payload),
      debounceMs,
      onStatusUpdate: (noteId, nextState) => {
        setStatuses((prev) => ({ ...prev, [noteId]: nextState }));
      },
      onSavedSuccess: (noteId, serverNote, isLatest) => {
        onSavedNoteRef.current?.(noteId, serverNote, isLatest);
      },
    });
  }

  // On mount/StrictMode remount enable state sync; on unmount trigger safe best-effort flush
  useEffect(() => {
    const controller = controllerRef.current;
    controller.mount();
    return () => {
      void controller.unmount();
    };
  }, []);

  const initNote = useCallback((noteId, draft, savedAt) => {
    controllerRef.current.initNote(noteId, draft, savedAt);
  }, []);

  const queueEdit = useCallback((noteId, nextDraft) => {
    controllerRef.current.queueEdit(noteId, nextDraft);
  }, []);

  const saveNow = useCallback((noteId) => controllerRef.current.saveNow(noteId), []);
  const flushNote = useCallback((noteId) => controllerRef.current.flushNote(noteId), []);
  const flushAll = useCallback(
    (opts) => controllerRef.current.flushAll(opts),
    []
  );
  const discardDraft = useCallback(
    (noteId, serverNote) => controllerRef.current.discardDraft(noteId, serverNote),
    []
  );
  const removeNote = useCallback((noteId) => controllerRef.current.removeNote(noteId), []);
  const getDraft = useCallback((noteId) => controllerRef.current.getDraft(noteId), []);
  const hasPendingChanges = useCallback(
    (noteId) => controllerRef.current.hasPendingChanges(noteId),
    []
  );
  const getPendingNotes = useCallback(
    () => controllerRef.current.getPendingNotes(),
    []
  );

  return {
    statuses,
    initNote,
    queueEdit,
    saveNow,
    flushNote,
    flushAll,
    discardDraft,
    removeNote,
    getDraft,
    hasPendingChanges,
    getPendingNotes,
  };
}
