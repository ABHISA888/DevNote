import { History } from 'lucide-react';
import ActivityItem from './ActivityItem';

export default function RecentActivity({ activities = [] }) {
  return (
    <section
      aria-labelledby="workspace-activity-heading"
      className="rounded-[var(--dn-radius-xl)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] p-5 shadow-[var(--dn-shadow-xs)]"
    >
      <div className="mb-4 flex items-center justify-between gap-2">
        <h2 id="workspace-activity-heading" className="text-sm font-semibold text-[var(--dn-text-primary)]">
          Workspace Timeline
        </h2>
        <History size={14} className="text-[var(--dn-text-muted)]" />
      </div>

      {activities.length > 0 ? (
        <div className="space-y-4">
          {activities.map((item) => (
            <ActivityItem key={item.id} {...item} />
          ))}
        </div>
      ) : (
        <p className="text-xs text-[var(--dn-text-muted)]">No activity events recorded yet.</p>
      )}
    </section>
  );
}
