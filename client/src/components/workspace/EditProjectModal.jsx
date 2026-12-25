import { useEffect, useState } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { X } from 'lucide-react';
import toast from 'react-hot-toast';
import { modalBackdropVariants, modalPanelVariants } from '../motion';

const PROJECT_COLORS = [
  '#8b5cf6',
  '#6366f1',
  '#3b82f6',
  '#10b981',
  '#f59e0b',
  '#ef4444',
  '#ec4899',
];

export default function EditProjectModal({ isOpen, onClose, project, onSave }) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState('#8b5cf6');
  const [visibility, setVisibility] = useState('private');
  const [status, setStatus] = useState('Todo');
  const [priority, setPriority] = useState('Medium');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (project && isOpen) {
      setName(project.name || '');
      setDescription(project.description || '');
      setColor(project.themeColor || '#8b5cf6');
      setVisibility((project.visibility || 'private').toLowerCase() === 'public' ? 'public' : 'private');
      setStatus(project.status || 'Todo');
      setPriority(project.priority || 'Medium');
      setIsSaving(false);
    }
  }, [project, isOpen]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape' && !isSaving) onClose();
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [isOpen, isSaving, onClose]);

  const handleSave = async (e) => {
    e?.preventDefault();
    if (isSaving) return;

    if (name.trim().length < 3) {
      toast.error('Project name must be at least 3 characters.');
      return;
    }
    if (description.trim().length < 10) {
      toast.error('Description must be at least 10 characters.');
      return;
    }

    setIsSaving(true);
    try {
      const saved = await onSave({
        name: name.trim(),
        description: description.trim(),
        themeColor: color,
        visibility,
        status,
        priority,
      });
      if (saved !== false) {
        onClose();
      }
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="edit-project-backdrop"
            variants={modalBackdropVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            role="dialog"
            aria-modal="true"
            aria-label="Edit Project"
            onClick={(e) => {
              if (e.target === e.currentTarget && !isSaving) onClose();
            }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--dn-bg-overlay)] p-4 backdrop-blur-sm"
          >
            <motion.form
              key="edit-project-panel"
              variants={modalPanelVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              onSubmit={handleSave}
              className="relative w-full max-w-md overflow-hidden rounded-[var(--dn-radius-xl)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)] text-[var(--dn-text-primary)] shadow-[var(--dn-shadow-md)]"
            >
              {/* Header */}
              <div className="flex items-center justify-between border-b border-[var(--dn-border-subtle)] px-6 py-4">
                <h2 className="text-base font-semibold text-[var(--dn-text-primary)]">Edit Project Details</h2>
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={onClose}
                  aria-label="Close modal"
                  className="rounded-[var(--dn-radius-md)] p-1.5 text-[var(--dn-text-muted)] transition-colors hover:bg-[var(--dn-bg-elevated)] hover:text-[var(--dn-text-primary)] disabled:opacity-40"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Body */}
              <div className="space-y-4 p-6">
                <div>
                  <label htmlFor="edit-proj-name" className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--dn-text-muted)]">
                    Project Name
                  </label>
                  <input
                    id="edit-proj-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="h-9 w-full rounded-[var(--dn-radius-md)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-elevated)] px-3 text-sm text-[var(--dn-text-primary)] outline-none focus:border-[var(--dn-brand-primary)]"
                  />
                </div>

                <div>
                  <label htmlFor="edit-proj-desc" className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--dn-text-muted)]">
                    Description
                  </label>
                  <textarea
                    id="edit-proj-desc"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={3}
                    required
                    className="w-full resize-none rounded-[var(--dn-radius-md)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-elevated)] px-3 py-2 text-sm text-[var(--dn-text-primary)] outline-none focus:border-[var(--dn-brand-primary)]"
                  />
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label htmlFor="edit-proj-status" className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--dn-text-muted)]">
                      Status
                    </label>
                    <select
                      id="edit-proj-status"
                      value={status}
                      onChange={(e) => setStatus(e.target.value)}
                      className="h-9 w-full rounded-[var(--dn-radius-md)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-elevated)] px-2 text-xs font-medium text-[var(--dn-text-primary)] outline-none focus:border-[var(--dn-brand-primary)]"
                    >
                      <option value="Todo">Todo</option>
                      <option value="In Progress">In Progress</option>
                      <option value="In Review">In Review</option>
                      <option value="Completed">Completed</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="edit-proj-priority" className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--dn-text-muted)]">
                      Priority
                    </label>
                    <select
                      id="edit-proj-priority"
                      value={priority}
                      onChange={(e) => setPriority(e.target.value)}
                      className="h-9 w-full rounded-[var(--dn-radius-md)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-elevated)] px-2 text-xs font-medium text-[var(--dn-text-primary)] outline-none focus:border-[var(--dn-brand-primary)]"
                    >
                      <option value="Low">Low</option>
                      <option value="Medium">Medium</option>
                      <option value="High">High</option>
                      <option value="Critical">Critical</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="edit-proj-visibility" className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--dn-text-muted)]">
                      Visibility
                    </label>
                    <select
                      id="edit-proj-visibility"
                      value={visibility}
                      onChange={(e) => setVisibility(e.target.value)}
                      className="h-9 w-full rounded-[var(--dn-radius-md)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-elevated)] px-2 text-xs font-medium text-[var(--dn-text-primary)] outline-none focus:border-[var(--dn-brand-primary)]"
                    >
                      <option value="private">Private</option>
                      <option value="public">Public</option>
                    </select>
                  </div>
                </div>

                <div>
                  <span className="mb-2 block font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--dn-text-muted)]">
                    Accent Swatch
                  </span>
                  <div className="flex items-center gap-2.5">
                    {PROJECT_COLORS.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setColor(c)}
                        className={`h-6 w-6 rounded-full transition-transform ${
                          color === c ? 'scale-125 ring-2 ring-[var(--dn-text-primary)] ring-offset-2 ring-offset-[var(--dn-bg-surface)]' : 'hover:scale-110'
                        }`}
                        style={{ backgroundColor: c }}
                        aria-label={`Select color ${c}`}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="flex justify-end gap-2.5 border-t border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] px-6 py-4">
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={onClose}
                  className="rounded-[var(--dn-radius-md)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)] px-4 py-2 text-xs font-medium text-[var(--dn-text-secondary)] transition-colors hover:border-[var(--dn-border-strong)] hover:text-[var(--dn-text-primary)] disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="rounded-[var(--dn-radius-md)] bg-[var(--dn-brand-primary-btn)] px-4 py-2 text-xs font-semibold text-[var(--dn-brand-primary-fg)] transition-colors hover:bg-[var(--dn-brand-primary-hover)] disabled:opacity-50"
                >
                  {isSaving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
