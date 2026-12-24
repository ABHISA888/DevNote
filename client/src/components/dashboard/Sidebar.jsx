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
  return (
    <aside
      aria-label="Primary workspace navigation"
      className={`fixed inset-y-0 left-0 z-50 flex flex-col border-r border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] transition-[width,transform] duration-[var(--dn-motion-standard)] ease-[var(--dn-spring-snappy)] ${
        isCollapsed ? 'w-20' : 'w-64'
      } ${
        isMobileMenuOpen
          ? 'translate-x-0 shadow-[var(--dn-shadow-md)]'
          : '-translate-x-full md:translate-x-0'
      }`}
    >
      {/* ── Brand Header ── */}
      <div
        className={`flex h-16 items-center border-b border-[var(--dn-border-subtle)] ${
          isCollapsed ? 'justify-center px-3' : 'justify-between px-5'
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
            markSize={26}
            showWordmark={!isCollapsed}
            animated={false}
          />
        </Link>

        {isMobileMenuOpen && (
          <button
            type="button"
            onClick={onMobileClose}
            aria-label="Close navigation menu"
            className="inline-flex h-8 w-8 items-center justify-center rounded-[var(--dn-radius-md)] text-[var(--dn-text-muted)] transition-colors hover:bg-[var(--dn-bg-subtle)] hover:text-[var(--dn-text-primary)] md:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
          >
            <X size={16} aria-hidden="true" />
          </button>
        )}
      </div>

      {/* ── Navigation Links ── */}
      <nav className="mt-5 flex flex-1 flex-col gap-1 px-3" aria-label="Workspace modules">
        {SIDEBAR_NAV.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.id}
              to={item.path}
              onClick={onMobileClose}
              title={isCollapsed ? item.label : undefined}
              className={({ isActive }) =>
                `dn-nav-item group relative flex items-center rounded-[var(--dn-radius-md)] px-3 py-2.5 text-sm font-medium transition-colors duration-[var(--dn-motion-fast)] ease-[var(--dn-spring-snappy)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)] ${
                  isCollapsed ? 'justify-center' : 'justify-start gap-3'
                } ${
                  isActive
                    ? 'bg-[var(--dn-brand-primary-subtle)] text-[var(--dn-text-primary)] font-semibold'
                    : 'text-[var(--dn-text-secondary)] hover:bg-[var(--dn-bg-subtle)] hover:text-[var(--dn-text-primary)]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 top-1.5 bottom-1.5 w-[2.5px] rounded-full bg-[var(--dn-brand-primary)] transition-transform duration-[var(--dn-motion-standard)] ease-[var(--dn-spring-snappy)]"
                    />
                  )}
                  <Icon
                    className={`h-[18px] w-[18px] shrink-0 transition-transform duration-[var(--dn-motion-fast)] ease-[var(--dn-spring-snappy)] ${
                      isActive
                        ? 'text-[var(--dn-brand-primary)] scale-[1.04]'
                        : 'text-[var(--dn-text-muted)] group-hover:text-[var(--dn-text-primary)] group-hover:scale-[1.04]'
                    }`}
                    strokeWidth={isActive ? 2.25 : 1.9}
                    aria-hidden="true"
                  />
                  {!isCollapsed && (
                    <span className="truncate">{item.label}</span>
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* ── Collapse Toggle (Desktop Only) ── */}
      <div className="hidden border-t border-[var(--dn-border-subtle)] p-3 md:block">
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={!isCollapsed}
          aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="flex w-full items-center justify-center gap-2 rounded-[var(--dn-radius-md)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] px-3 py-2 text-xs font-medium text-[var(--dn-text-secondary)] transition-colors hover:border-[var(--dn-border-default)] hover:bg-[var(--dn-bg-subtle)] hover:text-[var(--dn-text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
        >
          {isCollapsed ? (
            <ChevronRight size={15} aria-hidden="true" />
          ) : (
            <>
              <ChevronLeft size={15} aria-hidden="true" />
              <span>Collapse</span>
            </>
          )}
        </button>
      </div>
    </aside>
  );
}
