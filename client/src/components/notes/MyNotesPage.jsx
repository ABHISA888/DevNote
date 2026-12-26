import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import NotesWorkspace from '../workspace/notes/NotesWorkspace';
import UnsavedNotesGuardModal from '../workspace/notes/UnsavedNotesGuardModal';

/**
 * Global My Notes workspace integrated into DashboardLayout.
 * Reuses Stage 3 `NotesWorkspace` (global mode) and Stage 4A `UnsavedNotesGuardModal`
 * so all internal shell navigation (Sidebar, TopNavbar, CommandPalette, DashboardFooter)
 * protects unsaved, failing, or active in-flight note saves before unmounting.
 */
export default function MyNotesPage() {
  const outletContext = useOutletContext();
  const registerNavigationGuard = outletContext?.registerNavigationGuard;

  const notesRef = useRef(null);
  const guardSessionRef = useRef(0);
  const activeFlushTokenRef = useRef(0);
  const discardRequestedRef = useRef(false);
  const isFlushingRef = useRef(false);

  const [pendingNotesInfo, setPendingNotesInfo] = useState({
    hasPendingChanges: false,
    pendingCount: 0,
    pendingNotes: [],
  });
  const [pendingLeaveAction, setPendingLeaveAction] = useState(null);
  const [isRetryingSave, setIsRetryingSave] = useState(false);
  const [inFlightDiscardTrackers, setInFlightDiscardTrackers] = useState([]);

  const requestProtectedNavigation = useCallback(async (action) => {
    if (!action?.run) return;

    const hasPending = Boolean(notesRef.current?.hasPendingChanges());
    if (!hasPending) {
      void action.run();
      return;
    }

    if (isFlushingRef.current) return;
    const session = ++guardSessionRef.current;
    const flushToken = ++activeFlushTokenRef.current;
    discardRequestedRef.current = false;
    setInFlightDiscardTrackers([]);
    isFlushingRef.current = true;
    setIsRetryingSave(true);

    try {
      const flushed = await notesRef.current.flushAll();
      if (guardSessionRef.current !== session) return;
      if (flushed && !discardRequestedRef.current) {
        guardSessionRef.current += 1;
        setPendingLeaveAction(null);
        void action.run();
        return;
      }
      setPendingLeaveAction(action);
    } finally {
      if (activeFlushTokenRef.current === flushToken) {
        isFlushingRef.current = false;
        setIsRetryingSave(false);
      }
    }
  }, []);

  useEffect(() => {
    if (!registerNavigationGuard) return undefined;
    return registerNavigationGuard(requestProtectedNavigation);
  }, [registerNavigationGuard, requestProtectedNavigation]);

  const handleGuardRetry = useCallback(async () => {
    if (!pendingLeaveAction || isFlushingRef.current) return;
    const session = guardSessionRef.current;
    const flushToken = ++activeFlushTokenRef.current;
    discardRequestedRef.current = false;
    setInFlightDiscardTrackers((prev) => prev.filter((t) => t.state === 'saved'));
    isFlushingRef.current = true;
    setIsRetryingSave(true);
    try {
      const flushed = await notesRef.current?.flushAll();
      if (guardSessionRef.current !== session) return;
      if (discardRequestedRef.current) return;
      if (flushed) {
        const action = pendingLeaveAction;
        guardSessionRef.current += 1;
        setPendingLeaveAction(null);
        setInFlightDiscardTrackers([]);
        void action.run();
      }
    } finally {
      if (activeFlushTokenRef.current === flushToken) {
        isFlushingRef.current = false;
        setIsRetryingSave(false);
      }
    }
  }, [pendingLeaveAction]);

  const handleGuardDiscard = useCallback(() => {
    if (!pendingLeaveAction) return;
    if (inFlightDiscardTrackers.some((t) => t.state === 'saving')) return;

    const pendingSnapshot = new Map(
      pendingNotesInfo.pendingNotes.map((n) => [String(n.noteId), n])
    );

    discardRequestedRef.current = true;
    const result = notesRef.current?.discardAllPending() || {
      discardedIds: [],
      skippedInFlightIds: [],
    };

    const discardedSet = new Set(result.discardedIds.map(String));

    if (result.skippedInFlightIds.length > 0) {
      setInFlightDiscardTrackers((prev) => {
        const nextById = new Map(
          prev.filter((item) => !discardedSet.has(item.noteId)).map((item) => [item.noteId, item])
        );
        result.skippedInFlightIds.forEach((rawId) => {
          const noteId = String(rawId);
          const match = pendingSnapshot.get(noteId);
          nextById.set(noteId, {
            noteId,
            title: match?.title || nextById.get(noteId)?.title || 'Untitled Note',
            state: 'saving',
            error: null,
          });
        });
        return Array.from(nextById.values());
      });
      return;
    }

    const remainingTrackers = inFlightDiscardTrackers.filter(
      (item) => !discardedSet.has(item.noteId)
    );
    if (remainingTrackers.length !== inFlightDiscardTrackers.length) {
      setInFlightDiscardTrackers(remainingTrackers);
    }

    const hasSavedInsteadOfDiscarded = remainingTrackers.some((t) => t.state === 'saved');
    if (hasSavedInsteadOfDiscarded || notesRef.current?.hasPendingChanges()) {
      return;
    }

    const action = pendingLeaveAction;
    guardSessionRef.current += 1;
    activeFlushTokenRef.current += 1;
    discardRequestedRef.current = false;
    isFlushingRef.current = false;
    setIsRetryingSave(false);
    setPendingLeaveAction(null);
    setInFlightDiscardTrackers([]);
    void action.run();
  }, [pendingLeaveAction, inFlightDiscardTrackers, pendingNotesInfo.pendingNotes]);

  const handleGuardContinue = useCallback(() => {
    if (!pendingLeaveAction || isFlushingRef.current) return;
    if (inFlightDiscardTrackers.some((t) => t.state === 'saving')) return;
    if (notesRef.current?.hasPendingChanges()) return;

    const action = pendingLeaveAction;
    guardSessionRef.current += 1;
    activeFlushTokenRef.current += 1;
    discardRequestedRef.current = false;
    setPendingLeaveAction(null);
    setInFlightDiscardTrackers([]);
    void action.run();
  }, [pendingLeaveAction, inFlightDiscardTrackers]);

  const handleGuardStay = useCallback(() => {
    guardSessionRef.current += 1;
    activeFlushTokenRef.current += 1;
    discardRequestedRef.current = false;
    isFlushingRef.current = false;
    setIsRetryingSave(false);
    setPendingLeaveAction(null);
    setInFlightDiscardTrackers([]);
  }, []);

  useEffect(() => {
    if (!pendingLeaveAction || inFlightDiscardTrackers.length === 0) return;

    const currentMap = new Map(
      pendingNotesInfo.pendingNotes.map((n) => [String(n.noteId), n])
    );

    setInFlightDiscardTrackers((prev) => {
      let changed = false;
      const next = prev.map((tracker) => {
        const match = currentMap.get(tracker.noteId);
        if (match) {
          const nextTitle = match.title || tracker.title;
          const nextState =
            match.status === 'saving'
              ? 'saving'
              : match.status === 'error'
                ? 'error'
                : 'unsaved';
          const nextError =
            match.status === 'error' ? match.error || 'Failed to save changes.' : null;
          if (
            tracker.title !== nextTitle ||
            tracker.state !== nextState ||
            tracker.error !== nextError
          ) {
            changed = true;
            return { noteId: tracker.noteId, title: nextTitle, state: nextState, error: nextError };
          }
          return tracker;
        }

        if (tracker.state === 'saving') {
          changed = true;
          return { ...tracker, state: 'saved', error: null };
        }
        return tracker;
      });
      return changed ? next : prev;
    });
  }, [pendingLeaveAction, pendingNotesInfo, inFlightDiscardTrackers.length]);

  const savingInFlightNotes = useMemo(
    () => inFlightDiscardTrackers.filter((t) => t.state === 'saving'),
    [inFlightDiscardTrackers]
  );

  const savedInFlightNotes = useMemo(
    () => inFlightDiscardTrackers.filter((t) => t.state === 'saved'),
    [inFlightDiscardTrackers]
  );

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
      <NotesWorkspace ref={notesRef} onPendingStateChange={setPendingNotesInfo} />

      <UnsavedNotesGuardModal
        isOpen={Boolean(pendingLeaveAction)}
        pendingNotes={pendingNotesInfo.pendingNotes}
        savedInFlightNotes={savedInFlightNotes}
        savingInFlightNotes={savingInFlightNotes}
        destinationLabel={pendingLeaveAction?.label || 'leave Notes'}
        isRetrying={isRetryingSave}
        onRetry={handleGuardRetry}
        onDiscard={handleGuardDiscard}
        onContinue={handleGuardContinue}
        onStay={handleGuardStay}
      />
    </div>
  );
}
