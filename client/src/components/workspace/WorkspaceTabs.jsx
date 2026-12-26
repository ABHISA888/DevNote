import { motion } from 'motion/react';
import { WORKSPACE_TABS } from '../../constants/workspaceData';
import { DN_SPRING } from '../motion';

export default function WorkspaceTabs({
  activeTab,
  onTabChange,
  tasksCount = 0,
  notesHasPending = false,
}) {
  const handleKeyDown = (e, index) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      const next = WORKSPACE_TABS[(index + 1) % WORKSPACE_TABS.length];
      onTabChange(next.id);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      const prev = WORKSPACE_TABS[(index - 1 + WORKSPACE_TABS.length) % WORKSPACE_TABS.length];
      onTabChange(prev.id);
    } else if (e.key === 'Home') {
      e.preventDefault();
      onTabChange(WORKSPACE_TABS[0].id);
    } else if (e.key === 'End') {
      e.preventDefault();
      onTabChange(WORKSPACE_TABS[WORKSPACE_TABS.length - 1].id);
    }
  };

  return (
    <nav aria-label="Workspace sections" className="mx-auto mt-4 max-w-7xl px-4 sm:px-6 lg:px-8">
      <div
        role="tablist"
        aria-label="Workspace views"
        className="flex items-center gap-1 overflow-x-auto pb-px"
      >
        {WORKSPACE_TABS.map((tab, index) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              id={`workspace-tab-${tab.id}`}
              aria-selected={isActive}
              aria-controls={`workspace-panel-${tab.id}`}
              tabIndex={isActive ? 0 : -1}
              onClick={() => onTabChange(tab.id)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              className={`relative shrink-0 px-3.5 py-2.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)] ${
                isActive
                  ? 'text-[var(--dn-text-primary)]'
                  : 'text-[var(--dn-text-muted)] hover:text-[var(--dn-text-secondary)]'
              }`}
            >
              <span className="flex items-center gap-1.5">
                <span>{tab.label}</span>
                {tab.id === 'tasks' && tasksCount > 0 && (
                  <span className="rounded-[var(--dn-radius-sm)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] px-1.5 py-px font-mono text-[10px] font-medium text-[var(--dn-text-secondary)]">
                    {tasksCount}
                  </span>
                )}
                {tab.id === 'notes' && notesHasPending && (
                  <span
                    title="Unsaved note changes"
                    aria-label="Unsaved note changes"
                    className="h-1.5 w-1.5 rounded-full bg-[var(--dn-status-warning)]"
                  />
                )}
              </span>

              {isActive && (
                <motion.span
                  layoutId="workspace-active-tab"
                  transition={DN_SPRING}
                  aria-hidden="true"
                  className="absolute inset-x-1.5 bottom-0 h-0.5 rounded-full bg-[var(--dn-brand-primary)]"
                />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
