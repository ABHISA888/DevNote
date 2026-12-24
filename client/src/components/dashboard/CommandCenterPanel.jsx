import { motion } from 'motion/react';
import { ArrowUpRight, CheckSquare, FileText, Plus } from 'lucide-react';
import { Github } from '../common/BrandIcons';
import { DN_EASE } from '../motion';

export default function CommandCenterPanel({
  onNewProject,
  onImportGithub,
  onAddTask,
  onCreateNote,
}) {
  const actions = [
    {
      id: 'create-project',
      label: 'Create Project',
      hint: 'New workspace',
      icon: Plus,
      onClick: onNewProject,
      primary: true,
    },
    {
      id: 'import-github',
      label: 'Import GitHub Repo',
      hint: 'Sync repository',
      icon: Github,
      onClick: onImportGithub,
    },
    {
      id: 'create-task',
      label: 'Create Task',
      hint: 'Assign & track',
      icon: CheckSquare,
      onClick: onAddTask,
    },
    {
      id: 'create-note',
      label: 'Create Note',
      hint: 'Open notebook',
      icon: FileText,
      onClick: onCreateNote,
    },
  ];

  return (
    <section
      aria-labelledby="command-center-heading"
      className="rounded-[var(--dn-radius-xl)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] p-4 shadow-[var(--dn-shadow-xs)]"
    >
      <div className="mb-3 flex items-center justify-between px-1">
        <h2
          id="command-center-heading"
          className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--dn-text-muted)]"
        >
          Command Center
        </h2>
      </div>

      <div className="flex flex-col gap-1.5">
        {actions.map((action) => {
          const Icon = action.icon;
          return (
            <motion.button
              key={action.id}
              type="button"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.99 }}
              transition={{ duration: 0.14, ease: DN_EASE }}
              onClick={action.onClick}
              className={`group flex w-full items-center justify-between rounded-[var(--dn-radius-md)] border px-3 py-2.5 text-left transition-colors duration-[var(--dn-motion-fast)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)] ${
                action.primary
                  ? 'border-[var(--dn-brand-primary)]/40 bg-[var(--dn-brand-primary-subtle)] text-[var(--dn-text-primary)] hover:border-[var(--dn-brand-primary)]'
                  : 'border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] text-[var(--dn-text-primary)] hover:border-[var(--dn-border-default)] hover:bg-[var(--dn-bg-subtle)]'
              }`}
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-[var(--dn-radius-sm)] border transition-colors ${
                    action.primary
                      ? 'border-[var(--dn-brand-primary)]/30 bg-[var(--dn-bg-surface)] text-[var(--dn-brand-primary-text)]'
                      : 'border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] text-[var(--dn-text-secondary)] group-hover:text-[var(--dn-text-primary)]'
                  }`}
                >
                  <Icon size={14} aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <div className="truncate text-xs font-semibold text-[var(--dn-text-primary)]">
                    {action.label}
                  </div>
                  <div className="truncate text-[11px] text-[var(--dn-text-muted)]">
                    {action.hint}
                  </div>
                </div>
              </div>

              <ArrowUpRight
                size={13}
                aria-hidden="true"
                className="shrink-0 text-[var(--dn-text-muted)] transition-transform duration-[var(--dn-motion-fast)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--dn-text-primary)]"
              />
            </motion.button>
          );
        })}
      </div>
    </section>
  );
}
