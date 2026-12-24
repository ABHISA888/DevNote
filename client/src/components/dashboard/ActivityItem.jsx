export default function ActivityItem({
  title,
  time,
  category,
  icon: Icon,
  iconBg,
  iconColor,
  isLast,
}) {
  return (
    <div className="relative flex items-start gap-3.5 pb-5 last:pb-0">
      {!isLast && (
        <div
          aria-hidden="true"
          className="absolute left-4 top-9 -ml-px h-[calc(100%-1rem)] w-px bg-[var(--dn-border-subtle)]"
        />
      )}

      <div
        className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--dn-border-subtle)] ${iconBg} ${iconColor} ring-4 ring-[var(--dn-bg-surface)]`}
      >
        <Icon size={14} strokeWidth={2} aria-hidden="true" />
      </div>

      <div className="flex min-w-0 flex-col pt-1">
        <span className="truncate text-sm font-medium text-[var(--dn-text-primary)]">{title}</span>
        <div className="mt-1 flex items-center gap-1.5 font-mono text-[11px] text-[var(--dn-text-muted)]">
          <span>{time}</span>
          <span aria-hidden="true">&middot;</span>
          <span>{category}</span>
        </div>
      </div>
    </div>
  );
}
