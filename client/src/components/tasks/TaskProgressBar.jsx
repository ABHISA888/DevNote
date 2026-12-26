import { useEffect, useState } from 'react';

export default function TaskProgressBar({ progress = 0, onUpdateProgress, readOnly = false }) {
  const [isEditing, setIsEditing] = useState(false);
  const [val, setVal] = useState(progress);

  useEffect(() => {
    setVal(progress);
  }, [progress]);

  const numVal = Math.min(100, Math.max(0, Number(val) || 0));
  const isDone = numVal === 100;
  const barColor = isDone ? 'bg-[var(--dn-status-success)]' : 'bg-[var(--dn-brand-primary)]';
  const editable = !readOnly && Boolean(onUpdateProgress);

  const commitChange = () => {
    setIsEditing(false);
    if (editable && numVal !== progress) {
      onUpdateProgress(numVal);
    }
  };

  return (
    <div className="flex w-full min-w-[110px] items-center gap-2.5">
      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[var(--dn-bg-muted)]">
        <div
          className={`h-full rounded-full transition-all duration-300 ${barColor}`}
          style={{ width: `${numVal}%` }}
        />
      </div>

      {isEditing && editable ? (
        <input
          type="number"
          min="0"
          max="100"
          aria-label="Edit task progress percentage"
          value={val}
          onChange={(e) => setVal(e.target.value)}
          onBlur={commitChange}
          onKeyDown={(e) => {
            if (e.key === 'Enter') commitChange();
            if (e.key === 'Escape') {
              setVal(progress);
              setIsEditing(false);
            }
          }}
          autoFocus
          className="h-6 w-12 rounded-[var(--dn-radius-sm)] border border-[var(--dn-border-focus)] bg-[var(--dn-bg-surface)] text-center font-mono text-[11px] font-semibold text-[var(--dn-text-primary)] outline-none"
        />
      ) : editable ? (
        <button
          type="button"
          onClick={() => {
            setVal(progress);
            setIsEditing(true);
          }}
          title="Click to edit progress"
          className="w-9 shrink-0 text-right font-mono text-[11px] font-semibold tabular-nums text-[var(--dn-text-secondary)] transition-colors hover:text-[var(--dn-brand-primary-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
        >
          {progress}%
        </button>
      ) : (
        <span className="w-9 shrink-0 text-right font-mono text-[11px] font-semibold tabular-nums text-[var(--dn-text-muted)]">
          {progress}%
        </span>
      )}
    </div>
  );
}
