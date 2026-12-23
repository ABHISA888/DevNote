import { useState } from 'react';
import {
  FolderKanban,
  CheckSquare,
  FileText,
  Key,
  GitBranch,
  Star,
  GitFork,
  Lock,
  Eye,
  Pin,
} from 'lucide-react';
import { Github } from '../common/BrandIcons';

const WORKSPACE_TABS = [
  { id: 'overview', label: 'Overview & GitHub', icon: FolderKanban },
  { id: 'tasks', label: 'Tasks', icon: CheckSquare },
  { id: 'notes', label: 'Notes', icon: FileText },
  { id: 'env', label: 'Env Vault', icon: Key },
];

const SAMPLE_TASKS = [
  {
    title: 'Harden role-based project authorization',
    status: 'Completed',
    priority: 'High',
    assignees: ['AB', 'DH'],
  },
  {
    title: 'Encrypt production env secrets (AES-256-GCM)',
    status: 'In Progress',
    priority: 'Critical',
    assignees: ['AB'],
  },
  {
    title: 'Document workspace onboarding API endpoints',
    status: 'Review',
    priority: 'Medium',
    assignees: ['DH', 'MK'],
  },
  {
    title: 'Verify repository commit sync metadata',
    status: 'Todo',
    priority: 'Low',
    assignees: ['AB', 'MK'],
  },
];

const SAMPLE_ENV_VARS = [
  { key: 'MONGODB_URI', env: 'Production', isSecret: true },
  { key: 'ENV_ENCRYPTION_KEY', env: 'Production', isSecret: true },
  { key: 'NODE_ENV', env: 'Production', isSecret: false, value: 'production' },
  { key: 'CLIENT_URL', env: 'Development', isSecret: false, value: 'http://localhost:5173' },
];

/**
 * Genuine DevNote workspace interface preview built directly from real DevNote
 * domain modules (Projects, GitHub Repo sync, Tasks with multi-assignees,
 * Markdown Notes, and AES-256-GCM Environment Vault).
 */
