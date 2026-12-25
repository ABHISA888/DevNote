import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { Check, ChevronDown } from 'lucide-react';
import AnimatedContent from '../reactbits/AnimatedContent';
import SpotlightCard from '../reactbits/SpotlightCard';
import { DN_EASE, DN_SPRING_SNAPPY } from '../motion';
import { usePrefersReducedMotion } from '../../hooks/useScrollReveal';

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

const LANDING_FAQS = [
  {
    id: 'roles',
    q: 'How do Owner, Editor, and Viewer roles work?',
    a: 'All permissions are enforced server-side. Owners manage workspace settings, invite links, and secret reveal operations; Editors collaborate on tasks, Markdown notes, and non-secret configuration; Viewers have read access to authorized non-secret project context.',
  },
  {
    id: 'secrets',
    q: 'How are environment variable secrets stored and revealed?',
    a: 'Secret entries are encrypted with AES-256-GCM using a 12-byte random IV and 16-byte authentication tag. List and mutation endpoints return masked metadata, and only authenticated project Owners can trigger explicit Cache-Control: no-store reveals.',
  },
  {
    id: 'github',
    q: 'What does connecting a GitHub repository sync?',
    a: 'Supplying a GitHub repository URL populates repository metadata, stack details, branches, recent activity summaries, and sanitized README.md documentation inside your project workspace without altering upstream repository code.',
  },
  {
    id: 'cost',
    q: 'Are security controls locked behind a paid tier?',
    a: 'No. Role-based access controls, multi-assignee task collaboration, Markdown notes, GitHub sync, and AES-256-GCM encrypted environment variable storage are included on the Workspace Plan.',
  },
];

export default function PricingSection() {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [selectedView, setSelectedView] = useState('all');
  const [openFaqId, setOpenFaqId] = useState(LANDING_FAQS[0].id);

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
        className="scroll-mt-16 border-b border-[var(--dn-border-subtle)] bg-[var(--dn-bg-canvas)] py-16 sm:py-20"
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
            className="mt-10 flex justify-center"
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

          {/* Compact Expandable FAQ */}
          <div id="faq" className="mx-auto mt-14 max-w-3xl scroll-mt-16 border-t border-[var(--dn-border-subtle)] pt-12">
            <div className="mb-6 text-center">
              <p className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-[var(--dn-brand-primary-text)]">
                Frequently Asked Questions
              </p>
              <h3 className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-[var(--dn-text-primary)]">
                Architecture &amp; security clarity
              </h3>
            </div>

            <div className="divide-y divide-[var(--dn-border-subtle)] overflow-hidden rounded-[var(--dn-radius-xl)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)]">
              {LANDING_FAQS.map((item) => {
                const isOpen = openFaqId === item.id;
                const panelId = `faq-panel-${item.id}`;
                return (
                  <div key={item.id}>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => setOpenFaqId(isOpen ? null : item.id)}
                      className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-[var(--dn-bg-elevated)]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--dn-border-focus)]"
                    >
                      <span className="text-sm font-semibold text-[var(--dn-text-primary)]">
                        {item.q}
                      </span>
                      <ChevronDown
                        size={16}
                        aria-hidden="true"
                        className={`shrink-0 text-[var(--dn-text-muted)] transition-transform duration-200 ${
                          isOpen ? 'rotate-180 text-[var(--dn-brand-primary-text)]' : ''
                        }`}
                      />
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          id={panelId}
                          initial={prefersReducedMotion ? false : { height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={prefersReducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                          transition={{ duration: 0.22, ease: DN_EASE }}
                          className="overflow-hidden"
                        >
                          <p className="px-5 pb-4 text-xs leading-relaxed text-[var(--dn-text-secondary)] sm:text-sm">
                            {item.a}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
