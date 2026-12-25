export default function ProjectStatCard({ label, value, valueColor = 'text-[var(--dn-text-primary)]' }) {
  return (
    <div className="flex flex-col justify-between gap-1 px-4 py-3">
      <span className="font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-[var(--dn-text-muted)]">
        {label}
      </span>
      <span className={`truncate font-mono text-sm font-semibold ${valueColor}`} title={String(value)}>
        {value}
      </span>
    </div>
  );
}
