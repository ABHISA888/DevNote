import { SpotlightCard, CountUp } from '../reactbits';

export default function StatCard({
  label,
  value,
  numericValue,
  suffix = '',
  icon: Icon,
  iconColor = 'text-[var(--dn-brand-primary)]',
  metaText,
  metaColor = 'text-[var(--dn-text-muted)]',
  type,
  progressValue = 0,
  fill = false,
  layout = 'default',
}) {
  const showCountUp = typeof numericValue === 'number' && !Number.isNaN(numericValue);

  return (
    <SpotlightCard
      className="dn-card-lift flex flex-col justify-between p-5"
      intensity={0.18}
      borderGlow={0.38}
      spotlightSize={180}
    >
      <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.07em] text-[var(--dn-text-muted)]">
        {label}
      </h3>

      {layout === 'stacked' ? (
        <div className="mt-4 flex flex-col items-start justify-center gap-1.5">
          <span className="font-mono text-3xl font-semibold leading-none tracking-tight text-[var(--dn-text-primary)]">
            {showCountUp ? (
              <CountUp to={numericValue} suffix={suffix} duration={0.65} trigger="load" />
            ) : (
              value
            )}
          </span>
          <div className="flex items-center gap-1.5">
            {Icon && (
              <Icon
                size={14}
                className={`${iconColor} ${fill ? 'fill-current' : ''}`}
                strokeWidth={2.2}
                aria-hidden="true"
              />
            )}
            {metaText && (
              <span className={`text-xs font-medium whitespace-nowrap ${metaColor}`}>
                {metaText}
              </span>
            )}
          </div>
        </div>
      ) : (
        <div className="mt-4 flex items-end justify-between gap-2">
          <span className="font-mono text-3xl font-semibold leading-none tracking-tight text-[var(--dn-text-primary)]">
            {showCountUp ? (
              <CountUp to={numericValue} suffix={suffix} duration={0.65} trigger="load" />
            ) : (
              value
            )}
          </span>

          <div className="flex items-center gap-1.5 pb-0.5">
            {Icon && (
              <Icon
                size={18}
                className={`${iconColor} ${fill ? 'fill-current' : ''}`}
                strokeWidth={2}
                aria-hidden="true"
              />
            )}
            {metaText && (
              <span className={`text-xs font-medium whitespace-nowrap ${metaColor}`}>
                {metaText}
              </span>
            )}
          </div>
        </div>
      )}

      {type === 'progress' && (
        <div className="mt-4 h-1 w-full overflow-hidden rounded-full bg-[var(--dn-bg-muted)]">
          <div
            className="h-full rounded-full bg-[var(--dn-brand-primary)] transition-[width] duration-[var(--dn-motion-slow)] ease-[var(--dn-spring-snappy)]"
            style={{ width: `${Math.min(100, Math.max(0, progressValue))}%` }}
          />
        </div>
      )}
    </SpotlightCard>
  );
}
