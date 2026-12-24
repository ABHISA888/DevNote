import { FolderPlus, Pencil } from 'lucide-react';
import ActivityItem from './ActivityItem';

export default function RecentActivity({ projects = [] }) {
  const sorted = [...projects].sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));

  const activities = [];
  sorted.forEach((p) => {
    const timeStr = new Date(p.updatedAt).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });

    if (p.updatedAt && p.createdAt && p.updatedAt !== p.createdAt) {
      activities.push({
        id: `update-${p._id}`,
        title: `Updated project "${p.name}"`,
        time: timeStr,
        category: 'Update',
        icon: Pencil,
        iconBg: 'bg-[var(--dn-brand-primary-subtle)]',
        iconColor: 'text-[var(--dn-brand-primary)]',
      });
    }

    activities.push({
      id: `create-${p._id}`,
      title: `Created project "${p.name}"`,
      time: new Date(p.createdAt).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
      category: 'Creation',
      icon: FolderPlus,
      iconBg: 'bg-[var(--dn-bg-elevated)]',
      iconColor: 'text-[var(--dn-text-secondary)]',
    });
  });

  const displayActivities = activities.slice(0, 5);

  return (
    <section
      aria-labelledby="recent-activity-heading"
      className="rounded-[var(--dn-radius-lg)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] p-6 shadow-[var(--dn-shadow-xs)]"
    >
      <div className="mb-6 flex items-center justify-between">
        <h2
          id="recent-activity-heading"
          className="text-base font-semibold tracking-[-0.015em] text-[var(--dn-text-primary)]"
        >
          Recent Activity
        </h2>
      </div>

      {displayActivities.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-[var(--dn-radius-md)] border border-dashed border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] py-6 text-center">
          <p className="text-xs font-medium text-[var(--dn-text-muted)]">No recent activity.</p>
        </div>
      ) : (
        <div className="flex flex-col">
          {displayActivities.map((activity, idx) => (
            <ActivityItem
              key={activity.id}
              {...activity}
              isLast={idx === displayActivities.length - 1}
            />
          ))}
        </div>
      )}
    </section>
  );
}
