const TONE_COLORS = {
  auto: {
    cover: 'var(--dn-text-primary, #F5F6FA)',
    lines: 'var(--dn-brand-primary, #8B5CF6)',
    pen: 'var(--dn-accent-highlight, #B9A4FF)',
  },
  light: {
    cover: '#171823',
    lines: '#6741D9',
    pen: '#8B5CF6',
  },
  dark: {
    cover: '#F5F6FA',
    lines: '#8B5CF6',
    pen: '#B9A4FF',
  },
};

/**
 * DevNoteMark — Scalable architectural notebook-D brand mark.
 *
 * Geometry:
 * - Hardcover capital "D" silhouette with integrated left binding spine
 * - Subtle ruled page lines (simplified at <= 20px for crisp 16px legibility)
 * - Minimal angled pen nib/barrel in the lower-right negative space
 */
export default function DevNoteMark({
  size = 32,
  variant = 'brand',
  tone = 'auto',
  animated = false,
  reducedMotion = false,
  className = '',
  title = 'DevNote',
  decorative = false,
  ...props
}) {
  const numericSize = typeof size === 'number' ? size : 32;
  const isCompact = numericSize <= 20;
  const isMono = variant === 'monochrome';
  const palette = TONE_COLORS[tone] || TONE_COLORS.auto;

  const coverColor = isMono ? 'currentColor' : palette.cover;
  const linesColor = isMono ? 'currentColor' : palette.lines;
  const penColor = isMono ? 'currentColor' : palette.pen;

  const coverStroke = isCompact ? 4.6 : 4;
  const spineStroke = isCompact ? 3.2 : 2.8;
  const lineStroke = isCompact ? 3 : 2.6;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={numericSize}
      height={numericSize}
      viewBox="0 0 64 64"
      fill="none"
      shapeRendering="geometricPrecision"
      className={`shrink-0 ${animated ? 'dn-logo-animated' : ''} ${className}`.trim()}
      data-animated={animated ? 'true' : 'false'}
      data-reduced-motion={reducedMotion ? 'true' : 'false'}
      data-variant={variant}
      aria-hidden={decorative ? 'true' : undefined}
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : title}
      {...props}
    >
      {!decorative && title ? <title>{title}</title> : null}

      {/* Notebook D Cover */}
      <path
        className="dn-logo-cover"
        d="M13 10H30C44 10 52 18.5 52 32C52 45.5 44 54 30 54H13C11.9 54 11 53.1 11 52V12C11 10.9 11.9 10 13 10Z"
        stroke={coverColor}
        strokeWidth={coverStroke}
        strokeLinejoin="round"
      />

      {/* Integrated Notebook Spine */}
      <path
        className="dn-logo-spine"
        d="M20 11.5V52.5"
        stroke={coverColor}
        strokeWidth={spineStroke}
        strokeLinecap="round"
      />

      {/* Subtle Ruled Page Lines */}
      {isCompact ? (
        <>
          <path
            className="dn-logo-line-1"
            d="M26 24H40"
            stroke={linesColor}
            strokeWidth={lineStroke}
            strokeLinecap="round"
          />
          <path
            className="dn-logo-line-2"
            d="M26 33H35"
            stroke={linesColor}
            strokeWidth={lineStroke}
            strokeLinecap="round"
          />
        </>
      ) : (
        <>
          <path
            className="dn-logo-line-1"
            d="M26 22H40"
            stroke={linesColor}
            strokeWidth={lineStroke}
            strokeLinecap="round"
          />
          <path
            className="dn-logo-line-2"
            d="M26 29.5H36"
            stroke={linesColor}
            strokeWidth={lineStroke}
            strokeLinecap="round"
          />
          <path
            className="dn-logo-line-3"
            d="M26 37H31"
            stroke={linesColor}
            strokeWidth={lineStroke}
            strokeLinecap="round"
          />
        </>
      )}

      {/* Minimal Architectural Pen Element */}
      <g className="dn-logo-pen">
        <path
          d="M31.5 45L33.5 39.8L41.8 31.5L45 34.7L36.7 43L31.5 45Z"
          fill={penColor}
        />
        {!isCompact && (
          <path
            d="M33.3 43.2L35.8 40.7"
            stroke={isMono ? 'currentColor' : tone === 'light' ? '#F5F6FA' : '#08090D'}
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        )}
      </g>
    </svg>
  );
}
