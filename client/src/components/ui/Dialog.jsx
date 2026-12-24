import { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';

/**
 * Accessible modal dialog built on the native <dialog> element (showModal),
 * leveraging top-layer rendering, built-in focus containment, Esc dismissal,
 * and overscroll containment.
 */
export default function Dialog({
  open = false,
  onClose,
  title,
  description,
  dismissible = true,
  footer = null,
  maxWidthClass = 'max-w-md',
  className = '',
  children,
}) {
  const dialogRef = useRef(null);
  const titleId = useId();
  const descriptionId = useId();
  const pressedOutsideRef = useRef(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    dialog.setAttribute('closedby', dismissible ? 'any' : 'closerequest');

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open, dismissible]);

  const handleClose = () => {
    if (dialogRef.current) {
      dialogRef.current.returnValue = '';
    }
    onClose?.();
  };

  const handleCancel = (e) => {
    if (!dismissible) {
      e.preventDefault();
    }
  };

  const isOutsideDialog = (e, dialog) => {
    const rect = dialog.getBoundingClientRect();
    return (
      e.clientX < rect.left ||
      e.clientX > rect.right ||
      e.clientY < rect.top ||
      e.clientY > rect.bottom
    );
  };

  // Fallback for browsers without native closedby="any" support
  const handlePointerDown = (e) => {
    if (!dismissible || !dialogRef.current) return;
    if ('closedBy' in HTMLDialogElement.prototype) return;
    pressedOutsideRef.current = isOutsideDialog(e, dialogRef.current);
  };

  const handlePointerUp = (e) => {
    if (!dismissible || !dialogRef.current) return;
    if ('closedBy' in HTMLDialogElement.prototype) return;
    if (pressedOutsideRef.current && isOutsideDialog(e, dialogRef.current)) {
      dialogRef.current.close();
    }
    pressedOutsideRef.current = false;
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={title ? titleId : undefined}
      aria-describedby={description ? descriptionId : undefined}
      onClose={handleClose}
      onCancel={handleCancel}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      className={`dn-dialog w-full ${maxWidthClass} rounded-[var(--dn-radius-xl)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)] p-0 text-[var(--dn-text-primary)] shadow-[var(--dn-shadow-md)] m-auto ${className}`.trim()}
    >
      <div className="p-6">
        {(title || dismissible) && (
          <div className="flex items-start justify-between gap-4 mb-4">
            <div>
              {title && (
                <h1
                  id={titleId}
                  className="text-base font-semibold tracking-[-0.015em] text-[var(--dn-text-primary)]"
                >
                  {title}
                </h1>
              )}
              {description && (
                <p id={descriptionId} className="mt-1 text-xs text-[var(--dn-text-muted)]">
                  {description}
                </p>
              )}
            </div>
            {dismissible && (
              <button
                type="button"
                onClick={() => dialogRef.current?.close()}
                aria-label="Close dialog"
                className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-[var(--dn-radius-md)] text-[var(--dn-text-muted)] transition-colors hover:bg-[var(--dn-bg-subtle)] hover:text-[var(--dn-text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
              >
                <X size={15} aria-hidden="true" />
              </button>
            )}
          </div>
        )}

        <div className="text-sm text-[var(--dn-text-secondary)]">{children}</div>

        {footer && (
          <div className="mt-6 flex items-center justify-end gap-2 border-t border-[var(--dn-border-subtle)] pt-4">
            {footer}
          </div>
        )}
      </div>
    </dialog>
  );
}
