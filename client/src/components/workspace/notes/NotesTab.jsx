import { forwardRef } from 'react';
import NotesWorkspace from './NotesWorkspace';

/**
 * Project Workspace Notes Tab.
 * Thin container forwarding `project`, verified `canEdit` permission,
 * ref guard methods, and `onPendingStateChange` to shared Stage 3 `NotesWorkspace`.
 */
const NotesTab = forwardRef(function NotesTab(
  { project, canEdit = true, onPendingStateChange },
  ref
) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <NotesWorkspace
        ref={ref}
        project={project}
        canEdit={canEdit}
        onPendingStateChange={onPendingStateChange}
      />
    </div>
  );
});

export default NotesTab;
