import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';
import { useScrollReveal } from '../../hooks/useScrollReveal';

const planFeatures = [
  'Project Workspaces & Role Permissions',
  'GitHub Repository & README Import',
  'Markdown Developer Notes',
  'Multi-Assignee Task Tracking',
  'Encrypted Environment Variable Vault',
  'Workspace Invite Links',
];

export default function PricingSection() {
  const { ref, isVisible } = useScrollReveal();

  return (
    <section
      id="pricing"
      className="border-b border-[var(--dn-border-subtle)] bg-[var(--dn-bg-canvas)] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div
          ref={ref}
          data-visible={isVisible ? 'true' : 'false'}
          className="dn-reveal mx-auto max-w-2xl text-center"
        >
          <p className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-[var(--dn-accent-champagne-text)]">
            Pricing
          </p>
          <h2 className="mt-2.5 text-3xl font-semibold tracking-[-0.025em] text-[var(--dn-text-primary)] sm:text-4xl">
            Simple, transparent access
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[var(--dn-text-secondary)]">
            Start organizing your repositories, tasks, notes, and environment variables with zero friction.
          </p>
        </div>

        <div className="mt-12 flex justify-center">
          <div
            data-visible={isVisible ? 'true' : 'false'}
            style={{ '--dn-delay': '80ms' }}
            className="dn-reveal w-full max-w-md rounded-[var(--dn-radius-xl)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)] p-8 shadow-[var(--dn-shadow-sm)]"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold tracking-[-0.015em] text-[var(--dn-text-primary)]">
                Workspace Plan
              </h3>
              <span className="rounded-[var(--dn-radius-sm)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-subtle)] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[var(--dn-brand-primary)]">
                Free
              </span>
            </div>

            <p className="mt-2 text-sm text-[var(--dn-text-secondary)]">
              Full access to DevNote project workspaces, GitHub sync, tasks, notes, and encrypted env storage.
            </p>

            <div className="mt-6 flex items-baseline gap-1.5 border-b border-[var(--dn-border-subtle)] pb-6">
              <span className="font-mono text-4xl font-semibold tracking-tight text-[var(--dn-text-primary)]">
                ₹0
              </span>
              <span className="text-sm text-[var(--dn-text-muted)]">/ month</span>
            </div>

            <ul className="mt-6 space-y-3">
              {planFeatures.map((feat) => (
                <li key={feat} className="flex items-start gap-2.5">
                  <span
                    aria-hidden="true"
                    className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[var(--dn-brand-primary-subtle)] text-[var(--dn-brand-primary)]"
                  >
                    <Check size={11} strokeWidth={2.5} />
                  </span>
                  <span className="text-xs font-medium text-[var(--dn-text-secondary)]">
                    {feat}
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-8">
              <Link
                to="/signup"
                className="flex h-10 w-full items-center justify-center rounded-[var(--dn-radius-md)] bg-[var(--dn-brand-primary)] text-sm font-medium text-[var(--dn-brand-primary-fg)] transition-colors hover:bg-[var(--dn-brand-primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--dn-bg-surface)]"
              >
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
