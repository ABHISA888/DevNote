import { NavLink, Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { SIDEBAR_NAV } from '../../constants/dashboardData';
import { DevNoteLogo } from '../brand';

export default function Sidebar({
  isCollapsed,
  onToggle,
  isMobileMenuOpen,
  onMobileClose,
}) {
  const workspaceLinks = SIDEBAR_NAV.filter((item) => item.id !== 'settings');
  const systemLinks = SIDEBAR_NAV.filter((item) => item.id === 'settings');

  const renderNavItem = (item) => {
    const Icon = item.icon;
    return (
      <NavLink
        key={item.id}
        to={item.path}
        onClick={onMobileClose}
        title={isCollapsed ? item.label : undefined}
        className={({ isActive }) =>
          `dn-nav-item group relative flex h-9 items-center rounded-[var(--dn-radius-md)] px-2.5 text-[13px] transition-colors duration-[var(--dn-motion-fast)] ease-[var(--dn-spring-snappy)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)] ${
            isCollapsed ? 'justify-center' : 'justify-start gap-2.5'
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
              <span
                aria-hidden="true"
                className="absolute left-0 top-1.5 bottom-1.5 w-[2px] rounded-full bg-[var(--dn-brand-primary)]"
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
            {!isCollapsed && <span className="truncate">{item.label}</span>}
          </>
        )}
      </NavLink>
    );
  };

  return (
    <aside
      aria-label="Primary workspace navigation"
      className={`fixed inset-y-0 left-0 z-50 flex flex-col border-r border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] transition-[width,transform] duration-[var(--dn-motion-standard)] ease-[var(--dn-spring-snappy)] ${
        isCollapsed ? 'w-[68px]' : 'w-[232px]'
      } ${
        isMobileMenuOpen
          ? 'translate-x-0 shadow-[var(--dn-shadow-md)]'
          : '-translate-x-full md:translate-x-0'
      }`}
    >
      {/* Brand Header */}
      <div
        className={`flex h-14 items-center border-b border-[var(--dn-border-subtle)] ${
          isCollapsed ? 'justify-center px-2.5' : 'justify-between px-4'
        }`}
      >
        <Link
          to="/dashboard"
          onClick={onMobileClose}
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

        {isMobileMenuOpen && (
          <button
            type="button"
            onClick={onMobileClose}
            aria-label="Close navigation menu"
            className="inline-flex h-8 w-8 items-center justify-center rounded-[var(--dn-radius-md)] text-[var(--dn-text-muted)] transition-colors hover:bg-[var(--dn-bg-elevated)] hover:text-[var(--dn-text-primary)] md:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
          >
            <X size={16} aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Grouped Navigation */}
      <nav className="flex flex-1 flex-col justify-between overflow-y-auto px-2.5 py-4" aria-label="Workspace modules">
        <div className="space-y-5">
          <div>
            {!isCollapsed && (
              <p className="mb-1.5 px-2.5 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--dn-text-muted)]">
                Workspace
              </p>
            )}
            <div className="flex flex-col gap-0.5">{workspaceLinks.map(renderNavItem)}</div>
          </div>

          <div className="border-t border-[var(--dn-border-subtle)] pt-4">
            {!isCollapsed && (
              <p className="mb-1.5 px-2.5 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--dn-text-muted)]">
                System
              </p>
            )}
            <div className="flex flex-col gap-0.5">{systemLinks.map(renderNavItem)}</div>
          </div>
        </div>
      </nav>

      {/* Collapse Toggle (Desktop Only) */}
      <div className="hidden border-t border-[var(--dn-border-subtle)] p-2.5 md:block">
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
    </aside>
  );
}
