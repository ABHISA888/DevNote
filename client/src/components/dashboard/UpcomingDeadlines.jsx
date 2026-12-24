import { Link } from 'react-router-dom';
import { CalendarClock } from 'lucide-react';
import DeadlineCard from './DeadlineCard';

export default function UpcomingDeadlines({ projects = [] }) {
  const upcomingDeadlines = projects
    .filter((p) => p.deadline && p.status !== 'Completed')
    .sort((a, b) => new Date(a.deadline) - new Date(b.deadline))
    .slice(0, 3);

  return (
    <section
      aria-labelledby="upcoming-deadlines-heading"
      className="rounded-[var(--dn-radius-lg)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] p-6 shadow-[var(--dn-shadow-xs)]"
    >
      <div className="mb-5 flex items-center justify-between">
        <h2
          id="upcoming-deadlines-heading"
          className="text-base font-semibold tracking-[-0.015em] text-[var(--dn-text-primary)]"
        >
          Upcoming Deadlines
        </h2>
        <Link
          to="/projects"
          className="text-xs font-medium text-[var(--dn-brand-primary)] transition-colors hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
        >
          View all
        </Link>
      </div>

      {upcomingDeadlines.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2 rounded-[var(--dn-radius-md)] border border-dashed border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] py-6 text-center">
          <CalendarClock size={18} className="text-[var(--dn-text-muted)]" aria-hidden="true" />
          <p className="text-xs font-medium text-[var(--dn-text-muted)]">
            No upcoming project deadlines scheduled.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {upcomingDeadlines.map((p) => {
            let progressPercent = 0;
            if (p.status === 'In Review') progressPercent = 75;
            else if (p.status === 'In Progress') progressPercent = 50;

            const diffTime = new Date(p.deadline) - new Date();
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

            let timeLabel = '';
            let timeColor = '';
            if (diffDays < 0) {
              timeLabel = 'Overdue';
              timeColor = 'text-[var(--dn-status-danger)] font-semibold';
            } else if (diffDays === 0) {
              timeLabel = 'Today';
              timeColor = 'text-[var(--dn-status-danger)] font-semibold';
            } else if (diffDays === 1) {
              timeLabel = 'Tomorrow';
              timeColor = 'text-[var(--dn-status-warning)] font-semibold';
            } else {
              timeLabel = `In ${diffDays} days`;
              timeColor = 'text-[var(--dn-text-muted)] font-medium';
            }

            return (
              <DeadlineCard
                key={p._id || p.id}
                id={p._id || p.id}
                title={p.name}
                timeLabel={timeLabel}
                timeColor={timeColor}
                progressPercent={progressPercent}
              />
            );
          })}
        </div>
      )}
    </section>
  );
}
