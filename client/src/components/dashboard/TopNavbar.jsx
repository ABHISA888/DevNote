import { useEffect, useState } from 'react';
import { Search, Bell, Menu, LogOut, User, Sun, Moon } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useNavigate } from 'react-router-dom';

export default function TopNavbar({ onOpenMobileMenu }) {
  const { user, logout } = useAuth();
  const { resolvedTheme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const userName = user?.name || 'Developer';
  const userEmail = user?.email || '';
  const userAvatar =
    user?.avatar ||
    `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(
      userName
    )}&backgroundColor=46685B`;

  useEffect(() => {
    if (!isDropdownOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setIsDropdownOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isDropdownOpen]);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)]/95 px-4 backdrop-blur-sm sm:px-6">
      {/* ── Left: Mobile Drawer Trigger & Search ── */}
      <div className="flex w-full max-w-md items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--dn-radius-md)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] text-[var(--dn-text-secondary)] transition-colors hover:text-[var(--dn-text-primary)] md:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
        >
          <Menu size={18} aria-hidden="true" />
        </button>

        <div className="group relative hidden w-full max-w-xs sm:block focus-within:max-w-md transition-[max-width] duration-[var(--dn-motion-standard)] ease-[var(--dn-spring-snappy)]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-[var(--dn-text-muted)] transition-colors group-focus-within:text-[var(--dn-brand-primary)]"
          >
            <Search size={15} />
          </div>
          <input
            type="search"
            aria-label="Search workspace"
            placeholder="Search projects, tasks, or settings..."
            className="h-9 w-full rounded-[var(--dn-radius-md)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-elevated)] pl-9 pr-3 text-sm text-[var(--dn-text-primary)] placeholder:text-[var(--dn-text-muted)] transition-colors duration-[var(--dn-motion-fast)] focus-visible:border-[var(--dn-border-focus)] focus-visible:bg-[var(--dn-bg-surface)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
          />
        </div>
      </div>

      {/* ── Right: Theme, Notifications & Profile Menu ── */}
      <div className="flex items-center gap-2.5 sm:gap-3">
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={
            resolvedTheme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
          }
          title={resolvedTheme === 'dark' ? 'Light theme' : 'Dark theme'}
          className="inline-flex h-8 w-8 items-center justify-center rounded-[var(--dn-radius-md)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] text-[var(--dn-text-secondary)] transition-all duration-[var(--dn-motion-fast)] hover:border-[var(--dn-border-default)] hover:text-[var(--dn-text-primary)] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
        >
          {resolvedTheme === 'dark' ? (
            <Sun size={15} aria-hidden="true" />
          ) : (
            <Moon size={15} aria-hidden="true" />
          )}
        </button>

        <button
          type="button"
          onClick={() => navigate('/notifications')}
          aria-label="Notifications"
          className="relative inline-flex h-8 w-8 items-center justify-center rounded-[var(--dn-radius-md)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] text-[var(--dn-text-secondary)] transition-colors hover:border-[var(--dn-border-default)] hover:text-[var(--dn-text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
        >
          <Bell size={15} aria-hidden="true" />
          <span
            aria-hidden="true"
            className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-[var(--dn-accent-champagne)]"
          />
        </button>

        <div className="relative">
          <button
            type="button"
            onClick={() => setIsDropdownOpen((v) => !v)}
            aria-expanded={isDropdownOpen}
            aria-haspopup="menu"
            className="flex items-center gap-2.5 rounded-[var(--dn-radius-md)] border border-transparent px-1.5 py-1 transition-colors hover:bg-[var(--dn-bg-subtle)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
          >
            <div className="h-7 w-7 overflow-hidden rounded-full border border-[var(--dn-border-default)] bg-[var(--dn-bg-subtle)]">
              <img
                src={userAvatar}
                alt={userName}
                className="h-full w-full object-cover"
              />
            </div>
            <span className="hidden text-xs font-semibold text-[var(--dn-text-primary)] sm:block">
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
                <div className="mb-1 border-b border-[var(--dn-border-subtle)] px-3 py-2">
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
                  className="flex w-full items-center gap-2 rounded-[var(--dn-radius-md)] px-3 py-2 text-left text-xs font-medium text-[var(--dn-text-secondary)] transition-colors hover:bg-[var(--dn-bg-subtle)] hover:text-[var(--dn-text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
                >
                  <User size={14} className="text-[var(--dn-text-muted)]" aria-hidden="true" />
                  <span>My Profile</span>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setIsDropdownOpen(false);
                    handleLogout();
                  }}
                  className="flex w-full items-center gap-2 rounded-[var(--dn-radius-md)] px-3 py-2 text-left text-xs font-semibold text-[var(--dn-status-danger)] transition-colors hover:bg-[var(--dn-status-danger-bg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
                >
                  <LogOut size={14} aria-hidden="true" />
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
