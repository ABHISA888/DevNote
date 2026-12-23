import { useScrollReveal } from '../../hooks/useScrollReveal';

const steps = [
  {
    number: '01',
    title: 'Create or Import Project',
    description:
      'Start from scratch or import a GitHub repository URL to populate README content, stack details, and repository stats.',
  },
  {
    number: '02',
    title: 'Organize Context & Roles',
    description:
      'Invite collaborators via workspace links and assign Owner, Editor, or Viewer permissions across your workspace.',
  },
  {
    number: '03',
    title: 'Execute & Document',
    description:
      'Manage multi-assignee tasks alongside Markdown architecture notes and project deadlines.',
  },
  {
    number: '04',
    title: 'Protect Environment Config',
    description:
      'Separate Development, Testing, and Production variables with masked secret storage and Owner-only reveal.',
  },
];

export default function WorkflowSection() {
  const { ref, isVisible } = useScrollReveal();

  return (
    <section
      id="workflow"
      className="border-b border-[var(--dn-border-subtle)] bg-[var(--dn-bg-canvas)] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div
          ref={ref}
          data-visible={isVisible ? 'true' : 'false'}
          className="dn-reveal mx-auto max-w-2xl text-center"
        >
          <p className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-[var(--dn-accent-champagne-text)]">
            Workflow
          </p>
          <h2 className="mt-2.5 text-3xl font-semibold tracking-[-0.025em] text-[var(--dn-text-primary)] sm:text-4xl">
            How DevNote fits your engineering loop
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[var(--dn-text-secondary)]">
            Built to keep code context, documentation, tasks, and environment configuration aligned from kickoff to release.
          </p>
        </div>

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => (
            <div
              key={step.title}
              data-visible={isVisible ? 'true' : 'false'}
              style={{ '--dn-delay': `${index * 60}ms` }}
              className="dn-reveal rounded-[var(--dn-radius-xl)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] p-6 shadow-[var(--dn-shadow-xs)]"
            >
              <div className="flex items-center justify-between border-b border-[var(--dn-border-subtle)] pb-3">
                <span className="font-mono text-xs font-semibold text-[var(--dn-brand-primary)]">
                  {step.number}
                </span>
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full bg-[var(--dn-accent-champagne)]"
                />
              </div>
              <h3 className="mt-4 text-base font-semibold tracking-[-0.01em] text-[var(--dn-text-primary)]">
                {step.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--dn-text-secondary)]">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
