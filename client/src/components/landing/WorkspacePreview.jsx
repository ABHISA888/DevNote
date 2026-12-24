import { useState } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import {
  Check,
  CheckSquare,
  Eye,
  EyeOff,
  FileText,
  FolderKanban,
  GitBranch,
  GitFork,
  Key,
  Lock,
  Pin,
  Star,
} from 'lucide-react';
import { Github } from '../common/BrandIcons';
import { DN_EASE, DN_SPRING_SNAPPY } from '../motion';

const WORKSPACE_TABS = [
  { id: 'overview', label: 'Project Overview', icon: FolderKanban },
  { id: 'github', label: 'GitHub Sync', icon: GitBranch },
  { id: 'tasks', label: 'Task Collaboration', icon: CheckSquare },
  { id: 'notes', label: 'Developer Notes', icon: FileText },
  { id: 'env', label: 'Env Vault', icon: Key },
];

const INITIAL_DEMO_TASKS = [
  {
    id: 'demo-t1',
    title: 'Harden role-based project authorization',
    completed: true,
    priority: 'High',
    assignees: ['AB', 'DH'],
  },
  {
    id: 'demo-t2',
    title: 'Encrypt project secrets with AES-256-GCM',
    completed: false,
    priority: 'Critical',
    assignees: ['AB'],
  },
  {
    id: 'demo-t3',
    title: 'Sync repository README & branch metadata',
    completed: false,
    priority: 'Medium',
    assignees: ['DH', 'MK'],
  },
];

const DEMO_NOTES = [
  {
    id: 'adr-04',
    file: 'architecture-decisions.md',
    heading: 'ADR-04: Project Access & Secret Storage',
    summary:
      'Project permissions enforce Owner > Editor > Viewer across workspaces, tasks, notes, and environment configuration.',
    bullets: [
      'Owners manage team roles, invite links, and authenticated secret reveal.',
      'Editors collaborate on tasks, notes, and non-secret configuration values.',
    ],
  },
  {
    id: 'env-02',
    file: 'env-migration-checklist.md',
    heading: 'Encrypted Vault Rollout',
    summary:
      'Secret entries store authenticated ciphertext, 12-byte IV, and auth tag separately from non-secret workspace metadata.',
    bullets: [
      'Reveal requests carry Cache-Control: no-store and explicit rate limits.',
      'Masked placeholders render by default until an authorized Owner reveals.',
    ],
  },
];

const DEMO_ENV_VARS = [
  {
    key: 'MONGODB_URI',
    env: 'Production',
    isSecret: true,
    demoValue: 'mongodb+srv://demo-user:***@cluster.example.net/sample',
  },
  {
    key: 'ENV_ENCRYPTION_KEY',
    env: 'Production',
    isSecret: true,
    demoValue: 'sample-64-char-hex-demonstration-key-value-only',
  },
  {
    key: 'NODE_ENV',
    env: 'Production',
    isSecret: false,
    demoValue: 'production',
  },
];

/**
 * Interactive Midnight Studio workspace demonstration built exclusively with
 * explicitly labeled sample data. Never fetches authenticated user data.
 */
