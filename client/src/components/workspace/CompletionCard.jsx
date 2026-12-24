import { motion } from 'motion/react';
import { ArrowUpRight, CheckCircle2 } from 'lucide-react';
import { DN_EASE } from '../motion';

const RADIUS = 38;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

function CircularProgress({ percent }) {
  const targetOffset = CIRCUMFERENCE * (1 - percent / 100);

  return (
    <div className="relative flex items-center justify-center">
      <svg width="104" height="104" className="-rotate-90" aria-hidden="true">
        <circle
          cx="52"
          cy="52"
          r={RADIUS}
          fill="none"
          stroke="var(--dn-border-default)"
          strokeWidth="7"
        />
        <motion.circle
          cx="52"
          cy="52"
          r={RADIUS}
          fill="none"
          stroke="var(--dn-brand-primary)"
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          initial={{ strokeDashoffset: CIRCUMFERENCE }}
          animate={{ strokeDashoffset: targetOffset }}
          transition={{ duration: 0.7, ease: DN_EASE }}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="font-mono text-xl font-semibold text-[var(--dn-text-primary)]">
          {percent}%
        </span>
        <span className="font-mono text-[9px] font-medium uppercase tracking-wider text-[var(--dn-text-muted)]">
          DONE
        </span>
      </div>
    </div>
  );
}

function StatusDistributionBar({ label, count, total, barColor }) {
  const percent = total > 0 ? Math.round((count / total) * 100) : 0;

  return (
    <div>
      <div className="mb-1 flex items-center justify-between font-mono text-[11px]">
        <span className="text-[var(--dn-text-secondary)]">{label}</span>
        <span className="font-semibold text-[var(--dn-text-primary)]">
          {count}/{total} ({percent}%)
        </span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--dn-bg-muted)]">
        <motion.div
          className={`h-full rounded-full ${barColor}`}
          initial={{ width: 0 }}
          animate={{ width: `${percent}%` }}
          transition={{ duration: 0.5, ease: DN_EASE }}
        />
      </div>
    </div>
  );
}

export default function CompletionCard({ tasks = [], onOpenTasksTab }) {
  const total = tasks.length;
  const completed = tasks.filter((t) => {
    const s = (t.status || '').toLowerCase();
    return s === 'completed' || s === 'done';
  }).length;
  const inProgress = tasks.filter((t) => (t.status || '').toLowerCase() === 'in progress').length;
  const inReview = tasks.filter((t) => {
    const s = (t.status || '').toLowerCase();
    return s === 'in review' || s === 'review';
  }).length;
  const todo = Math.max(0, total - completed - inProgress - inReview);

  const overallPercent = total > 0 ? Math.round((completed / total) * 100) : 0;

  const distributions =
    total > 0
      ? [
          { id: 'completed', label: 'Completed', count: completed, barColor: 'bg-[var(--dn-status-success)]' },
          { id: 'inprogress', label: 'In Progress', count: inProgress, barColor: 'bg-[var(--dn-brand-primary)]' },
          { id: 'inreview', label: 'In Review', count: inReview, barColor: 'bg-[var(--dn-status-warning)]' },
          { id: 'todo', label: 'Todo', count: todo, barColor: 'bg-[var(--dn-text-muted)]' },
        ].filter((row) => row.count > 0)
      : [];

  return (
    <section
      aria-labelledby="workspace-completion-heading"
      className="rounded-[var(--dn-radius-xl)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] p-5 shadow-[var(--dn-shadow-xs)]"
    >
      <div className="mb-4 flex items-center justify-between gap-2">
        <div>
          <h2 id="workspace-completion-heading" className="text-sm font-semibold text-[var(--dn-text-primary)]">
            Task Completion &amp; Distribution
          </h2>
          <p className="mt-0.5 font-mono text-[11px] text-[var(--dn-text-muted)]">
            {total > 0 ? `${completed} of ${total} tasks completed` : 'No tasks tracked yet'}
          </p>
        </div>
        {onOpenTasksTab && (
          <button
            type="button"
            onClick={onOpenTasksTab}
            className="inline-flex items-center gap-1 rounded-[var(--dn-radius-sm)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] px-2 py-1 font-mono text-[10px] font-medium text-[var(--dn-text-secondary)] transition-colors hover:border-[var(--dn-brand-primary)] hover:text-[var(--dn-brand-primary-text)]"
          >
            <span>Board</span>
            <ArrowUpRight size={11} />
          </button>
        )}
      </div>

      {total > 0 ? (
        <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center">
          <div className="shrink-0">
            <CircularProgress percent={overallPercent} />
          </div>
          <div className="w-full flex-1 space-y-3">
            {distributions.map((row) => (
              <StatusDistributionBar
                key={row.id}
                label={row.label}
                count={row.count}
                total={total}
                barColor={row.barColor}
              />
            ))}
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-[var(--dn-radius-lg)] border border-dashed border-[var(--dn-border-default)] bg-[var(--dn-bg-elevated)] px-4 py-6 text-center">
          <CheckCircle2 size={20} className="text-[var(--dn-text-muted)]" />
          <p className="mt-2 text-xs font-medium text-[var(--dn-text-secondary)]">
            No tasks have been added to this project yet.
          </p>
          {onOpenTasksTab && (
            <button
              type="button"
              onClick={onOpenTasksTab}
              className="mt-3 rounded-[var(--dn-radius-md)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--dn-text-primary)] transition-colors hover:border-[var(--dn-brand-primary)] hover:text-[var(--dn-brand-primary-text)]"
            >
              Create First Task
            </button>
          )}
        </div>
      )}
    </section>
  );
}
