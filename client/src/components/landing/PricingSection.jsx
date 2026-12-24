import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, MotionConfig } from 'motion/react';
import { Check } from 'lucide-react';
import AnimatedContent from '../reactbits/AnimatedContent';
import SpotlightCard from '../reactbits/SpotlightCard';
import { DN_SPRING_SNAPPY } from '../motion';

const FEATURE_GROUPS = {
  workspace: [
    'Unlimited Project Workspaces',
    'GitHub Repository & README Import',
    'Markdown Developer Notes',
    'Multi-Assignee Task Tracking',
  ],
  security: [
    'Owner, Editor & Viewer Role Controls',
    'AES-256-GCM Encrypted Secret Storage',
    'Owner-Only Explicit Secret Reveal',
    'Workspace Invite Link Governance',
  ],
};

export default function PricingSection() {
  const [selectedView, setSelectedView] = useState('all');

  const visibleFeatures =
    selectedView === 'workspace'
      ? FEATURE_GROUPS.workspace
      : selectedView === 'security'
      ? FEATURE_GROUPS.security
      : [...FEATURE_GROUPS.workspace, ...FEATURE_GROUPS.security];

  return (
    <MotionConfig reducedMotion="user">
      <section
        id="pricing"
        className="border-b border-[var(--dn-border-subtle)] bg-[var(--dn-bg-canvas)] py-20 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <AnimatedContent
            distance={24}
            duration={0.6}
            trigger="scroll"
            className="mx-auto max-w-2xl text-center"
          >
            <p className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-[var(--dn-brand-primary-text)]">
              Access &amp; Plan
            </p>
            <h2 className="mt-2.5 text-3xl font-semibold tracking-[-0.025em] text-[var(--dn-text-primary)] sm:text-4xl">
              Simple, transparent developer access
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[var(--dn-text-secondary)]">
              Every core capability is included on the free Workspace Plan with zero paywalled security controls.
            </p>
          </AnimatedContent>

          <AnimatedContent
            distance={28}
            delay={0.08}
            duration={0.6}
            trigger="scroll"
            className="mt-12 flex justify-center"
          >
            <SpotlightCard
              className="w-full max-w-xl border border-[var(--dn-border-default)] p-7 sm:p-8"
              intensity={0.2}
              borderGlow={0.42}
              spotlightSize={260}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-semibold tracking-[-0.015em] text-[var(--dn-text-primary)]">
                    Workspace Plan
                  </h3>
                  <p className="mt-1 text-xs text-[var(--dn-text-secondary)]">
                    Full access to projects, GitHub sync, tasks, Markdown notes, and encrypted env config.
                  </p>
                </div>
                <span className="rounded-[var(--dn-radius-sm)] border border-[var(--dn-brand-primary)]/35 bg-[var(--dn-brand-primary-subtle)] px-2.5 py-1 font-mono text-[11px] font-semibold text-[var(--dn-brand-primary-text)]">
                  Free
                </span>
              </div>

              <div className="mt-6 flex flex-wrap items-end justify-between gap-4 border-b border-[var(--dn-border-subtle)] pb-6">
                <div className="flex items-baseline gap-1.5">
                  <span className="font-mono text-4xl font-semibold tracking-tight text-[var(--dn-text-primary)]">
                    ₹0
                  </span>
                  <span className="text-sm text-[var(--dn-text-muted)]">/ month</span>
                </div>

                {/* Feature focus switcher */}
                <div
                  role="group"
                  aria-label="Filter included plan capabilities"
                  className="inline-flex items-center rounded-[var(--dn-radius-md)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] p-0.5"
                >
                  {[
                    { id: 'all', label: 'All' },
                    { id: 'workspace', label: 'Workspace' },
                    { id: 'security', label: 'Security' },
                  ].map((tab) => {
                    const active = selectedView === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setSelectedView(tab.id)}
                        aria-pressed={active}
                        className={`relative rounded-[var(--dn-radius-sm)] px-2.5 py-1 font-mono text-[10px] font-medium transition-colors ${
                          active
                            ? 'text-[var(--dn-brand-primary-fg)]'
                            : 'text-[var(--dn-text-muted)] hover:text-[var(--dn-text-primary)]'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="pricing-filter-pill"
                            transition={DN_SPRING_SNAPPY}
                            aria-hidden="true"
                            className="absolute inset-0 rounded-[var(--dn-radius-sm)] bg-[var(--dn-brand-primary-btn)]"
                          />
                        )}
                        <span className="relative z-10">{tab.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                {visibleFeatures.map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[var(--dn-brand-primary-subtle)] text-[var(--dn-brand-primary-text)]"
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
                  className="flex h-10 w-full items-center justify-center rounded-[var(--dn-radius-md)] bg-[var(--dn-brand-primary-btn)] text-sm font-semibold text-[var(--dn-brand-primary-fg)] transition-colors hover:bg-[var(--dn-brand-primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--dn-bg-surface)]"
                >
                  Get Started Free
                </Link>
              </div>
            </SpotlightCard>
          </AnimatedContent>
        </div>
      </section>
    </MotionConfig>
  );
}
