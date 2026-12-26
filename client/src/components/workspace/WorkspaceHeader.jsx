import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronRight, Moon, Search, Sun } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { useTheme } from '../../context/ThemeContext';
import { WORKSPACE_TABS } from '../../constants/workspaceData';
import { dropdownVariants } from '../motion';

export default function WorkspaceHeader({
  projectName = 'Project',
  activeTab = 'overview',
  onTabChange,
  onNavigateRoute,
  onOpenMembers,
}) {
  const navigate = useNavigate();
  const goToRoute = onNavigateRoute || navigate;
  const { resolvedTheme, toggleTheme } = useTheme();
  const [query, setQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const searchRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setIsSearchOpen(false);
      }
    };
    const handleKey = (e) => {
      if (e.key === 'Escape') {
        setIsSearchOpen(false);
        inputRef.current?.blur();
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen(true);
        inputRef.current?.focus();
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  const quickCommands = useMemo(() => {
    const tabItems = WORKSPACE_TABS.map((t) => ({
      id: `tab-${t.id}`,
      label: `Go to ${t.label}`,
      hint: t.id === activeTab ? 'Current' : 'Section',
      action: () => onTabChange?.(t.id),
    }));

    const extra = [
      onOpenMembers
        ? { id: 'open-members', label: 'Manage Team & Invites', hint: 'Modal', action: onOpenMembers }
        : null,
      { id: 'back-projects', label: 'All Projects Studio', hint: 'Route', action: () => goToRoute('/projects') },
      { id: 'back-dashboard', label: 'Command Dashboard', hint: 'Route', action: () => goToRoute('/dashboard') },
    ].filter(Boolean);

    const all = [...tabItems, ...extra];
    const q = query.trim().toLowerCase();
    if (!q) return all;
    return all.filter((item) => item.label.toLowerCase().includes(q));
  }, [activeTab, goToRoute, onOpenMembers, onTabChange, query]);

  return (
    <header className="sticky top-0 z-30 flex h-14 w-full items-center justify-between gap-3 border-b border-[var(--dn-border-subtle)] bg-[var(--dn-bg-canvas)]/90 px-4 backdrop-blur-md sm:px-6">
      {/* Breadcrumb Navigation */}
      <nav aria-label="Workspace breadcrumb" className="flex min-w-0 items-center gap-1.5 text-xs font-medium sm:text-sm">
        <button
          type="button"
          onClick={() => goToRoute('/dashboard')}
          className="hidden shrink-0 text-[var(--dn-text-muted)] transition-colors hover:text-[var(--dn-text-primary)] sm:inline-block"
        >
          DevNote
        </button>
        <ChevronRight size={13} className="hidden shrink-0 text-[var(--dn-text-muted)] sm:inline-block" aria-hidden="true" />
        <button
          type="button"
          onClick={() => goToRoute('/projects')}
          className="shrink-0 text-[var(--dn-text-muted)] transition-colors hover:text-[var(--dn-text-primary)]"
        >
          Projects
        </button>
        <ChevronRight size={13} className="shrink-0 text-[var(--dn-text-muted)]" aria-hidden="true" />
        <span className="truncate font-semibold text-[var(--dn-text-primary)]" title={projectName}>
          {projectName}
        </span>
      </nav>

      {/* Right Controls: Quick Jump + Theme Switcher */}
      <div className="flex shrink-0 items-center gap-2">
        <div className="relative hidden sm:block" ref={searchRef}>
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-2.5 text-[var(--dn-text-muted)]">
            <Search size={13} aria-hidden="true" />
          </div>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onFocus={() => setIsSearchOpen(true)}
            onChange={(e) => {
              setQuery(e.target.value);
              setIsSearchOpen(true);
            }}
            placeholder="Jump to workspace section..."
            aria-label="Jump to workspace section"
            className="h-8 w-52 rounded-[var(--dn-radius-md)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)] pl-8 pr-11 text-xs text-[var(--dn-text-primary)] placeholder:text-[var(--dn-text-muted)] outline-none transition-all focus:w-64 focus:border-[var(--dn-brand-primary)] lg:w-60 lg:focus:w-72"
          />
          <kbd className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 rounded border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] px-1 py-0.5 font-mono text-[9px] text-[var(--dn-text-muted)]">
            ⌘K
          </kbd>

          <AnimatePresence>
            {isSearchOpen && (
              <motion.div
                variants={dropdownVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                role="listbox"
                aria-label="Workspace jump destinations"
                className="absolute right-0 mt-1.5 w-72 overflow-hidden rounded-[var(--dn-radius-lg)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-elevated)] p-1 shadow-[var(--dn-shadow-md)] z-50"
              >
                {quickCommands.length > 0 ? (
                  quickCommands.map((cmd) => (
                    <button
                      key={cmd.id}
                      type="button"
                      onClick={() => {
                        cmd.action();
                        setIsSearchOpen(false);
                        setQuery('');
                      }}
                      className="flex w-full items-center justify-between rounded-[var(--dn-radius-md)] px-2.5 py-1.5 text-left text-xs font-medium text-[var(--dn-text-primary)] transition-colors hover:bg-[var(--dn-bg-surface)]"
                    >
                      <span>{cmd.label}</span>
                      <span className="font-mono text-[10px] text-[var(--dn-text-muted)]">{cmd.hint}</span>
                    </button>
                  ))
                ) : (
                  <p className="px-2.5 py-2 text-xs text-[var(--dn-text-muted)]">No matching workspace actions.</p>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <button
          type="button"
          onClick={toggleTheme}
          aria-label={resolvedTheme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          title={resolvedTheme === 'dark' ? 'Light theme' : 'Dark theme'}
          className="flex h-8 w-8 items-center justify-center rounded-[var(--dn-radius-md)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)] text-[var(--dn-text-secondary)] transition-colors hover:border-[var(--dn-border-strong)] hover:text-[var(--dn-text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
        >
          {resolvedTheme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
        </button>
      </div>
    </header>
  );
}
