import { useEffect, useState } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { AlertTriangle, X } from 'lucide-react';
import { modalBackdropVariants, modalPanelVariants } from '../motion';

export default function DeleteConfirmModal({
  isOpen,
  projectTitle,
  onCancel,
  onConfirm,
}) {
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (isOpen) setIsDeleting(false);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape' && !isDeleting) onCancel?.();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, isDeleting, onCancel]);

  const handleConfirm = async () => {
    if (isDeleting) return;
    setIsDeleting(true);
    try {
      await onConfirm?.();
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="delete-modal-backdrop"
            variants={modalBackdropVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            onClick={(e) => {
              if (e.target === e.currentTarget && !isDeleting) onCancel?.();
            }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--dn-bg-overlay)] p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-modal-title"
          >
            <motion.div
              key="delete-modal-panel"
              variants={modalPanelVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              className="relative w-full max-w-sm rounded-[var(--dn-radius-xl)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)] shadow-[var(--dn-shadow-md)]"
            >
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => !isDeleting && onCancel?.()}
                aria-label="Close"
                className="absolute right-4 top-4 flex h-7 w-7 items-center justify-center rounded-[var(--dn-radius-md)] text-[var(--dn-text-muted)] transition-colors hover:bg-[var(--dn-bg-elevated)] hover:text-[var(--dn-text-primary)] disabled:opacity-40"
              >
                <X size={15} aria-hidden="true" />
              </button>

              <div className="p-6 text-center">
                <div className="mx-auto mb-4 flex h-11 w-11 items-center justify-center rounded-full border border-[var(--dn-status-danger-border)] bg-[var(--dn-status-danger-bg)] text-[var(--dn-status-danger)]">
                  <AlertTriangle size={20} aria-hidden="true" />
                </div>

                <h2
                  id="delete-modal-title"
                  className="text-base font-semibold tracking-[-0.015em] text-[var(--dn-text-primary)]"
                >
                  Delete Project?
                </h2>

                <p className="mt-2 text-xs leading-relaxed text-[var(--dn-text-secondary)]">
                  You are about to permanently delete{' '}
                  <span className="font-semibold text-[var(--dn-text-primary)]">
                    &ldquo;{projectTitle}&rdquo;
                  </span>
                  .
                  <br />
                  <span className="font-medium text-[var(--dn-status-danger)]">
                    This action cannot be undone.
                  </span>
                </p>
              </div>

              <div className="h-px bg-[var(--dn-border-subtle)]" />

              <div className="flex items-center gap-2.5 p-4">
                <button
                  id="delete-cancel-btn"
                  type="button"
                  disabled={isDeleting}
                  onClick={() => !isDeleting && onCancel?.()}
                  className="flex-1 rounded-[var(--dn-radius-md)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-elevated)] py-2 text-xs font-medium text-[var(--dn-text-primary)] transition-colors hover:border-[var(--dn-border-strong)] disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  id="delete-confirm-btn"
                  type="button"
                  disabled={isDeleting}
                  onClick={handleConfirm}
                  className="flex-1 rounded-[var(--dn-radius-md)] bg-[var(--dn-status-danger)] py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
                >
                  {isDeleting ? 'Deleting...' : 'Delete'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
