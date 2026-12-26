import { AlertOctagon, ArrowUp, Equal, Minus } from 'lucide-react';

const CONFIG = {
  Critical: {
    label: 'Critical',
    classes:
      'border-[var(--dn-status-danger-border)] bg-[var(--dn-status-danger-bg)] text-[var(--dn-status-danger)] font-semibold',
    Icon: AlertOctagon,
  },
  High: {
    label: 'High',
    classes:
      'border-[var(--dn-status-warning-border)] bg-[var(--dn-status-warning-bg)] text-[var(--dn-status-warning)] font-medium',
    Icon: ArrowUp,
  },
  Medium: {
    label: 'Medium',
    classes:
      'border-[var(--dn-status-info-border)] bg-[var(--dn-status-info-bg)] text-[var(--dn-status-info)] font-medium',
    Icon: Equal,
  },
  Low: {
    label: 'Low',
    classes:
      'border-[var(--dn-border-default)] bg-[var(--dn-bg-elevated)] text-[var(--dn-text-muted)] font-medium',
    Icon: Minus,
  },
};

export default function PriorityBadge({ priority }) {
  const normalized = String(priority || 'Medium').trim().toLowerCase();
  const key =
    normalized === 'critical'
      ? 'Critical'
      : normalized === 'high'
      ? 'High'
      : normalized === 'low'
      ? 'Low'
      : 'Medium';
  const cfg = CONFIG[key];
  const Icon = cfg.Icon;

  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-[var(--dn-radius-sm)] border px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.04em] ${cfg.classes}`}
    >
      <Icon size={10} strokeWidth={2.2} aria-hidden="true" />
      <span>{cfg.label}</span>
    </span>
  );
}