export default function WorkspacePreview({ activeTab: controlledTab, onTabChange }) {
  const [internalTab, setInternalTab] = useState('overview');
  const activeTab = controlledTab ?? internalTab;

  const handleSelectTab = (tabId) => {
    if (onTabChange) {
      onTabChange(tabId);
    } else {
      setInternalTab(tabId);
    }
  };

  return (
    <div className="overflow-hidden rounded-[var(--dn-radius-xl)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)] shadow-[var(--dn-shadow-md)]">
      {/* ── Workspace Chrome Header ── */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--dn-border-subtle)] bg-[var(--dn-bg-subtle)] px-4 py-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <span
            aria-hidden="true"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[var(--dn-radius-md)] bg-[var(--dn-brand-primary)] font-mono text-[11px] font-semibold text-[var(--dn-brand-primary-fg)]"
          >
            DN
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="truncate text-xs font-semibold text-[var(--dn-text-primary)]">
                devnote-workspace
              </span>
              <span className="rounded-[var(--dn-radius-sm)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[var(--dn-text-muted)]">
                Fullstack
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 text-[11px] text-[var(--dn-text-muted)]">
          <span className="inline-flex items-center gap-1 rounded-[var(--dn-radius-sm)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] px-2 py-0.5 font-medium text-[var(--dn-text-secondary)]">
            <Pin size={10} className="text-[var(--dn-accent-champagne-text)]" aria-hidden="true" />
            Owner
          </span>
        </div>
      </div>

      {/* ── Interactive Module Tabs ── */}
      <div
        role="tablist"
        aria-label="DevNote workspace preview modules"
        className="flex overflow-x-auto border-b border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] px-3"
      >
        {WORKSPACE_TABS.map(({ id, label, icon: Icon }) => {
          const isSelected = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => handleSelectTab(id)}
              className={`relative flex shrink-0 items-center gap-1.5 px-3 py-2.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--dn-border-focus)] ${
                isSelected
                  ? 'text-[var(--dn-text-primary)] font-semibold'
                  : 'text-[var(--dn-text-muted)] hover:text-[var(--dn-text-primary)]'
              }`}
            >
              <Icon size={13} aria-hidden="true" />
              <span>{label}</span>
              {isSelected && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-2 bottom-0 h-[2px] rounded-t-full bg-[var(--dn-brand-primary)]"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* ── Module Preview Body ── */}
      <div className="p-4 sm:p-5 min-h-[296px] bg-[var(--dn-bg-surface)]">
        {activeTab === 'overview' && (
          <div className="space-y-4">
            {/* Project metadata grid */}
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {[
                { label: 'Status', value: 'In Progress' },
                { label: 'Visibility', value: 'Private' },
                { label: 'Roles', value: 'Owner / Editor / Viewer' },
                { label: 'Stack', value: 'React, Express, Mongo' },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-[var(--dn-radius-md)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] p-2.5"
                >
                  <p className="text-[10px] font-medium uppercase tracking-[0.06em] text-[var(--dn-text-muted)]">
                    {item.label}
                  </p>
                  <p className="mt-1 truncate text-xs font-semibold text-[var(--dn-text-primary)]">
                    {item.value}
                  </p>
                </div>
              ))}
            </div>

            {/* GitHub repository summary */}
            <div className="rounded-[var(--dn-radius-lg)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Github size={14} className="text-[var(--dn-text-primary)]" aria-hidden="true" />
                  <span className="font-mono text-xs font-semibold text-[var(--dn-text-primary)]">
                    ABHISA888/DevNote
                  </span>
                </div>
                <div className="flex items-center gap-3 font-mono text-[11px] text-[var(--dn-text-muted)]">
                  <span className="inline-flex items-center gap-1">
                    <GitBranch size={11} aria-hidden="true" />
                    main
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Star size={11} aria-hidden="true" />
                    Repo sync
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <GitFork size={11} aria-hidden="true" />
                    README.md
                  </span>
                </div>
              </div>

              <div className="mt-3 rounded-[var(--dn-radius-md)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-canvas)] p-3 font-mono text-[11px] leading-relaxed text-[var(--dn-text-secondary)]">
                <p className="font-semibold text-[var(--dn-text-primary)]"># DevNote Workspace</p>
                <p className="mt-1 text-[var(--dn-text-muted)]">
                  Imported README, contributors, commit metadata, and task board context stay linked inside one workspace.
                </p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'tasks' && (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between pb-1">
              <span className="text-xs font-semibold text-[var(--dn-text-primary)]">
                Project Tasks
              </span>
              <span className="font-mono text-[11px] text-[var(--dn-text-muted)]">
                Multi-assignee workflow
              </span>
            </div>
            <div className="divide-y divide-[var(--dn-border-subtle)] rounded-[var(--dn-radius-lg)] border border-[var(--dn-border-subtle)]">
              {SAMPLE_TASKS.map((task) => (
                <div
                  key={task.title}
                  className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 text-xs"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-[var(--dn-text-primary)]">
                      {task.title}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-[var(--dn-radius-sm)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-subtle)] px-2 py-0.5 text-[10px] font-medium text-[var(--dn-text-secondary)]">
                      {task.status}
                    </span>
                    <span className="font-mono text-[10px] text-[var(--dn-text-muted)]">
                      {task.priority}
                    </span>
                    <div className="flex -space-x-1.5" aria-label="GitHub assignees">
                      {task.assignees.map((initials) => (
                        <span
                          key={initials}
                          className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-[var(--dn-bg-surface)] bg-[var(--dn-brand-primary)] font-mono text-[9px] font-semibold text-[var(--dn-brand-primary-fg)]"
                        >
                          {initials}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'notes' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Pin size={12} className="text-[var(--dn-accent-champagne-text)]" aria-hidden="true" />
                <span className="text-xs font-semibold text-[var(--dn-text-primary)]">
                  architecture-decisions.md
                </span>
              </div>
              <span className="rounded-[var(--dn-radius-sm)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-subtle)] px-2 py-0.5 text-[10px] font-medium text-[var(--dn-text-muted)]">
                Markdown
              </span>
            </div>
            <div className="rounded-[var(--dn-radius-lg)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-canvas)] p-4 space-y-2.5 text-xs leading-relaxed">
              <p className="font-serif text-base font-medium text-[var(--dn-text-primary)]">
                ADR-04: Project Access &amp; Secret Storage
              </p>
              <p className="text-[var(--dn-text-secondary)]">
                Project permissions follow <code className="font-mono text-[11px]">Owner &gt; Editor &gt; Viewer</code> across tasks, notes, and environment configuration.
              </p>
              <ul className="space-y-1 pl-4 list-disc text-[var(--dn-text-muted)]">
                <li>Owners manage team roles, invite links, and secret reveal.</li>
                <li>Editors collaborate on tasks, notes, and non-secret env keys.</li>
              </ul>
            </div>
          </div>
        )}

        {activeTab === 'env' && (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between pb-1">
              <span className="text-xs font-semibold text-[var(--dn-text-primary)]">
                Environment Vault
              </span>
              <span className="inline-flex items-center gap-1 font-mono text-[10px] text-[var(--dn-brand-primary)]">
                <Lock size={10} aria-hidden="true" />
                AES-256-GCM encrypted
              </span>
            </div>
            <div className="divide-y divide-[var(--dn-border-subtle)] rounded-[var(--dn-radius-lg)] border border-[var(--dn-border-subtle)]">
              {SAMPLE_ENV_VARS.map((item) => (
                <div
                  key={item.key}
                  className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 text-xs"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="font-mono text-[11px] font-semibold text-[var(--dn-text-primary)]">
                      {item.key}
                    </span>
                    <span className="rounded-[var(--dn-radius-sm)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-subtle)] px-1.5 py-0.5 text-[10px] text-[var(--dn-text-muted)]">
                      {item.env}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 font-mono text-[11px]">
                    {item.isSecret ? (
                      <>
                        <span className="tracking-widest text-[var(--dn-text-muted)]">
                          ••••••••••••
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-[var(--dn-radius-sm)] border border-[var(--dn-border-subtle)] px-1.5 py-0.5 text-[10px] text-[var(--dn-text-secondary)]">
                          <Eye size={10} aria-hidden="true" />
                          Owner reveal
                        </span>
                      </>
                    ) : (
                      <span className="text-[var(--dn-text-secondary)]">{item.value}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
