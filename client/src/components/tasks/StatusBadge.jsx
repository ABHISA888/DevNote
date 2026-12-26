import { CheckCircle2, Circle, Clock3, Eye } from 'lucide-react';
import { normalizeTaskStatus } from './taskUtils';

const CONFIG = {
  Todo: {
    label: 'To Do',
    classes:
      'border-[var(--dn-border-default)] bg-[var(--dn-bg-elevated)] text-[var(--dn-text-secondary)]',
    Icon: Circle,
  },
  'In Progress': {
    label: 'In Progress',
    classes:
      'border-[var(--dn-brand-primary)]/35 bg-[var(--dn-brand-primary-subtle)] text-[var(--dn-brand-primary-text)]',
    Icon: Clock3,
  },
  Review: {
    label: 'In Review',
    classes:
      'border-[var(--dn-status-warning-border)] bg-[var(--dn-status-warning-bg)] text-[var(--dn-status-warning)]',
    Icon: Eye,
  },
  Completed: {
    label: 'Done',
    classes:
      'border-[var(--dn-status-success-border)] bg-[var(--dn-status-success-bg)] text-[var(--dn-status-success)]',
    Icon: CheckCircle2,
  },
};

export default function StatusBadge({ status }) {
  const canonical = normalizeTaskStatus(status);
  const cfg = CONFIG[canonical] || CONFIG.Todo;
  const Icon = cfg.Icon;

  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[var(--dn-radius-sm)] border px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.04em] ${cfg.classes}`}
    >
      <Icon size={10} strokeWidth={2.2} aria-hidden="true" />
      <span>{cfg.label}</span>
    </span>
  );
}
