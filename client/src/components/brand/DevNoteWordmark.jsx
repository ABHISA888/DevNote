const SIZE_CLASSES = {
  xs: 'text-sm tracking-[-0.02em]',
  sm: 'text-base tracking-[-0.025em]',
  md: 'text-lg tracking-[-0.025em]',
  lg: 'text-2xl tracking-[-0.03em]',
  xl: 'text-4xl tracking-[-0.035em]',
};

const TONE_WORDMARK = {
  auto: {
    primary: 'text-[var(--dn-text-primary,#101413)]',
    secondary: 'text-[var(--dn-text-secondary,#3E4742)]',
  },
  light: {
    primary: 'text-[#101413]',
    secondary: 'text-[#3E4742]',
  },
  dark: {
    primary: 'text-[#F8F7F4]',
    secondary: 'text-[#C9C5BC]',
  },
};

export default function DevNoteWordmark({
  size = 'md',
  variant = 'brand',
  tone = 'auto',
  animated = false,
  reducedMotion = false,
  className = '',
}) {
  const sizeClass = SIZE_CLASSES[size] || SIZE_CLASSES.md;
  const toneSet = TONE_WORDMARK[tone] || TONE_WORDMARK.auto;
  const primaryClass = variant === 'monochrome' ? 'text-current' : toneSet.primary;
  const secondaryClass = variant === 'monochrome' ? 'text-current opacity-80' : toneSet.secondary;

  return (
    <span
      className={`inline-flex items-baseline font-sans leading-none select-none ${sizeClass} ${
        animated ? 'dn-logo-wordmark' : ''
      } ${className}`.trim()}
      data-reduced-motion={reducedMotion ? 'true' : 'false'}
    >
      <span className={`font-semibold ${primaryClass}`}>Dev</span>
      <span className={`font-serif font-medium italic pl-[0.02em] ${secondaryClass}`}>Note</span>
    </span>
  );
}
