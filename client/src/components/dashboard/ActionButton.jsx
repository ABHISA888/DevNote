import { Magnet } from '../reactbits';

export default function ActionButton({
  label,
  icon: Icon,
  variant = 'outline',
  magnetic = false,
  onClick,
}) {
  const baseClasses =
    'dn-button inline-flex items-center justify-center gap-2 rounded-[var(--dn-radius-md)] px-4 py-2.5 text-sm font-medium transition-colors duration-[var(--dn-duration-fast)] ease-[var(--dn-spring-snappy)] shadow-[var(--dn-shadow-xs)] active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--dn-bg-canvas)]';

  const variants = {
    primary:
      'bg-[var(--dn-brand-primary)] text-[var(--dn-brand-primary-fg)] border border-transparent hover:bg-[var(--dn-brand-primary-hover)]',
    outline:
      'bg-[var(--dn-bg-surface)] text-[var(--dn-text-primary)] border border-[var(--dn-border-default)] hover:border-[var(--dn-border-strong)] hover:bg-[var(--dn-bg-subtle)]',
    dark:
      'bg-[#101413] text-[#F8F7F4] border border-[#28302b] hover:bg-[#202622]',
  };

  const buttonNode = (
    <button
      type="button"
      onClick={onClick}
      className={`${baseClasses} ${variants[variant] || variants.outline}`}
    >
      {Icon && <Icon size={15} strokeWidth={2} aria-hidden="true" />}
      <span>{label}</span>
    </button>
  );

  if (magnetic) {
    return (
      <Magnet padding={44} magnetStrength={5} maxOffset={3}>
        {buttonNode}
      </Magnet>
    );
  }

  return buttonNode;
}
