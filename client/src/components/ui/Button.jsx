import React from 'react';
import { Loader2 } from 'lucide-react';

const VARIANT_CLASSES = {
  primary:
    'bg-[var(--dn-brand-primary-btn,var(--dn-brand-primary))] text-[var(--dn-brand-primary-fg)] border border-transparent hover:bg-[var(--dn-brand-primary-hover)] active:bg-[var(--dn-brand-primary-active)] shadow-[var(--dn-shadow-xs)]',
  secondary:
    'bg-[var(--dn-bg-surface)] text-[var(--dn-text-primary)] border border-[var(--dn-border-default)] hover:bg-[var(--dn-bg-subtle)] hover:border-[var(--dn-border-strong)] shadow-[var(--dn-shadow-xs)]',
  outline:
    'bg-transparent text-[var(--dn-text-primary)] border border-[var(--dn-border-strong)] hover:bg-[var(--dn-bg-subtle)]',
  ghost:
    'bg-transparent text-[var(--dn-text-secondary)] border border-transparent hover:bg-[var(--dn-bg-subtle)] hover:text-[var(--dn-text-primary)]',
  danger:
    'bg-[var(--dn-status-danger-bg)] text-[var(--dn-status-danger)] border border-[var(--dn-status-danger-border)] hover:opacity-90',
};

const SIZE_CLASSES = {
  sm: 'h-8 px-3 text-xs gap-1.5 rounded-[var(--dn-radius-md)]',
  md: 'h-9 px-4 text-sm gap-2 rounded-[var(--dn-radius-md)]',
  lg: 'h-11 px-5 text-sm gap-2 rounded-[var(--dn-radius-lg)]',
  icon: 'h-9 w-9 p-0 rounded-[var(--dn-radius-md)]',
};

const Button = React.forwardRef(function Button(
  {
    type = 'button',
    variant = 'primary',
    size = 'md',
    loading = false,
    disabled = false,
    leftIcon = null,
    rightIcon = null,
    className = '',
    children,
    ...props
  },
  ref
) {
  const isDisabled = disabled || loading;
  const variantClass = VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary;
  const sizeClass = SIZE_CLASSES[size] || SIZE_CLASSES.md;

  return (
    <button
      ref={ref}
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      className={`dn-button inline-flex items-center justify-center font-medium whitespace-nowrap select-none transition-colors duration-[var(--dn-duration-fast)] ease-[var(--dn-ease-standard)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--dn-bg-canvas)] disabled:opacity-50 disabled:pointer-events-none ${variantClass} ${sizeClass} ${className}`.trim()}
      {...props}
    >
      {loading ? (
        <Loader2 size={15} className="dn-spin shrink-0" aria-hidden="true" />
      ) : (
        leftIcon && <span className="shrink-0 inline-flex items-center">{leftIcon}</span>
      )}
      {children}
      {!loading && rightIcon && (
        <span className="shrink-0 inline-flex items-center">{rightIcon}</span>
      )}
    </button>
  );
});

export default Button;
