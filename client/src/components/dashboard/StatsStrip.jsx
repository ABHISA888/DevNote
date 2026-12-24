import { CountUp } from '../reactbits';

export default function StatsStrip({ projects = [], tasks = [] }) {
  const totalProjects = projects.length;
  const activeProjects = projects.filter(
    (p) => p.status === 'In Progress' || p.status === 'active' || p.status === 'ACTIVE'
  ).length;
  const completedProjects = projects.filter(
    (p) => p.status === 'Completed' || p.status === 'completed' || p.status === 'COMPLETED'
  ).length;

  const openTasks = tasks.filter((t) => t.status !== 'Completed').length;
  const completedTasks = tasks.filter((t) => t.status === 'Completed').length;

  const pinnedProjects = projects.filter((p) => p.isFavorite || p.isPinned).length;
  const dueSoonCount = projects.filter((p) => {
    if (!p.deadline || p.status === 'Completed') return false;
    const diffDays = Math.ceil((new Date(p.deadline) - new Date()) / (1000 * 60 * 60 * 24));
    return diffDays >= 0 && diffDays <= 7;
  }).length;

  const items = [
    {
      id: 'projects',
      label: 'Workspaces',
      value: totalProjects,
      sub: completedProjects > 0 ? `${completedProjects} completed` : 'total tracked',
    },
    {
      id: 'active',
      label: 'Active Projects',
      value: activeProjects,
      sub: 'in progress',
      highlight: activeProjects > 0,
    },
    {
      id: 'open-tasks',
      label: 'Open Tasks',
      value: openTasks,
      sub: 'across workspaces',
    },
    {
      id: 'done-tasks',
      label: 'Completed Tasks',
      value: completedTasks,
      sub: 'shipped items',
    },
    {
      id: 'due-soon',
      label: 'Due in 7 Days',
      value: dueSoonCount,
      sub: `${pinnedProjects} pinned`,
      warning: dueSoonCount > 0,
      spanFullMobile: true,
    },
  ];

  return (
    <section
      aria-label="Workspace overview metrics"
      className="mb-6 overflow-hidden rounded-[var(--dn-radius-xl)] border border-[var(--dn-border-subtle)] bg-[var(--dn-border-subtle)] shadow-[var(--dn-shadow-xs)]"
    >
      <div className="grid grid-cols-2 gap-px sm:grid-cols-3 lg:grid-cols-5">
        {items.map((item) => (
          <div
            key={item.id}
            className={`flex flex-col justify-between bg-[var(--dn-bg-surface)] px-4 py-3.5 ${
              item.spanFullMobile ? 'col-span-2 sm:col-span-1' : ''
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] font-medium uppercase tracking-[0.07em] text-[var(--dn-text-muted)]">
                {item.label}
              </span>
              {item.warning && (
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full bg-[var(--dn-status-warning)]"
                />
              )}
              {item.highlight && !item.warning && (
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full bg-[var(--dn-brand-primary)]"
                />
              )}
            </div>

            <div className="mt-2 flex items-baseline justify-between gap-2">
              <span className="font-mono text-2xl font-semibold tracking-tight tabular-nums text-[var(--dn-text-primary)]">
                <span className="sr-only">{item.value}</span>
                <span aria-hidden="true">
                  <CountUp to={item.value} duration={0.55} trigger="load" />
                </span>
              </span>
              <span className="truncate text-[11px] text-[var(--dn-text-muted)]">
                {item.sub}
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
