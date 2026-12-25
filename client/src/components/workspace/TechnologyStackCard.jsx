export default function TechnologyStackCard({ stack = [] }) {
  if (!Array.isArray(stack) || stack.length === 0) return null;

  return (
    <section
      aria-labelledby="workspace-stack-heading"
      className="rounded-[var(--dn-radius-xl)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] p-5 shadow-[var(--dn-shadow-xs)]"
    >
      <h3 id="workspace-stack-heading" className="mb-3.5 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--dn-text-muted)]">
        Technology Stack
      </h3>

      <div className="flex flex-wrap gap-1.5">
        {stack.map((tech) => {
          const key = typeof tech === 'string' ? tech : tech.id ?? tech.name;
          const label = typeof tech === 'string' ? tech : tech.name;
          return (
            <span
              key={key}
              className="rounded-[var(--dn-radius-sm)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] px-2.5 py-1 font-mono text-xs font-medium text-[var(--dn-text-secondary)]"
            >
              {label}
            </span>
          );
        })}
      </div>
    </section>
  );
}
