import { AlertTriangle, Bell, Calendar, Clock } from 'lucide-react';

export default function TimelineAlertsCard({
  startDate,
  deadline,
  estimatedDuration,
  reminderToggle,
  reminderDaysBefore,
  priority,
}) {
  const formattedStart = startDate
    ? new Date(startDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
    : 'Not set';
  const formattedDeadline = deadline
    ? new Date(deadline).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
    : 'Not set';

  const priorityBadgeClass =
    priority === 'Critical'
      ? 'border-[var(--dn-status-danger-border)] bg-[var(--dn-status-danger-bg)] text-[var(--dn-status-danger)]'
      : priority === 'High'
      ? 'border-[var(--dn-status-warning-border)] bg-[var(--dn-status-warning-bg)] text-[var(--dn-status-warning)]'
      : 'border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] text-[var(--dn-text-secondary)]';

  return (
    <section
      aria-labelledby="workspace-timeline-alerts-heading"
      className="rounded-[var(--dn-radius-xl)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] p-5 shadow-[var(--dn-shadow-xs)]"
    >
      <h3 id="workspace-timeline-alerts-heading" className="mb-4 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--dn-text-muted)]">
        Timeline &amp; Reminders
      </h3>

      <div className="space-y-3 text-xs">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-[var(--dn-text-secondary)]">
            <Calendar size={13} className="text-[var(--dn-text-muted)]" />
            <span>Start Date</span>
          </div>
          <span className="font-mono font-medium text-[var(--dn-text-primary)]">{formattedStart}</span>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-[var(--dn-text-secondary)]">
            <Calendar size={13} className="text-[var(--dn-text-muted)]" />
            <span>Deadline</span>
          </div>
          <span className="font-mono font-medium text-[var(--dn-text-primary)]">{formattedDeadline}</span>
        </div>

        {estimatedDuration && (
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-[var(--dn-text-secondary)]">
              <Clock size={13} className="text-[var(--dn-text-muted)]" />
              <span>Est. Duration</span>
            </div>
            <span className="font-mono font-medium text-[var(--dn-text-primary)]">{estimatedDuration}</span>
          </div>
        )}

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-[var(--dn-text-secondary)]">
            <AlertTriangle size={13} className="text-[var(--dn-text-muted)]" />
            <span>Priority</span>
          </div>
          <span className={`rounded-[var(--dn-radius-sm)] border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase ${priorityBadgeClass}`}>
            {priority || 'Medium'}
          </span>
        </div>

        <div className="border-t border-[var(--dn-border-subtle)] pt-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-[var(--dn-text-secondary)]">
              <Bell size={13} className={reminderToggle ? 'text-[var(--dn-brand-primary-text)]' : 'text-[var(--dn-text-muted)]'} />
              <span>Reminders</span>
            </div>
            {reminderToggle ? (
              <span className="rounded-[var(--dn-radius-sm)] border border-[var(--dn-brand-primary)]/30 bg-[var(--dn-brand-primary-subtle)] px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--dn-brand-primary-text)]">
                {reminderDaysBefore} {reminderDaysBefore === 1 ? 'day' : 'days'} before
              </span>
            ) : (
              <span className="rounded-[var(--dn-radius-sm)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] px-2 py-0.5 font-mono text-[10px] text-[var(--dn-text-muted)]">
                Disabled
              </span>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