export default function WorkspacePreview({ activeTab: controlledTab, onTabChange }) {
  const [internalTab, setInternalTab] = useState('overview');
  const activeTab = controlledTab ?? internalTab;

  // Interactive local demo states
  const [demoPinned, setDemoPinned] = useState(true);
  const [demoFavorite, setDemoFavorite] = useState(true);
  const [demoTasks, setDemoTasks] = useState(INITIAL_DEMO_TASKS);
  const [selectedNoteId, setSelectedNoteId] = useState('adr-04');
  const [revealedKey, setRevealedKey] = useState(null);

  const handleSelectTab = (tabId) => {
    if (onTabChange) {
      onTabChange(tabId);
    } else {
      setInternalTab(tabId);
    }
  };

  const handleTabKeyDown = (e, currentIndex) => {
    let nextIndex = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      nextIndex = (currentIndex + 1) % WORKSPACE_TABS.length;
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      nextIndex = (currentIndex - 1 + WORKSPACE_TABS.length) % WORKSPACE_TABS.length;
    }
    if (nextIndex !== null) {
      e.preventDefault();
      handleSelectTab(WORKSPACE_TABS[nextIndex].id);
    }
  };

  const toggleDemoTask = (taskId) => {
    setDemoTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, completed: !t.completed } : t))
    );
  };

  const completedDemoCount = demoTasks.filter((t) => t.completed).length;
  const demoProgress = Math.round((completedDemoCount / demoTasks.length) * 100);
  const activeNote = DEMO_NOTES.find((n) => n.id === selectedNoteId) || DEMO_NOTES[0];

  return (
    <MotionConfig reducedMotion="user">
      <div className="overflow-hidden rounded-[var(--dn-radius-xl)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)] text-left shadow-[var(--dn-shadow-md)]">
        {/* Top Window Chrome */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--dn-border-subtle)] bg-[var(--dn-bg-subtle)] px-4 py-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <span
              aria-hidden="true"
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-[var(--dn-radius-sm)] bg-[var(--dn-brand-primary-btn)] font-mono text-[10px] font-semibold text-[var(--dn-brand-primary-fg)]"
            >
              DN
            </span>
            <span className="truncate font-mono text-xs font-semibold text-[var(--dn-text-primary)]">
              devnote-workspace
            </span>
            <span className="hidden rounded-[var(--dn-radius-sm)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--dn-text-muted)] sm:inline-block">
              Owner
            </span>
          </div>

          <span className="rounded-[var(--dn-radius-sm)] border border-[var(--dn-brand-primary)]/30 bg-[var(--dn-brand-primary-subtle)] px-2 py-0.5 font-mono text-[10px] font-medium text-[var(--dn-brand-primary-text)]">
            Interactive Preview · Sample Data
          </span>
        </div>

        {/* 2-Pane Midnight Studio Preview Layout */}
        <div className="grid grid-cols-1 md:grid-cols-12">
          {/* Module Selector Rail */}
          <div
            role="tablist"
            aria-label="DevNote workspace capabilities preview"
            className="flex overflow-x-auto border-b border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] p-2 md:col-span-4 md:flex-col md:gap-1 md:border-b-0 md:border-r md:p-3"
          >
            <p className="hidden px-2.5 pb-1 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--dn-text-muted)] md:block">
              Workspace Modules
            </p>
            {WORKSPACE_TABS.map(({ id, label, icon: Icon }, idx) => {
              const isSelected = activeTab === id;
              return (
                <button
                  key={id}
                  id={`preview-tab-${id}`}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  aria-controls={`preview-panel-${id}`}
                  onClick={() => handleSelectTab(id)}
                  onKeyDown={(e) => handleTabKeyDown(e, idx)}
                  className={`relative flex shrink-0 items-center gap-2 rounded-[var(--dn-radius-md)] px-3 py-2 text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)] ${
                    isSelected
                      ? 'bg-[var(--dn-brand-primary-subtle)] font-semibold text-[var(--dn-text-primary)]'
                      : 'font-medium text-[var(--dn-text-secondary)] hover:bg-[var(--dn-bg-elevated)] hover:text-[var(--dn-text-primary)]'
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="preview-active-tab-bar"
                      transition={DN_SPRING_SNAPPY}
                      aria-hidden="true"
                      className="absolute bottom-0 left-2 right-2 h-[2px] rounded-full bg-[var(--dn-brand-primary)] md:bottom-1.5 md:left-0 md:right-auto md:top-1.5 md:h-auto md:w-[2.5px]"
                    />
                  )}
                  <Icon
                    size={14}
                    aria-hidden="true"
                    className={
                      isSelected ? 'text-[var(--dn-brand-primary-text)]' : 'text-[var(--dn-text-muted)]'
                    }
                  />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>

          {/* Interactive Detail Canvas */}
          <div
            id={`preview-panel-${activeTab}`}
            role="tabpanel"
            aria-labelledby={`preview-tab-${activeTab}`}
            className="min-h-[300px] bg-[var(--dn-bg-canvas)]/55 p-4 sm:p-5 md:col-span-8"
          >
            <AnimatePresence mode="wait" initial={false}>
              {activeTab === 'overview' && (
                <motion.div
                  key="overview"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.18, ease: DN_EASE }}
                  className="space-y-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--dn-brand-primary-text)]">
                        Active Focus · Sample Workspace
                      </span>
                      <h3 className="mt-1 text-base font-semibold text-[var(--dn-text-primary)]">
                        DevNote Core Platform
                      </h3>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setDemoPinned((v) => !v)}
                        aria-pressed={demoPinned}
                        className={`inline-flex items-center gap-1 rounded-[var(--dn-radius-md)] border px-2 py-1 text-[11px] font-medium transition-colors ${
                          demoPinned
                            ? 'border-[var(--dn-brand-primary)]/50 bg-[var(--dn-brand-primary-subtle)] text-[var(--dn-brand-primary-text)]'
                            : 'border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] text-[var(--dn-text-muted)]'
                        }`}
                      >
                        <Pin size={11} aria-hidden="true" />
                        <span>{demoPinned ? 'Pinned' : 'Pin'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setDemoFavorite((v) => !v)}
                        aria-pressed={demoFavorite}
                        aria-label="Toggle sample favorite"
                        className={`inline-flex h-7 w-7 items-center justify-center rounded-[var(--dn-radius-md)] border transition-colors ${
                          demoFavorite
                            ? 'border-[var(--dn-brand-primary)]/50 bg-[var(--dn-brand-primary-subtle)] text-[var(--dn-brand-primary-text)]'
                            : 'border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] text-[var(--dn-text-muted)]'
                        }`}
                      >
                        <Star size={12} className={demoFavorite ? 'fill-current' : ''} aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                    {[
                      { label: 'Status', value: 'In Progress' },
                      { label: 'Access Control', value: 'Owner / Editor / Viewer' },
                      { label: 'Tech Stack', value: 'React, Express, Mongo' },
                    ].map((meta) => (
                      <div
                        key={meta.label}
                        className="rounded-[var(--dn-radius-md)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] p-2.5"
                      >
                        <p className="font-mono text-[10px] uppercase tracking-[0.06em] text-[var(--dn-text-muted)]">
                          {meta.label}
                        </p>
                        <p className="mt-1 truncate text-xs font-semibold text-[var(--dn-text-primary)]">
                          {meta.value}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="rounded-[var(--dn-radius-lg)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] p-3.5">
                    <div className="flex items-center justify-between font-mono text-[11px]">
                      <span className="text-[var(--dn-text-secondary)]">
                        Sample checklist progress ({completedDemoCount}/{demoTasks.length} tasks)
                      </span>
                      <span className="font-semibold text-[var(--dn-text-primary)]">{demoProgress}%</span>
                    </div>
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--dn-bg-muted)]">
                      <motion.div
                        className="h-full rounded-full bg-[var(--dn-brand-primary)]"
                        animate={{ width: `${demoProgress}%` }}
                        transition={{ duration: 0.3, ease: DN_EASE }}
                      />
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === 'github' && (
                <motion.div
                  key="github"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.18, ease: DN_EASE }}
                  className="space-y-3.5"
                >
                  <div className="rounded-[var(--dn-radius-lg)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Github size={15} className="text-[var(--dn-text-primary)]" aria-hidden="true" />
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
                          <GitFork size={11} aria-hidden="true" />
                          README.md synced
                        </span>
                      </div>
                    </div>

                    <div className="mt-3 rounded-[var(--dn-radius-md)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] p-3 font-mono text-[11px] leading-relaxed text-[var(--dn-text-secondary)]">
                      <p className="font-semibold text-[var(--dn-text-primary)]"># DevNote Workspace</p>
                      <p className="mt-1 text-[var(--dn-text-muted)]">
                        Connected repository overview, branch status, contributors, and workspace README rendered alongside tasks and notes.
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === 'tasks' && (
                <motion.div
                  key="tasks"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.18, ease: DN_EASE }}
                  className="space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[var(--dn-text-primary)]">
                      Click a sample task to toggle state
                    </span>
                    <span className="font-mono text-[11px] text-[var(--dn-text-muted)]">
                      {completedDemoCount}/{demoTasks.length} completed
                    </span>
                  </div>

                  <div className="divide-y divide-[var(--dn-border-subtle)] overflow-hidden rounded-[var(--dn-radius-lg)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)]">
                    {demoTasks.map((task) => (
                      <button
                        key={task.id}
                        type="button"
                        onClick={() => toggleDemoTask(task.id)}
                        className="flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left transition-colors hover:bg-[var(--dn-bg-elevated)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--dn-border-focus)]"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span
                            className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-[var(--dn-radius-sm)] border ${
                              task.completed
                                ? 'border-[var(--dn-brand-primary)] bg-[var(--dn-brand-primary)] text-[var(--dn-brand-primary-fg)]'
                                : 'border-[var(--dn-border-default)] bg-[var(--dn-bg-elevated)]'
                            }`}
                          >
                            {task.completed && <Check size={10} strokeWidth={3} aria-hidden="true" />}
                          </span>
                          <span
                            className={`truncate text-xs font-medium ${
                              task.completed
                                ? 'line-through text-[var(--dn-text-muted)]'
                                : 'text-[var(--dn-text-primary)]'
                            }`}
                          >
                            {task.title}
                          </span>
                        </div>

                        <div className="flex shrink-0 items-center gap-2">
                          <span className="hidden font-mono text-[10px] text-[var(--dn-text-muted)] sm:inline">
                            {task.priority}
                          </span>
                          <div className="flex -space-x-1.5" aria-label="Sample GitHub assignees">
                            {task.assignees.map((initials) => (
                              <span
                                key={initials}
                                className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-[var(--dn-bg-surface)] bg-[var(--dn-brand-primary-btn)] font-mono text-[9px] font-semibold text-[var(--dn-brand-primary-fg)]"
                              >
                                {initials}
                              </span>
                            ))}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}

              {activeTab === 'notes' && (
                <motion.div
                  key="notes"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.18, ease: DN_EASE }}
                  className="space-y-3"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    {DEMO_NOTES.map((note) => (
                      <button
                        key={note.id}
                        type="button"
                        onClick={() => setSelectedNoteId(note.id)}
                        className={`rounded-[var(--dn-radius-md)] border px-2.5 py-1 font-mono text-[11px] transition-colors ${
                          note.id === activeNote.id
                            ? 'border-[var(--dn-brand-primary)]/50 bg-[var(--dn-brand-primary-subtle)] text-[var(--dn-brand-primary-text)]'
                            : 'border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] text-[var(--dn-text-muted)] hover:text-[var(--dn-text-primary)]'
                        }`}
                      >
                        {note.file}
                      </button>
                    ))}
                  </div>

                  <div className="space-y-2.5 rounded-[var(--dn-radius-lg)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] p-4 text-xs leading-relaxed">
                    <p className="font-serif text-base font-medium text-[var(--dn-text-primary)]">
                      {activeNote.heading}
                    </p>
                    <p className="text-[var(--dn-text-secondary)]">{activeNote.summary}</p>
                    <ul className="list-disc space-y-1 pl-4 text-[var(--dn-text-muted)]">
                      {activeNote.bullets.map((b) => (
                        <li key={b}>{b}</li>
                      ))}
                    </ul>
                  </div>
                </motion.div>
              )}

              {activeTab === 'env' && (
                <motion.div
                  key="env"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.18, ease: DN_EASE }}
                  className="space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[var(--dn-text-primary)]">
                      Environment Vault (Demo)
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono text-[10px] text-[var(--dn-brand-primary-text)]">
                      <Lock size={10} aria-hidden="true" />
                      AES-256-GCM · Owner-only reveal
                    </span>
                  </div>

                  <div className="divide-y divide-[var(--dn-border-subtle)] overflow-hidden rounded-[var(--dn-radius-lg)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)]">
                    {DEMO_ENV_VARS.map((item) => {
                      const isRevealed = revealedKey === item.key;
                      return (
                        <div
                          key={item.key}
                          className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 text-xs"
                        >
                          <div className="flex min-w-0 items-center gap-2">
                            <span className="font-mono text-[11px] font-semibold text-[var(--dn-text-primary)]">
                              {item.key}
                            </span>
                            <span className="rounded-[var(--dn-radius-sm)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] px-1.5 py-0.5 text-[10px] text-[var(--dn-text-muted)]">
                              {item.env}
                            </span>
                          </div>

                          <div className="flex items-center gap-2 font-mono text-[11px]">
                            {item.isSecret ? (
                              <>
                                <span className="max-w-[180px] truncate text-[var(--dn-text-muted)] sm:max-w-[230px]">
                                  {isRevealed ? item.demoValue : '••••••••••••'}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => setRevealedKey(isRevealed ? null : item.key)}
                                  className="inline-flex items-center gap-1 rounded-[var(--dn-radius-sm)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] px-2 py-0.5 text-[10px] text-[var(--dn-text-secondary)] hover:border-[var(--dn-border-default)] hover:text-[var(--dn-text-primary)]"
                                >
                                  {isRevealed ? (
                                    <EyeOff size={10} aria-hidden="true" />
                                  ) : (
                                    <Eye size={10} aria-hidden="true" />
                                  )}
                                  <span>{isRevealed ? 'Hide' : 'Demo reveal'}</span>
                                </button>
                              </>
                            ) : (
                              <span className="text-[var(--dn-text-secondary)]">{item.demoValue}</span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </MotionConfig>
  );
}
