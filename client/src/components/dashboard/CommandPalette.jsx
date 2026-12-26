import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import {
  ArrowRight,
  CheckSquare,
  FileText,
  FolderGit2,
  LayoutDashboard,
  Plus,
  Search,
  Settings,
} from 'lucide-react';
import { Github } from '../common/BrandIcons';
import { modalBackdropVariants, modalPanelVariants } from '../motion';

export default function CommandPalette({
  isOpen = false,
  onClose,
  projects = [],
  onCreateProject,
  onImportGithub,
  onCreateTask,
  onNavigate,
}) {
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const previousFocusRef = useRef(null);
  const itemRefs = useRef([]);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  // Capture trigger focus when opening and restore it cleanly on close
  useEffect(() => {
    if (isOpen) {
      previousFocusRef.current = document.activeElement;
      setQuery('');
      setActiveIndex(0);
      const timer = requestAnimationFrame(() => {
        inputRef.current?.focus();
      });
      return () => cancelAnimationFrame(timer);
    }

    if (previousFocusRef.current && typeof previousFocusRef.current.focus === 'function') {
      const target = previousFocusRef.current;
      previousFocusRef.current = null;
      requestAnimationFrame(() => {
        if (document.contains(target)) {
          target.focus();
        }
      });
    }
    return undefined;
  }, [isOpen]);

  const allItems = useMemo(() => {
    const actions = [
      {
        id: 'action-create-project',
        group: 'Actions',
        label: 'Create Project',
        hint: 'Initialize a new DevNote workspace',
        icon: Plus,
        keywords: 'new project workspace create',
        run: () => onCreateProject?.(),
      },
      {
        id: 'action-import-github',
        group: 'Actions',
        label: 'Import GitHub Repository',
        hint: 'Connect an existing repository',
        icon: Github,
        keywords: 'import github repo clone link',
        run: () => onImportGithub?.(),
      },
      {
        id: 'action-create-task',
        group: 'Actions',
        label: 'Create Task',
        hint: 'Add a task to an authorized project',
        icon: CheckSquare,
        keywords: 'add task todo issue create',
        run: () => onCreateTask?.(),
      },
    ];

    const goTo = (path, label) => {
      if (onNavigate) {
        onNavigate(path, label);
      } else {
        navigate(path);
      }
    };

    const destinations = [
      {
        id: 'nav-dashboard',
        group: 'Navigation',
        label: 'Dashboard',
        hint: 'Command Center overview',
        icon: LayoutDashboard,
        keywords: 'home overview command center',
        run: () => goTo('/dashboard', 'Dashboard'),
      },
      {
        id: 'nav-projects',
        group: 'Navigation',
        label: 'Projects',
        hint: 'Browse all workspaces',
        icon: FolderGit2,
        keywords: 'workspaces repos list',
        run: () => goTo('/projects', 'Projects'),
      },
      {
        id: 'nav-tasks',
        group: 'Navigation',
        label: 'Tasks',
        hint: 'Global task queue',
        icon: CheckSquare,
        keywords: 'todos work queue board',
        run: () => goTo('/tasks', 'Tasks'),
      },
      {
        id: 'nav-notes',
        group: 'Navigation',
        label: 'Notes',
        hint: 'Technical notebooks',
        icon: FileText,
        keywords: 'markdown docs notes create note',
        run: () => goTo('/notes', 'Notes'),
      },
      {
        id: 'nav-settings',
        group: 'Navigation',
        label: 'Settings',
        hint: 'Workspace & account preferences',
        icon: Settings,
        keywords: 'preferences theme account',
        run: () => goTo('/settings', 'Settings'),
      },
    ];

    const workspaceItems = (Array.isArray(projects) ? projects : []).map((project) => {
      const pid = project._id || project.id;
      const stack = Array.isArray(project.techStack) ? project.techStack.join(', ') : '';
      return {
        id: `project-${pid}`,
        group: 'Workspaces',
        label: project.name || 'Untitled Project',
        hint: stack ? `${project.status || 'Todo'} · ${stack}` : project.status || 'Workspace',
        icon: FolderGit2,
        keywords: `${project.name || ''} ${project.status || ''} ${stack}`,
        run: () => pid && goTo(`/project/${pid}`, project.name || 'Project Workspace'),
      };
    });

    return [...actions, ...destinations, ...workspaceItems];
  }, [projects, navigate, onCreateProject, onImportGithub, onCreateTask, onNavigate]);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allItems.slice(0, 14);
    return allItems
      .filter((item) =>
        `${item.label} ${item.hint} ${item.keywords} ${item.group}`.toLowerCase().includes(q)
      )
      .slice(0, 16);
  }, [allItems, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (!isOpen) return;
    const node = itemRefs.current[activeIndex];
    if (node && typeof node.scrollIntoView === 'function') {
      node.scrollIntoView({ block: 'nearest' });
    }
  }, [activeIndex, isOpen]);

  const executeItem = (item) => {
    if (!item) return;
    onClose?.();
    item.run();
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      onClose?.();
      return;
    }
    if (filteredItems.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % filteredItems.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + filteredItems.length) % filteredItems.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      executeItem(filteredItems[activeIndex]);
    }
  };

  const activeItem = filteredItems[activeIndex];

  // Group filtered results while preserving flat index lookup
  const groupedSections = useMemo(() => {
    const map = new Map();
    filteredItems.forEach((item, flatIdx) => {
      if (!map.has(item.group)) map.set(item.group, []);
      map.get(item.group).push({ ...item, flatIdx });
    });
    return Array.from(map.entries());
  }, [filteredItems]);

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="command-palette-backdrop"
            variants={modalBackdropVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            onClick={(e) => {
              if (e.target === e.currentTarget) onClose?.();
            }}
            className="fixed inset-0 z-[90] flex items-start justify-center bg-[var(--dn-bg-overlay)] px-4 pt-[12vh] backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-label="Command palette"
          >
            <motion.div
              key="command-palette-panel"
              variants={modalPanelVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              onKeyDown={handleKeyDown}
              className="w-full max-w-xl overflow-hidden rounded-[var(--dn-radius-xl)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)] shadow-[var(--dn-shadow-md)]"
            >
              {/* Search Input Header */}
              <div className="flex items-center gap-3 border-b border-[var(--dn-border-subtle)] px-4 py-3">
                <Search
                  size={16}
                  aria-hidden="true"
                  className="shrink-0 text-[var(--dn-brand-primary-text)]"
                />
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  role="combobox"
                  aria-expanded="true"
                  aria-controls="dn-command-listbox"
                  aria-activedescendant={activeItem ? `cmd-opt-${activeItem.id}` : undefined}
                  placeholder="Type a command or jump to a workspace..."
                  className="w-full bg-transparent text-sm text-[var(--dn-text-primary)] placeholder:text-[var(--dn-text-muted)] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={onClose}
                  className="shrink-0 rounded-[var(--dn-radius-sm)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--dn-text-muted)] hover:text-[var(--dn-text-primary)]"
                >
                  ESC
                </button>
              </div>

              {/* Command Results List */}
              <div
                id="dn-command-listbox"
                role="listbox"
                aria-label="Available commands and workspaces"
                className="max-h-[54vh] overflow-y-auto p-2"
              >
                {filteredItems.length === 0 ? (
                  <div className="px-4 py-8 text-center text-xs text-[var(--dn-text-muted)]">
                    No matching commands or workspaces found.
                  </div>
                ) : (
                  groupedSections.map(([groupName, entries]) => (
                    <div key={groupName} className="mb-2 last:mb-0">
                      <div className="px-2.5 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--dn-text-muted)]">
                        {groupName}
                      </div>
                      <div className="flex flex-col gap-0.5">
                        {entries.map((item) => {
                          const Icon = item.icon;
                          const isSelected = item.flatIdx === activeIndex;
                          return (
                            <button
                              key={item.id}
                              id={`cmd-opt-${item.id}`}
                              ref={(el) => {
                                itemRefs.current[item.flatIdx] = el;
                              }}
                              type="button"
                              role="option"
                              aria-selected={isSelected}
                              onMouseEnter={() => setActiveIndex(item.flatIdx)}
                              onClick={() => executeItem(item)}
                              className={`flex w-full items-center justify-between gap-3 rounded-[var(--dn-radius-md)] px-2.5 py-2 text-left transition-colors ${
                                isSelected
                                  ? 'bg-[var(--dn-brand-primary-subtle)] text-[var(--dn-text-primary)]'
                                  : 'text-[var(--dn-text-secondary)] hover:bg-[var(--dn-bg-elevated)]'
                              }`}
                            >
                              <div className="flex min-w-0 items-center gap-2.5">
                                <span
                                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-[var(--dn-radius-sm)] border ${
                                    isSelected
                                      ? 'border-[var(--dn-brand-primary)]/40 bg-[var(--dn-bg-surface)] text-[var(--dn-brand-primary-text)]'
                                      : 'border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] text-[var(--dn-text-muted)]'
                                  }`}
                                >
                                  <Icon size={14} aria-hidden="true" />
                                </span>
                                <div className="min-w-0">
                                  <div className="truncate text-xs font-semibold text-[var(--dn-text-primary)]">
                                    {item.label}
                                  </div>
                                  <div className="truncate text-[11px] text-[var(--dn-text-muted)]">
                                    {item.hint}
                                  </div>
                                </div>
                              </div>

                              <ArrowRight
                                size={13}
                                aria-hidden="true"
                                className={`shrink-0 transition-opacity ${
                                  isSelected
                                    ? 'text-[var(--dn-brand-primary-text)] opacity-100'
                                    : 'opacity-0'
                                }`}
                              />
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Footer Keyboard Legend */}
              <div className="flex items-center justify-between border-t border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)]/60 px-4 py-2 font-mono text-[10px] text-[var(--dn-text-muted)]">
                <div className="flex items-center gap-3">
                  <span>↑↓ Navigate</span>
                  <span>↵ Execute</span>
                  <span>ESC Close</span>
                </div>
                <span>{filteredItems.length} results</span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
