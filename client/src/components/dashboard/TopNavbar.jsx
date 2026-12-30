import { useEffect, useState } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { Search, Bell, Menu, LogOut, User, Sun, Moon } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useLocation, useNavigate } from 'react-router-dom';
import { DN_EASE, dropdownVariants } from '../motion';
import { getNeutralInitialsAvatarUrl, getUserAvatarSrc } from '../../utils/avatar';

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
  onOpenCommandPalette,
  onNavigate,
}) {
  const { user, logout } = useAuth();
  const { resolvedTheme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const userName = user?.name || 'Developer';
  const userEmail = user?.email || '';
  const fallbackAvatar = getNeutralInitialsAvatarUrl(userName, userEmail);
  const userAvatar = getUserAvatarSrc(user);

  const routeLabel =
    ROUTE_LABELS[location.pathname] ||
    (location.pathname.startsWith('/workspace/') ? 'Workspace' : 'DevNote');

  useEffect(() => {
    if (!isDropdownOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setIsDropdownOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isDropdownOpen]);

  const runNav = (path, label) => {
    if (onNavigate) {
      onNavigate(path, label);
    } else {
      navigate(path);
    }
  };

  const handleLogout = async () => {
    const performLogout = async () => {
      await logout();
      navigate('/login');
    };
    if (onNavigate) {
      onNavigate(performLogout, 'Sign Out');
    } else {
      await performLogout();
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <header className="sticky top-0 z-30 flex h-14 w-full items-center justify-between gap-4 border-b border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)]/95 px-4 backdrop-blur-sm sm:px-6">
        {/* Left: Mobile Drawer Trigger, Route Context & Command Palette Trigger */}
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

          <button
            type="button"
            onClick={onOpenCommandPalette}
            aria-label="Open command palette (Ctrl+K)"
            className="group flex h-8 w-full max-w-[210px] items-center justify-between gap-2 rounded-[var(--dn-radius-md)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] px-2.5 text-xs text-[var(--dn-text-muted)] transition-all duration-[var(--dn-motion-fast)] hover:border-[var(--dn-border-default)] hover:text-[var(--dn-text-secondary)] sm:max-w-[280px] lg:ml-3 focus-visible:max-w-[320px] focus-visible:border-[var(--dn-border-focus)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
          >
            <span className="flex min-w-0 items-center gap-2">
              <Search
                size={13}
                aria-hidden="true"
                className="shrink-0 text-[var(--dn-text-muted)] transition-colors group-hover:text-[var(--dn-brand-primary-text)]"
              />
              <span className="truncate">Search or run command...</span>
            </span>
            <kbd
              aria-hidden="true"
              className="hidden shrink-0 rounded-[var(--dn-radius-sm)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--dn-text-muted)] sm:inline-block"
            >
              Ctrl K
            </kbd>
          </button>
        </div>

        {/* Right: Animated Theme Switch, Notifications & Profile Menu */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              resolvedTheme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
            }
            title={resolvedTheme === 'dark' ? 'Light theme' : 'Dark theme'}
            className="inline-flex h-8 w-8 items-center justify-center overflow-hidden rounded-[var(--dn-radius-md)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] text-[var(--dn-text-secondary)] transition-colors duration-[var(--dn-motion-fast)] hover:border-[var(--dn-border-default)] hover:text-[var(--dn-text-primary)] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
          >
            <AnimatePresence mode="wait" initial={false}>
              {resolvedTheme === 'dark' ? (
                <motion.span
                  key="sun"
                  initial={{ opacity: 0, rotate: -35, scale: 0.8 }}
                  animate={{ opacity: 1, rotate: 0, scale: 1 }}
                  exit={{ opacity: 0, rotate: 35, scale: 0.8 }}
                  transition={{ duration: 0.14, ease: DN_EASE }}
                  className="inline-flex"
                >
                  <Sun size={14} aria-hidden="true" />
                </motion.span>
              ) : (
                <motion.span
                  key="moon"
                  initial={{ opacity: 0, rotate: 35, scale: 0.8 }}
                  animate={{ opacity: 1, rotate: 0, scale: 1 }}
                  exit={{ opacity: 0, rotate: -35, scale: 0.8 }}
                  transition={{ duration: 0.14, ease: DN_EASE }}
                  className="inline-flex"
                >
                  <Moon size={14} aria-hidden="true" />
                </motion.span>
              )}
            </AnimatePresence>
          </button>

          <button
            type="button"
            onClick={() => runNav('/notifications', 'Notifications')}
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
                <img
                  src={userAvatar}
                  alt={userName}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = fallbackAvatar;
                  }}
                  className="h-full w-full object-cover"
                />
              </div>
              <span className="hidden text-xs font-medium text-[var(--dn-text-primary)] sm:block">
                {userName}
              </span>
            </button>

            <AnimatePresence>
              {isDropdownOpen && (
                <>
                  <div
                    aria-hidden="true"
                    className="fixed inset-0 z-30 cursor-default"
                    onClick={() => setIsDropdownOpen(false)}
                  />

                  <motion.div
                    key="profile-dropdown"
                    role="menu"
                    aria-label="User profile menu"
                    variants={dropdownVariants}
                    initial="initial"
                    animate="animate"
                    exit="exit"
                    className="absolute right-0 z-40 mt-2 w-56 origin-top-right rounded-[var(--dn-radius-xl)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)] p-1.5 shadow-[var(--dn-shadow-md)]"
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
                        runNav('/profile', 'My Profile');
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
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>
        </div>
      </header>
    </MotionConfig>
  );
}
