import StatCard from './StatCard';
import { Star, CheckCircle2, FolderGit2 } from 'lucide-react';

export default function StatsGrid({ projects = [] }) {
  const totalCount = projects.length;

  const activeCount = projects.filter(
    (p) => p.status === 'In Progress' || p.status === 'active' || p.status === 'ACTIVE'
  ).length;

  const completedCount = projects.filter(
    (p) => p.status === 'Completed' || p.status === 'completed' || p.status === 'COMPLETED'
  ).length;

  const favoritesCount = projects.filter((p) => p.isFavorite).length;
  const activePercent = totalCount > 0 ? Math.round((activeCount / totalCount) * 100) : 0;

  const upcomingDeadlinesCount = projects.filter((p) => {
    if (!p.deadline || p.status === 'Completed') return false;
    const diffTime = new Date(p.deadline) - new Date();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays >= 0 && diffDays <= 7;
  }).length;

  const atRiskCount = projects.filter((p) => {
    if (p.priority === 'Critical') return true;
    if (p.deadline) {
      const diffTime = new Date(p.deadline) - new Date();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      if (diffDays < 0 && p.status !== 'Completed') return true;
    }
    return false;
  }).length;

  const healthyCount = totalCount - atRiskCount;
  const healthScorePercent = totalCount > 0 ? Math.round((healthyCount / totalCount) * 100) : 100;

  let healthMetaText = 'Critical';
  let healthMetaColor = 'text-[var(--dn-status-danger)]';

  if (healthScorePercent >= 90) {
    healthMetaText = 'Healthy';
    healthMetaColor = 'text-[var(--dn-status-success)]';
  } else if (healthScorePercent >= 75) {
    healthMetaText = 'Good';
    healthMetaColor = 'text-[var(--dn-brand-primary)]';
  } else if (healthScorePercent >= 50) {
    healthMetaText = 'Warning';
    healthMetaColor = 'text-[var(--dn-status-warning)]';
  }

  const stats = [
    {
      id: 'total',
      label: 'TOTAL PROJECTS',
      numericValue: totalCount,
      value: String(totalCount),
      metaText: totalCount === 1 ? 'workspace' : 'workspaces',
      metaColor: 'text-[var(--dn-text-muted)]',
      icon: FolderGit2,
      iconColor: 'text-[var(--dn-brand-primary)]',
    },
    {
      id: 'active',
      label: 'ACTIVE',
      numericValue: activeCount,
      value: String(activeCount),
      type: 'progress',
      progressValue: activePercent,
    },
    {
      id: 'completed',
      label: 'COMPLETED',
      numericValue: completedCount,
      value: String(completedCount),
      icon: CheckCircle2,
      iconColor: 'text-[var(--dn-status-success)]',
    },
    {
      id: 'deadlines',
      label: 'DUE IN 7 DAYS',
      numericValue: upcomingDeadlinesCount,
      value: String(upcomingDeadlinesCount),
      metaText: upcomingDeadlinesCount > 0 ? 'Upcoming' : 'Clear',
      metaColor:
        upcomingDeadlinesCount > 0
          ? 'text-[var(--dn-status-warning)]'
          : 'text-[var(--dn-text-muted)]',
    },
    {
      id: 'health',
      label: 'HEALTH SCORE',
      numericValue: healthScorePercent,
      suffix: '%',
      value: `${healthScorePercent}%`,
      metaText: `● ${healthMetaText}`,
      metaColor: healthMetaColor,
      layout: 'stacked',
    },
    {
      id: 'favorites',
      label: 'FAVORITES',
      numericValue: favoritesCount,
      value: String(favoritesCount),
      icon: Star,
      iconColor: 'text-[var(--dn-accent-champagne-text)]',
      fill: true,
    },
  ];

  return (
    <div className="mb-8 grid grid-cols-2 gap-4 border-b border-[var(--dn-border-subtle)] pb-8 md:grid-cols-3 lg:grid-cols-6">
      {stats.map((stat) => (
        <StatCard key={stat.id} {...stat} />
      ))}
    </div>
  );
}
