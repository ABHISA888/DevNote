export default function ActivityItem({ icon: Icon, title, highlight, isCode, time }) {
  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] text-[var(--dn-brand-primary-text)]">
        <Icon size={13} strokeWidth={2} />
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-xs leading-relaxed text-[var(--dn-text-secondary)]">
          <span className="font-semibold text-[var(--dn-text-primary)]">{title}</span>{' '}
          {highlight &&
            (isCode ? (
              <code className="rounded-[var(--dn-radius-sm)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--dn-text-primary)]">
                {highlight}
              </code>
            ) : (
              <span className="text-[var(--dn-text-secondary)]">{highlight}</span>
            ))}
        </p>
        <p className="mt-0.5 font-mono text-[10px] text-[var(--dn-text-muted)]">{time}</p>
      </div>
    </div>
  );
}
