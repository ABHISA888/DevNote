import { NavLink, Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { SIDEBAR_NAV } from '../../constants/dashboardData';
import { DevNoteLogo } from '../brand';
import { DN_EASE, DN_SPRING, DN_SPRING_SNAPPY } from '../motion';

export default function Sidebar({
  isCollapsed,
  onToggle,
  isMobileMenuOpen,
  onMobileClose,
  onNavigate,
}) {
  const location = useLocation();
  const workspaceLinks = SIDEBAR_NAV.filter((item) => item.id !== 'settings');
  const systemLinks = SIDEBAR_NAV.filter((item) => item.id === 'settings');

  const handleLinkClick = (e, path, label) => {
    onMobileClose?.();
    if (onNavigate && location.pathname !== path) {
      e.preventDefault();
      onNavigate(path, label);
    }
  };

  const renderNavItem = (item, collapsedView, scope) => {
    const Icon = item.icon;
    return (
      <NavLink
        key={item.id}
        to={item.path}
        onClick={(e) => handleLinkClick(e, item.path, item.label)}
        title={collapsedView ? item.label : undefined}
        className={({ isActive }) =>
          `dn-nav-item group relative flex h-9 items-center rounded-[var(--dn-radius-md)] px-2.5 text-[13px] transition-colors duration-[var(--dn-motion-fast)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)] ${
            collapsedView ? 'justify-center' : 'justify-start gap-2.5'
          } ${
            isActive
              ? 'bg-[var(--dn-brand-primary-subtle)] font-semibold text-[var(--dn-text-primary)]'
              : 'font-medium text-[var(--dn-text-secondary)] hover:bg-[var(--dn-bg-elevated)] hover:text-[var(--dn-text-primary)]'
          }`
        }
      >
        {({ isActive }) => (
          <>
            {isActive && (
              <motion.span
                layoutId={`sidebar-active-indicator-${scope}`}
                transition={DN_SPRING_SNAPPY}
                aria-hidden="true"
                className="absolute left-0 top-1.5 bottom-1.5 w-[2.5px] rounded-full bg-[var(--dn-brand-primary)]"
              />
            )}
            <Icon
              className={`h-4 w-4 shrink-0 transition-colors duration-[var(--dn-motion-fast)] ${
                isActive
                  ? 'text-[var(--dn-brand-primary-text)]'
                  : 'text-[var(--dn-text-muted)] group-hover:text-[var(--dn-text-primary)]'
              }`}
              strokeWidth={isActive ? 2.1 : 1.8}
              aria-hidden="true"
            />
            <AnimatePresence initial={false} mode="popLayout">
              {!collapsedView && (
                <motion.span
                  key={`${item.id}-label`}
                  initial={{ opacity: 0, x: -4 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -4 }}
                  transition={{ duration: 0.16, ease: DN_EASE }}
                  className="truncate"
                >
                  {item.label}
                </motion.span>
              )}
            </AnimatePresence>
          </>
        )}
      </NavLink>
    );
  };

  const renderNavSections = (collapsedView, scope) => (
    <nav className="flex flex-1 flex-col justify-between overflow-y-auto px-2.5 py-4" aria-label="Workspace modules">
      <div className="space-y-5">
        <div>
          {!collapsedView && (
            <p className="mb-1.5 px-2.5 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--dn-text-muted)]">
              Workspace
            </p>
          )}
          <div className="flex flex-col gap-0.5">
            {workspaceLinks.map((item) => renderNavItem(item, collapsedView, scope))}
          </div>
        </div>

        <div className="border-t border-[var(--dn-border-subtle)] pt-4">
          {!collapsedView && (
            <p className="mb-1.5 px-2.5 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--dn-text-muted)]">
              System
            </p>
          )}
          <div className="flex flex-col gap-0.5">
            {systemLinks.map((item) => renderNavItem(item, collapsedView, scope))}
          </div>
        </div>
      </div>
    </nav>
  );

  return (
    <MotionConfig reducedMotion="user">
      {/* Desktop Sticky Spring Sidebar */}
      <motion.aside
        aria-label="Primary workspace navigation"
        initial={false}
        animate={{ width: isCollapsed ? 68 : 232 }}
        transition={DN_SPRING}
        className="hidden md:sticky md:top-0 md:flex md:h-screen md:shrink-0 md:flex-col border-r border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] overflow-hidden"
      >
        <div
          className={`flex h-14 shrink-0 items-center border-b border-[var(--dn-border-subtle)] ${
            isCollapsed ? 'justify-center px-2.5' : 'justify-between px-4'
          }`}
        >
          <Link
            to="/dashboard"
            onClick={(e) => handleLinkClick(e, '/dashboard', 'Dashboard')}
            className="inline-flex items-center rounded-[var(--dn-radius-md)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
            aria-label="DevNote dashboard"
          >
            <DevNoteLogo
              size="sm"
              markSize={24}
              showWordmark={!isCollapsed}
              animated={false}
            />
          </Link>
        </div>

        {renderNavSections(isCollapsed, 'desktop')}

        <div className="shrink-0 border-t border-[var(--dn-border-subtle)] p-2.5">
          <button
            type="button"
            onClick={onToggle}
            aria-expanded={!isCollapsed}
            aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="flex h-8 w-full items-center justify-center gap-2 rounded-[var(--dn-radius-md)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] px-2.5 text-xs font-medium text-[var(--dn-text-secondary)] transition-colors hover:border-[var(--dn-border-default)] hover:text-[var(--dn-text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
          >
            {isCollapsed ? (
              <ChevronRight size={14} aria-hidden="true" />
            ) : (
              <>
                <ChevronLeft size={14} aria-hidden="true" />
                <span>Collapse rail</span>
              </>
            )}
          </button>
        </div>
      </motion.aside>

      {/* Mobile Slide-Over Drawer */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.aside
            key="mobile-nav-drawer"
            aria-label="Mobile workspace navigation"
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={DN_SPRING}
            className="fixed inset-y-0 left-0 z-50 flex w-[248px] flex-col border-r border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] shadow-[var(--dn-shadow-md)] md:hidden"
          >
            <div className="flex h-14 shrink-0 items-center justify-between border-b border-[var(--dn-border-subtle)] px-4">
              <Link
                to="/dashboard"
                onClick={(e) => handleLinkClick(e, '/dashboard', 'Dashboard')}
                className="inline-flex items-center rounded-[var(--dn-radius-md)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
                aria-label="DevNote dashboard"
              >
                <DevNoteLogo size="sm" markSize={24} showWordmark animated={false} />
              </Link>

              <button
                type="button"
                onClick={onMobileClose}
                aria-label="Close navigation menu"
                className="inline-flex h-8 w-8 items-center justify-center rounded-[var(--dn-radius-md)] text-[var(--dn-text-muted)] transition-colors hover:bg-[var(--dn-bg-elevated)] hover:text-[var(--dn-text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
              >
                <X size={16} aria-hidden="true" />
              </button>
            </div>

            {renderNavSections(false, 'mobile')}
          </motion.aside>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
