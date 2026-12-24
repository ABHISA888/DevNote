import { useEffect, useRef, useState } from 'react';
import { Search, Bell, Menu, LogOut, User, Sun, Moon, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useLocation, useNavigate } from 'react-router-dom';

const ROUTE_LABELS = {
  '/dashboard': 'Command Center',
  '/projects': 'Projects',
  '/tasks': 'Tasks',
  '/notes': 'Notes',
  '/settings': 'Settings',
  '/profile': 'Profile',
  '/notifications': 'Notifications',
};

export default function TopNavbar({
  onOpenMobileMenu,
  searchQuery = '',
  onSearchChange,
}) {
  const { user, logout } = useAuth();
  const { resolvedTheme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const searchInputRef = useRef(null);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const userName = user?.name || 'Developer';
  const userEmail = user?.email || '';
  const userAvatar =
    user?.avatar ||
    `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(
      userName
    )}&backgroundColor=6741D9`;

  const routeLabel =
    ROUTE_LABELS[location.pathname] ||
    (location.pathname.startsWith('/workspace/') ? 'Workspace' : 'DevNote');

  useEffect(() => {
    const handleGlobalKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsDropdownOpen(false);
        return;
      }

      if (
        e.key === '/' &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || '')
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-30 flex h-14 w-full items-center justify-between gap-4 border-b border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)]/95 px-4 backdrop-blur-sm sm:px-6">
      {/* Left: Mobile Drawer Trigger, Route Context & Command Search */}
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--dn-radius-md)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] text-[var(--dn-text-secondary)] transition-colors hover:text-[var(--dn-text-primary)] md:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
        >
          <Menu size={16} aria-hidden="true" />
        </button>

        <div className="hidden items-center gap-2 lg:flex">
          <span className="font-mono text-xs text-[var(--dn-text-muted)]">devnote /</span>
          <span className="text-xs font-semibold text-[var(--dn-text-primary)]">
            {routeLabel}
          </span>
        </div>

        <div className="group relative hidden w-full max-w-xs sm:block lg:ml-3 focus-within:max-w-sm transition-[max-width] duration-[var(--dn-motion-standard)] ease-[var(--dn-spring-snappy)]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-2.5 text-[var(--dn-text-muted)] transition-colors group-focus-within:text-[var(--dn-brand-primary-text)]"
          >
            <Search size={14} />
          </div>
          <input
            ref={searchInputRef}
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange?.(e.target.value)}
            aria-label="Filter dashboard projects"
            placeholder="Filter workspaces..."
            className="h-8 w-full rounded-[var(--dn-radius-md)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] pl-8 pr-10 text-xs text-[var(--dn-text-primary)] placeholder:text-[var(--dn-text-muted)] transition-colors duration-[var(--dn-motion-fast)] focus-visible:border-[var(--dn-border-focus)] focus-visible:bg-[var(--dn-bg-surface)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
          />
          {searchQuery ? (
            <button
              type="button"
              onClick={() => onSearchChange?.('')}
              aria-label="Clear search"
              className="absolute inset-y-0 right-1.5 flex items-center px-1 text-[var(--dn-text-muted)] hover:text-[var(--dn-text-primary)]"
            >
              <X size={12} aria-hidden="true" />
            </button>
          ) : (
            <kbd
              aria-hidden="true"
              className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 rounded-[var(--dn-radius-sm)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--dn-text-muted)]"
            >
              /
            </kbd>
          )}
        </div>
      </div>

      {/* Right: Theme Switch, Notifications & Profile Menu */}
      <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={
            resolvedTheme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
          }
          title={resolvedTheme === 'dark' ? 'Light theme' : 'Dark theme'}
          className="inline-flex h-8 w-8 items-center justify-center rounded-[var(--dn-radius-md)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] text-[var(--dn-text-secondary)] transition-colors duration-[var(--dn-motion-fast)] hover:border-[var(--dn-border-default)] hover:text-[var(--dn-text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
        >
          {resolvedTheme === 'dark' ? (
            <Sun size={14} aria-hidden="true" />
          ) : (
            <Moon size={14} aria-hidden="true" />
          )}
        </button>

        <button
          type="button"
          onClick={() => navigate('/notifications')}
          aria-label="Notifications"
          className="relative inline-flex h-8 w-8 items-center justify-center rounded-[var(--dn-radius-md)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] text-[var(--dn-text-secondary)] transition-colors hover:border-[var(--dn-border-default)] hover:text-[var(--dn-text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
        >
          <Bell size={14} aria-hidden="true" />
          <span
            aria-hidden="true"
            className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-[var(--dn-brand-primary)]"
          />
        </button>

        <div className="relative">
          <button
            type="button"
            onClick={() => setIsDropdownOpen((v) => !v)}
            aria-expanded={isDropdownOpen}
            aria-haspopup="menu"
            className="flex items-center gap-2 rounded-[var(--dn-radius-md)] border border-transparent px-1.5 py-1 transition-colors hover:bg-[var(--dn-bg-elevated)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
          >
            <div className="h-6 w-6 overflow-hidden rounded-full border border-[var(--dn-border-default)] bg-[var(--dn-bg-elevated)]">
              <img src={userAvatar} alt={userName} className="h-full w-full object-cover" />
            </div>
            <span className="hidden text-xs font-medium text-[var(--dn-text-primary)] sm:block">
              {userName}
            </span>
          </button>

          {isDropdownOpen && (
            <>
              <div
                aria-hidden="true"
                className="fixed inset-0 z-30 cursor-default"
                onClick={() => setIsDropdownOpen(false)}
              />

              <div
                role="menu"
                aria-label="User profile menu"
                className="dn-menu-enter absolute right-0 z-40 mt-2 w-56 rounded-[var(--dn-radius-xl)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)] p-1.5 shadow-[var(--dn-shadow-md)]"
              >
                <div className="mb-1 border-b border-[var(--dn-border-subtle)] px-2.5 py-2">
                  <p className="truncate text-xs font-semibold text-[var(--dn-text-primary)]">
                    {userName}
                  </p>
                  <p className="truncate text-[11px] text-[var(--dn-text-muted)]">
                    {userEmail}
                  </p>
                </div>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setIsDropdownOpen(false);
                    navigate('/profile');
                  }}
                  className="flex w-full items-center gap-2 rounded-[var(--dn-radius-md)] px-2.5 py-2 text-left text-xs font-medium text-[var(--dn-text-secondary)] transition-colors hover:bg-[var(--dn-bg-elevated)] hover:text-[var(--dn-text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
                >
                  <User size={13} className="text-[var(--dn-text-muted)]" aria-hidden="true" />
                  <span>My Profile</span>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setIsDropdownOpen(false);
                    handleLogout();
                  }}
                  className="flex w-full items-center gap-2 rounded-[var(--dn-radius-md)] px-2.5 py-2 text-left text-xs font-semibold text-[var(--dn-status-danger)] transition-colors hover:bg-[var(--dn-status-danger-bg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
                >
                  <LogOut size={13} aria-hidden="true" />
                  <span>Sign Out</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
