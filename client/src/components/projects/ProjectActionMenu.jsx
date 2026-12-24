import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Eye, MoreVertical, Pencil, Trash2 } from 'lucide-react';
import { dropdownVariants } from '../motion';

export default function ProjectActionMenu({
  projectId,
  projectName = 'project',
  canEdit = true,
  canDelete = false,
  onEdit,
  onDelete,
}) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!open) return undefined;
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  const handleAction = (e, fn) => {
    e.stopPropagation();
    setOpen(false);
    fn?.();
  };

  return (
    <div className="relative" ref={menuRef} onClick={(e) => e.stopPropagation()}>
      <button
        id={`action-menu-trigger-${projectId}`}
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setOpen((prev) => !prev);
        }}
        aria-label={`Actions for ${projectName}`}
        aria-haspopup="menu"
        aria-expanded={open}
        className="flex h-7 w-7 items-center justify-center rounded-[var(--dn-radius-md)] text-[var(--dn-text-muted)] transition-colors hover:bg-[var(--dn-bg-subtle)] hover:text-[var(--dn-text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
      >
        <MoreVertical size={15} aria-hidden="true" />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            key={`menu-${projectId}`}
            role="menu"
            aria-label={`Actions for ${projectName}`}
            variants={dropdownVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            className="absolute right-0 top-full z-40 mt-1.5 w-44 origin-top-right rounded-[var(--dn-radius-xl)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)] p-1.5 shadow-[var(--dn-shadow-md)]"
          >
            <button
              id={`action-view-${projectId}`}
              type="button"
              role="menuitem"
              onClick={(e) => handleAction(e, () => navigate(`/project/${projectId}`))}
              className="flex w-full items-center gap-2 rounded-[var(--dn-radius-md)] px-2.5 py-2 text-left text-xs font-medium text-[var(--dn-text-secondary)] transition-colors hover:bg-[var(--dn-bg-elevated)] hover:text-[var(--dn-text-primary)]"
            >
              <Eye size={13} className="text-[var(--dn-text-muted)]" aria-hidden="true" />
              <span>Open Workspace</span>
            </button>

            {canEdit && onEdit && (
              <button
                id={`action-edit-${projectId}`}
                type="button"
                role="menuitem"
                onClick={(e) => handleAction(e, onEdit)}
                className="flex w-full items-center gap-2 rounded-[var(--dn-radius-md)] px-2.5 py-2 text-left text-xs font-medium text-[var(--dn-text-secondary)] transition-colors hover:bg-[var(--dn-bg-elevated)] hover:text-[var(--dn-text-primary)]"
              >
                <Pencil size={13} className="text-[var(--dn-text-muted)]" aria-hidden="true" />
                <span>Edit Project</span>
              </button>
            )}

            {canDelete && onDelete && (
              <>
                <div className="my-1 h-px bg-[var(--dn-border-subtle)]" />
                <button
                  id={`action-delete-${projectId}`}
                  type="button"
                  role="menuitem"
                  onClick={(e) => handleAction(e, onDelete)}
                  className="flex w-full items-center gap-2 rounded-[var(--dn-radius-md)] px-2.5 py-2 text-left text-xs font-semibold text-[var(--dn-status-danger)] transition-colors hover:bg-[var(--dn-status-danger-bg)]"
                >
                  <Trash2 size={13} aria-hidden="true" />
                  <span>Delete Project</span>
                </button>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
