import { useEffect } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { AlertTriangle } from 'lucide-react';
import { modalBackdropVariants, modalPanelVariants } from '../../motion';

/**
 * Controlled confirmation dialog for deleting a note.
 * Styled with Midnight Studio tokens, accessible dialog semantics,
 * reduced-motion support, and Escape dismissal guarded while deleting.
 */
export default function DeleteNoteModal({
  isOpen,
  note,
  loading = false,
  onClose,
  onConfirm,
}) {
  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !loading) {
        onClose?.();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, loading, onClose]);

  const noteId = note?._id || note?.id;
  const noteTitle = note?.title?.trim() || 'Untitled Note';

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {isOpen && note && (
          <motion.div
            key="delete-note-backdrop"
            variants={modalBackdropVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-note-title"
            onClick={(e) => {
              if (e.target === e.currentTarget && !loading) onClose?.();
            }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-[var(--dn-bg-overlay,rgba(8,9,13,0.68))] p-4 backdrop-blur-sm"
          >
            <motion.div
              key="delete-note-panel"
              variants={modalPanelVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              className="w-full max-w-sm overflow-hidden rounded-[var(--dn-radius-xl)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)] shadow-[var(--dn-shadow-lg)]"
            >
              <div className="flex flex-col items-center px-6 pb-5 pt-7 text-center">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-[var(--dn-status-danger-border)] bg-[var(--dn-status-danger-bg)] text-[var(--dn-status-danger)]">
                  <AlertTriangle size={22} aria-hidden="true" />
                </div>
                <h2
                  id="delete-note-title"
                  className="text-base font-semibold tracking-[-0.02em] text-[var(--dn-text-primary)]"
                >
                  Delete Note?
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-[var(--dn-text-secondary)]">
                  <span className="font-semibold text-[var(--dn-text-primary)]">
                    &ldquo;{noteTitle}&rdquo;
                  </span>{' '}
                  will be permanently removed. This action cannot be undone.
                </p>
              </div>

              <div className="flex items-center gap-2.5 border-t border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)]/60 px-5 py-3.5">
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => !loading && onClose?.()}
                  className="flex-1 rounded-[var(--dn-radius-md)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)] py-2 text-xs font-medium text-[var(--dn-text-primary)] transition-colors hover:bg-[var(--dn-bg-elevated)] disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => onConfirm?.(noteId)}
                  className="flex-1 rounded-[var(--dn-radius-md)] bg-[var(--dn-status-danger)] py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-status-danger)]"
                >
                  {loading ? 'Deleting...' : 'Delete'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
