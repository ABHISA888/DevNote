export default function DeadlineItem({ title, dueDate, isPrimary }) {
  return (
    <div className="flex items-start gap-3">
      <div className="mt-1.5 flex flex-col items-center">
        <span
          aria-hidden="true"
          className={`h-2.5 w-2.5 rounded-full border-2 ${
            isPrimary
              ? 'border-[var(--dn-brand-primary)] bg-[var(--dn-brand-primary)]'
              : 'border-[var(--dn-border-strong)] bg-[var(--dn-bg-surface)]'
          }`}
        />
      </div>

      <div className="min-w-0">
        <p className="text-xs font-semibold text-[var(--dn-text-primary)]">{title}</p>
        <p className="mt-0.5 font-mono text-[11px] text-[var(--dn-text-muted)]">{dueDate}</p>
      </div>
    </div>
  );
}
