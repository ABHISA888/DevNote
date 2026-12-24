import ActionButton from './ActionButton';
import { Plus, CheckSquare, FileText, Code2 } from 'lucide-react';
import { Github } from '../common/BrandIcons';

export default function QuickActions({
  onNewProject,
  onAddTask,
  onCreateNote,
  onSaveApi,
  onImportGithub,
}) {
  return (
    <div className="mb-8 flex flex-wrap items-center gap-3">
      <ActionButton
        label="New Project"
        icon={Plus}
        variant="primary"
        magnetic
        onClick={onNewProject}
      />
      <ActionButton
        label="Add Task"
        icon={CheckSquare}
        variant="outline"
        onClick={onAddTask}
      />
      <ActionButton
        label="Create Note"
        icon={FileText}
        variant="outline"
        onClick={onCreateNote}
      />
      {onSaveApi && (
        <ActionButton
          label="Save API"
          icon={Code2}
          variant="outline"
          onClick={onSaveApi}
        />
      )}

      <div className="hidden flex-1 sm:block" />

      <ActionButton
        label="Import GitHub Repository"
        icon={Github}
        variant="dark"
        magnetic
        onClick={onImportGithub}
      />
    </div>
  );
}
