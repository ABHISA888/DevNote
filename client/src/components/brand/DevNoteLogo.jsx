import DevNoteMark from './DevNoteMark';
import DevNoteWordmark from './DevNoteWordmark';

const MARK_SIZE_MAP = {
  xs: 16,
  sm: 24,
  md: 32,
  lg: 48,
  xl: 120,
};

const GAP_MAP = {
  xs: 'gap-1.5',
  sm: 'gap-2',
  md: 'gap-2.5',
  lg: 'gap-3.5',
  xl: 'gap-5',
};

export default function DevNoteLogo({
  size = 'md',
  markSize,
  variant = 'brand',
  tone = 'auto',
  layout = 'horizontal',
  showWordmark = true,
  animated = false,
  gsapDriven = false,
  reducedMotion = false,
  className = '',
  label = 'DevNote',
}) {
  const resolvedMarkSize = markSize ?? MARK_SIZE_MAP[size] ?? MARK_SIZE_MAP.md;
  const gapClass = GAP_MAP[size] || GAP_MAP.md;
  const layoutClass =
    layout === 'stacked' ? 'flex-col items-center text-center' : 'flex-row items-center';
  const useCssAnim = animated && !gsapDriven;

  return (
    <span
      className={`inline-flex ${layoutClass} ${gapClass} ${
        useCssAnim ? 'dn-logo-animated' : ''
      } ${className}`.trim()}
      data-animated={animated ? 'true' : 'false'}
      data-reduced-motion={reducedMotion ? 'true' : 'false'}
      role="img"
      aria-label={label}
    >
      <DevNoteMark
        size={resolvedMarkSize}
        variant={variant}
        tone={tone}
        animated={animated}
        gsapDriven={gsapDriven}
        reducedMotion={reducedMotion}
        decorative
      />
      {showWordmark && (
        <DevNoteWordmark
          size={size}
          variant={variant}
          tone={tone}
          animated={animated}
          gsapDriven={gsapDriven}
          reducedMotion={reducedMotion}
        />
      )}
    </span>
  );
}
