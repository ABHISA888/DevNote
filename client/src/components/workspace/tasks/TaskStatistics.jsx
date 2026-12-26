export default function TaskStatistics({
  total = 0,
  completed = 0,
  overdue = 0,
  inProgress = 0,
  review = 0,
}) {
  const completionPct = total > 0 ? Math.round((completed / total) * 100) : 0;

  const items = [
    {
      id: 'total',
      label: 'Total',
      value: total,
      tone: 'text-[var(--dn-text-primary)]',
    },
    {
      id: 'active',
      label: 'Active',
      value: inProgress + review,
      tone: 'text-[var(--dn-text-primary)]',
    },
    {
      id: 'overdue',
      label: 'Overdue',
      value: overdue,
      tone: overdue > 0 ? 'text-[var(--dn-status-danger)]' : 'text-[var(--dn-text-muted)]',
    },
    {
      id: 'done',
      label: 'Done',
      value: completed,
      tone: 'text-[var(--dn-status-success)]',
    },
    {
      id: 'progress',
      label: 'Completion',
      value: `${completionPct}%`,
      tone: 'text-[var(--dn-brand-primary-text)]',
      showBar: true,
      spanMobileFull: true,
    },
  ];

  return (
    <div className="mb-5 grid grid-cols-2 gap-px overflow-hidden rounded-[var(--dn-radius-xl)] border border-[var(--dn-border-subtle)] bg-[var(--dn-border-subtle)] sm:grid-cols-5">
      {items.map((item) => (
        <div
          key={item.id}
          className={`flex flex-col justify-center bg-[var(--dn-bg-surface)] px-4 py-3 ${
            item.spanMobileFull ? 'col-span-2 sm:col-span-1' : ''
          }`}
        >
          <span className="font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-[var(--dn-text-muted)]">
            {item.label}
          </span>
          <div className="mt-1 flex items-center gap-2.5">
            <span className={`font-mono text-lg font-semibold tabular-nums ${item.tone}`}>
              {item.value}
            </span>
            {item.showBar && (
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[var(--dn-bg-muted)]">
                <div
                  className="h-full rounded-full bg-[var(--dn-brand-primary)] transition-all duration-300"
                  style={{ width: `${completionPct}%` }}
                />
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
