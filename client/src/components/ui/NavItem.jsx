export default function NavItem({
  as: Component = 'button',
  active = false,
  disabled = false,
  collapsed = false,
  icon = null,
  label,
  badge = null,
  className = '',
  ...props
}) {
  const baseProps = Component === 'button' ? { type: 'button', disabled } : {};

  return (
    <Component
      {...baseProps}
      aria-current={active ? 'page' : undefined}
      aria-disabled={disabled || undefined}
      className={`dn-nav-item group relative flex w-full items-center rounded-[var(--dn-radius-md)] text-sm font-medium transition-colors duration-[var(--dn-duration-fast)] ease-[var(--dn-ease-standard)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)] ${
        collapsed ? 'justify-center px-2 py-2' : 'justify-between px-3 py-2 gap-2.5'
      } ${
        active
          ? 'bg-[var(--dn-brand-primary-subtle)] text-[var(--dn-text-primary)] font-semibold'
          : 'text-[var(--dn-text-secondary)] hover:bg-[var(--dn-bg-subtle)] hover:text-[var(--dn-text-primary)]'
      } ${disabled ? 'opacity-45 pointer-events-none' : ''} ${className}`.trim()}
      {...props}
    >
      {active && !collapsed && (
        <span
          aria-hidden="true"
          className="absolute left-0 top-1.5 bottom-1.5 w-[2px] rounded-full bg-[var(--dn-brand-primary)]"
        />
      )}
      <span className={`flex items-center min-w-0 ${collapsed ? '' : 'gap-2.5'}`}>
        {icon && (
          <span
            className={`shrink-0 inline-flex items-center ${
              active ? 'text-[var(--dn-brand-primary)]' : 'text-[var(--dn-text-muted)] group-hover:text-[var(--dn-text-primary)]'
            }`}
            aria-hidden="true"
          >
            {icon}
          </span>
        )}
        {!collapsed && <span className="truncate">{label}</span>}
      </span>
      {!collapsed && badge !== null && badge !== undefined && (
        <span className="shrink-0 rounded-[var(--dn-radius-sm)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] px-1.5 py-0.5 font-mono text-[11px] font-medium text-[var(--dn-text-muted)]">
          {badge}
        </span>
      )}
    </Component>
  );
}
