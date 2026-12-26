import { useEffect, useState } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { AlertTriangle, ArrowRight, CheckCircle2, RefreshCw, Trash2 } from 'lucide-react';
import { modalBackdropVariants, modalPanelVariants } from '../../motion';

const STATUS_BADGE = {
  error: {
    label: 'Save failed',
    classes:
      'border-[var(--dn-status-danger-border)] bg-[var(--dn-status-danger-bg)] text-[var(--dn-status-danger)]',
  },
  saving: {
    label: 'Saving in flight',
    classes:
      'border-[var(--dn-brand-primary)]/40 bg-[var(--dn-brand-primary-subtle)] text-[var(--dn-brand-primary-text)]',
  },
  unsaved: {
    label: 'Unsaved',
    classes:
      'border-[var(--dn-status-warning-border)] bg-[var(--dn-status-warning-bg)] text-[var(--dn-status-warning)]',
  },
};

/**
 * Controlled navigation/tab-switch guard modal for unsaved, failed, or in-flight notes.
 * Requires explicit two-click confirmation for Discard, never claims an in-flight
 * HTTP request was cancelled, tracks active save outcomes independently, and requires
 * explicit user action (`Continue` or `Stay in Notes`) if an in-flight save completes
 * before it could be cancelled.
 */
export default function UnsavedNotesGuardModal({
  isOpen,
  pendingNotes = [],
  savedInFlightNotes = [],
  savingInFlightNotes = [],
  destinationLabel = 'leave Notes',
  isRetrying = false,
  onRetry,
  onDiscard,
  onContinue,
  onStay,
}) {
  const [confirmDiscardArmed, setConfirmDiscardArmed] = useState(false);

  const activeSavingCount = savingInFlightNotes.length;
  const hasSavedInFlight = savedInFlightNotes.length > 0;
  const hasUnresolvedPending = pendingNotes.length > 0;
  const canContinue =
    hasSavedInFlight && !hasUnresolvedPending && activeSavingCount === 0 && !isRetrying;
  const discardDisabled = activeSavingCount > 0 || !hasUnresolvedPending;

  useEffect(() => {
    setConfirmDiscardArmed(false);
  }, [isOpen, pendingNotes.length, savedInFlightNotes.length, activeSavingCount]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !isRetrying && activeSavingCount === 0) {
        onStay?.();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isRetrying, activeSavingCount, onStay]);

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="unsaved-notes-guard-backdrop"
            variants={modalBackdropVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            role="dialog"
            aria-modal="true"
            aria-labelledby="unsaved-notes-guard-title"
            onClick={(e) => {
              if (e.target === e.currentTarget && !isRetrying && activeSavingCount === 0) {
                onStay?.();
              }
            }}
            className="fixed inset-0 z-[110] flex items-center justify-center bg-[var(--dn-bg-overlay,rgba(8,9,13,0.7))] p-4 backdrop-blur-sm"
          >
            <motion.div
              key="unsaved-notes-guard-panel"
              variants={modalPanelVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              className="w-full max-w-md overflow-hidden rounded-[var(--dn-radius-xl)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)] shadow-[var(--dn-shadow-lg)]"
            >
              <div className="p-6">
                <div className="flex items-start gap-3">
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border ${
                      canContinue
                        ? 'border-[var(--dn-status-success-border)] bg-[var(--dn-status-success-bg)] text-[var(--dn-status-success)]'
                        : 'border-[var(--dn-status-warning-border)] bg-[var(--dn-status-warning-bg)] text-[var(--dn-status-warning)]'
                    }`}
                  >
                    {canContinue ? (
                      <CheckCircle2 size={19} aria-hidden="true" />
                    ) : (
                      <AlertTriangle size={19} aria-hidden="true" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <h2
                      id="unsaved-notes-guard-title"
                      className="text-base font-semibold tracking-[-0.015em] text-[var(--dn-text-primary)]"
                    >
                      {canContinue ? 'Changes Saved Before Cancellation' : 'Unsaved Notes Before Leaving'}
                    </h2>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--dn-text-secondary)]">
                      {canContinue ? (
                        <>
                          Confirm whether to proceed to{' '}
                          <span className="font-semibold text-[var(--dn-text-primary)]">
                            {destinationLabel}
                          </span>{' '}
                          or stay in Notes.
                        </>
                      ) : (
                        <>
                          Some note edits could not be discarded or persisted before moving to{' '}
                          <span className="font-semibold text-[var(--dn-text-primary)]">
                            {destinationLabel}
                          </span>
                          .
                        </>
                      )}
                    </p>
                  </div>
                </div>

                {activeSavingCount > 0 && (
                  <div
                    role="status"
                    className="mt-4 rounded-[var(--dn-radius-lg)] border border-[var(--dn-brand-primary)]/35 bg-[var(--dn-brand-primary-subtle)] px-3.5 py-2.5 text-xs leading-relaxed text-[var(--dn-brand-primary-text)]"
                  >
                    <span className="font-semibold">
                      {activeSavingCount}{' '}
                      {activeSavingCount === 1
                        ? 'save request is already in flight'
                        : 'save requests are already in flight'}
                    </span>{' '}
                    and cannot be cancelled. Waiting for the server response to settle before leaving.
                  </div>
                )}

                {hasSavedInFlight && (
                  <div
                    role="status"
                    className="mt-4 rounded-[var(--dn-radius-lg)] border border-[var(--dn-status-success-border)] bg-[var(--dn-status-success-bg)] px-3.5 py-2.5 text-xs leading-relaxed text-[var(--dn-status-success)]"
                  >
                    <p>
                      This save completed before it could be cancelled. Your changes were saved and were not discarded.
                    </p>
                    {savedInFlightNotes.length > 1 && (
                      <p className="mt-1 opacity-90">
                        {savedInFlightNotes.length} notes finished saving and remain persisted on the server.
                      </p>
                    )}
                    {hasUnresolvedPending && (
                      <p className="mt-1 font-medium">
                        Unresolved drafts below still need Retry or Discard before leaving.
                      </p>
                    )}
                  </div>
                )}

                {hasSavedInFlight && (
                  <ul
                    aria-label="Notes saved before cancellation"
                    className="mt-3 max-h-36 space-y-2 overflow-y-auto pr-1"
                  >
                    {savedInFlightNotes.map((item) => (
                      <li
                        key={`saved-${item.noteId}`}
                        className="rounded-[var(--dn-radius-lg)] border border-[var(--dn-status-success-border)] bg-[var(--dn-bg-elevated)] px-3 py-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate text-xs font-semibold text-[var(--dn-text-primary)]">
                            {item.title || 'Untitled Note'}
                          </span>
                          <span className="shrink-0 whitespace-nowrap rounded-[var(--dn-radius-sm)] border border-[var(--dn-status-success-border)] bg-[var(--dn-status-success-bg)] px-2 py-0.5 font-mono text-[10px] font-medium text-[var(--dn-status-success)]">
                            Saved (not discarded)
                          </span>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}

                {hasUnresolvedPending && (
                  <ul
                    aria-label="Notes with unsaved or failed changes"
                    className="mt-3 max-h-44 space-y-2 overflow-y-auto pr-1"
                  >
                    {pendingNotes.map((item) => {
                      const badge = STATUS_BADGE[item.status] || STATUS_BADGE.unsaved;
                      return (
                        <li
                          key={item.noteId}
                          className="rounded-[var(--dn-radius-lg)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] px-3 py-2"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="truncate text-xs font-semibold text-[var(--dn-text-primary)]">
                              {item.title || 'Untitled Note'}
                            </span>
                            <span
                              className={`shrink-0 whitespace-nowrap rounded-[var(--dn-radius-sm)] border px-2 py-0.5 font-mono text-[10px] font-medium ${badge.classes}`}
                            >
                              {badge.label}
                            </span>
                          </div>
                          {item.error && (
                            <p className="mt-1 text-[11px] text-[var(--dn-status-danger)]">
                              {item.error}
                            </p>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                )}

                {confirmDiscardArmed && hasUnresolvedPending && (
                  <div className="mt-4 rounded-[var(--dn-radius-lg)] border border-[var(--dn-status-danger-border)] bg-[var(--dn-status-danger-bg)] px-3.5 py-2.5 text-xs leading-relaxed text-[var(--dn-status-danger)]">
                    Discarding permanently drops un-persisted edits for notes without active requests. Click{' '}
                    <span className="font-semibold">Confirm Discard</span> to continue.
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)]/60 px-5 py-3.5">
                {hasUnresolvedPending ? (
                  !confirmDiscardArmed ? (
                    <button
                      type="button"
                      disabled={discardDisabled}
                      onClick={() => setConfirmDiscardArmed(true)}
                      className="inline-flex items-center gap-1 rounded-[var(--dn-radius-md)] border border-[var(--dn-status-danger-border)] bg-[var(--dn-status-danger-bg)] px-3 py-1.5 text-xs font-semibold text-[var(--dn-status-danger)] transition-opacity hover:opacity-90 disabled:opacity-45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-status-danger)]"
                    >
                      <Trash2 size={12} aria-hidden="true" />
                      <span>Discard</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={discardDisabled}
                      onClick={() => onDiscard?.()}
                      className="inline-flex items-center gap-1 rounded-[var(--dn-radius-md)] bg-[var(--dn-status-danger)] px-3.5 py-1.5 text-xs font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-status-danger)]"
                    >
                      <Trash2 size={12} aria-hidden="true" />
                      <span>Confirm Discard</span>
                    </button>
                  )
                ) : (
                  <span />
                )}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onStay?.()}
                    className="rounded-[var(--dn-radius-md)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)] px-3.5 py-1.5 text-xs font-medium text-[var(--dn-text-primary)] transition-colors hover:bg-[var(--dn-bg-subtle)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
                  >
                    Stay in Notes
                  </button>

                  {canContinue ? (
                    <button
                      type="button"
                      onClick={() => onContinue?.()}
                      className="inline-flex items-center gap-1.5 rounded-[var(--dn-radius-md)] bg-[var(--dn-brand-primary-btn)] px-4 py-1.5 text-xs font-semibold text-[var(--dn-brand-primary-fg)] transition-colors hover:bg-[var(--dn-brand-primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
                    >
                      <span>Continue</span>
                      <ArrowRight size={12} aria-hidden="true" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={isRetrying || activeSavingCount > 0}
                      onClick={() => onRetry?.()}
                      className="inline-flex items-center gap-1.5 rounded-[var(--dn-radius-md)] bg-[var(--dn-brand-primary-btn)] px-4 py-1.5 text-xs font-semibold text-[var(--dn-brand-primary-fg)] transition-colors hover:bg-[var(--dn-brand-primary-hover)] disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
                    >
                      <RefreshCw
                        size={12}
                        className={isRetrying ? 'animate-spin' : ''}
                        aria-hidden="true"
                      />
                      <span>{isRetrying ? 'Saving...' : 'Retry'}</span>
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
