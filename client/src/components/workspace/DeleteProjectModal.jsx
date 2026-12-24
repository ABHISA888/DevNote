import { useEffect, useState } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { AlertTriangle, X } from 'lucide-react';
import { modalBackdropVariants, modalPanelVariants } from '../motion';

export default function DeleteProjectModal({ isOpen, projectName = '', onClose, onConfirm }) {
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (isOpen) setIsDeleting(false);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape' && !isDeleting) onClose();
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [isOpen, isDeleting, onClose]);

  const handleConfirm = async () => {
    if (isDeleting) return;
    setIsDeleting(true);
    try {
      await onConfirm?.();
      onClose();
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="delete-project-backdrop"
            variants={modalBackdropVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            role="dialog"
            aria-modal="true"
            aria-labelledby="workspace-delete-title"
            onClick={(e) => {
              if (e.target === e.currentTarget && !isDeleting) onClose();
            }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--dn-bg-overlay)] p-4 backdrop-blur-sm"
          >
            <motion.div
              key="delete-project-panel"
              variants={modalPanelVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              className="relative w-full max-w-sm overflow-hidden rounded-[var(--dn-radius-xl)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)] text-[var(--dn-text-primary)] shadow-[var(--dn-shadow-md)]"
            >
              <button
                type="button"
                disabled={isDeleting}
                onClick={onClose}
                aria-label="Close delete confirmation"
                className="absolute right-4 top-4 rounded-[var(--dn-radius-md)] p-1 text-[var(--dn-text-muted)] transition-colors hover:bg-[var(--dn-bg-elevated)] hover:text-[var(--dn-text-primary)] disabled:opacity-40"
              >
                <X size={15} />
              </button>

              <div className="flex flex-col items-center px-6 pt-7 pb-5 text-center">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-[var(--dn-status-danger-border)] bg-[var(--dn-status-danger-bg)] text-[var(--dn-status-danger)]">
                  <AlertTriangle size={22} />
                </div>
                <h2 id="workspace-delete-title" className="text-base font-semibold text-[var(--dn-text-primary)]">
                  Delete Project?
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-[var(--dn-text-secondary)]">
                  Are you sure you want to permanently delete{' '}
                  {projectName ? <span className="font-semibold text-[var(--dn-text-primary)]">&ldquo;{projectName}&rdquo;</span> : 'this project'}
                  ?
                  <br />
                  <span className="font-medium text-[var(--dn-status-danger)]">This action cannot be undone.</span>
                </p>
              </div>

              <div className="flex items-center gap-2.5 border-t border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] px-5 py-4">
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={onClose}
                  className="flex-1 rounded-[var(--dn-radius-md)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)] py-2 text-xs font-medium text-[var(--dn-text-primary)] transition-colors hover:border-[var(--dn-border-strong)] disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={handleConfirm}
                  className="flex-1 rounded-[var(--dn-radius-md)] bg-[var(--dn-status-danger)] py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
                >
                  {isDeleting ? 'Deleting...' : 'Delete Project'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
