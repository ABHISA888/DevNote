const SIZE_CLASSES = {
  sm: 'h-5 w-5 border-2',
  md: 'h-9 w-9 border-[2.5px]',
  lg: 'h-12 w-12 border-[3px]',
};

/**
 * Reusable loading indicator honoring design tokens and prefers-reduced-motion.
 * Preserves zero-prop `<Loader />` behavior across existing pages.
 */
export default function Loader({
  label = 'Retrieving Workspace...',
  size = 'md',
  inline = false,
  className = '',
}) {
  const ringClass = SIZE_CLASSES[size] || SIZE_CLASSES.md;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex ${
        inline ? 'py-4' : 'min-h-[400px]'
      } w-full flex-col items-center justify-center gap-3 ${className}`.trim()}
    >
      <div className="relative flex items-center justify-center">
        <div
          aria-hidden="true"
          className={`${ringClass} rounded-full border-[var(--dn-border-subtle,#292b36)]`}
        />
        <div
          aria-hidden="true"
          className={`dn-spin absolute ${ringClass} rounded-full border-transparent border-t-[var(--dn-brand-primary,#8b5cf6)]`}
        />
      </div>
      {label && (
        <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--dn-text-muted,#888c9e)]">
          {label}
        </p>
      )}
    </div>
  );
}
