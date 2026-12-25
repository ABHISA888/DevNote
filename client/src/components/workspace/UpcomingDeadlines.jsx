import { CalendarClock } from 'lucide-react';
import DeadlineItem from './DeadlineItem';

export default function UpcomingDeadlines({ deadlines = [] }) {
  return (
    <section
      aria-labelledby="workspace-deadlines-heading"
      className="rounded-[var(--dn-radius-xl)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] p-5 shadow-[var(--dn-shadow-xs)]"
    >
      <div className="mb-4 flex items-center justify-between gap-2">
        <h2 id="workspace-deadlines-heading" className="text-sm font-semibold text-[var(--dn-text-primary)]">
          Schedule &amp; Milestones
        </h2>
        <CalendarClock size={14} className="text-[var(--dn-text-muted)]" />
      </div>

      {deadlines.length > 0 ? (
        <div className="space-y-4">
          {deadlines.map((deadline) => (
            <DeadlineItem key={deadline.id} {...deadline} />
          ))}
        </div>
      ) : (
        <div className="rounded-[var(--dn-radius-lg)] border border-dashed border-[var(--dn-border-default)] bg-[var(--dn-bg-elevated)] px-4 py-6 text-center">
          <p className="text-xs font-medium text-[var(--dn-text-secondary)]">
            No start date or target deadline configured.
          </p>
        </div>
      )}
    </section>
  );
}
