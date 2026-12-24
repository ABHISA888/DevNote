import ProjectStatCard from './ProjectStatCard';

export default function ProjectStats({ stats = [] }) {
  if (!stats.length) return null;

  return (
    <div className="mx-auto mt-5 max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="grid grid-cols-2 divide-x divide-y divide-[var(--dn-border-subtle)] overflow-hidden rounded-[var(--dn-radius-lg)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] sm:grid-cols-3 lg:grid-cols-6 lg:divide-y-0">
        {stats.map((stat) => (
          <ProjectStatCard
            key={stat.id}
            label={stat.label}
            value={stat.value}
            valueColor={stat.valueColor}
          />
        ))}
      </div>
    </div>
  );
}
