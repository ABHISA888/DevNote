import { ArrowLeft, FileText } from 'lucide-react';

export default function EmptyState() {
  return (
    <div className="flex h-full flex-col items-center justify-center bg-[var(--dn-bg-canvas)] p-6">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-[var(--dn-radius-xl)] border border-[var(--dn-brand-primary)]/30 bg-[var(--dn-brand-primary-subtle)] text-[var(--dn-brand-primary-text)]">
        <FileText size={26} />
      </div>
      <h2 className="text-lg font-semibold tracking-tight text-[var(--dn-text-primary)]">No Note Selected</h2>
      <p className="mt-2 flex max-w-xs items-center justify-center gap-2 text-center text-sm text-[var(--dn-text-secondary)]">
        <ArrowLeft size={15} className="shrink-0 text-[var(--dn-text-muted)]" />
        Select a note from the sidebar or create a new one to start writing.
      </p>
    </div>
  );
}
