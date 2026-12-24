import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import AnimatedContent from '../reactbits/AnimatedContent';
import SpotlightCard from '../reactbits/SpotlightCard';

export default function CTASection() {
  return (
    <section className="bg-[var(--dn-bg-canvas)] px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <AnimatedContent distance={28} duration={0.65} trigger="scroll">
          <SpotlightCard
            className="relative overflow-hidden border border-[var(--dn-border-default)] px-6 py-14 text-center shadow-[var(--dn-shadow-md)] sm:px-12 sm:py-16"
            intensity={0.22}
            borderGlow={0.45}
            spotlightSize={320}
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[var(--dn-brand-primary)]/70 to-transparent"
            />
            <span
              aria-hidden="true"
              className="mx-auto mb-5 block h-px w-12 bg-[var(--dn-brand-primary)]"
            />
            <h2 className="mx-auto max-w-xl text-2xl font-semibold tracking-[-0.025em] text-[var(--dn-text-primary)] sm:text-4xl">
              Keep every repository, note, and task in context.
            </h2>
            <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-[var(--dn-text-secondary)]">
              Create your DevNote workspace in seconds and collaborate cleanly with your engineering team.
            </p>

            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                to="/signup"
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-[var(--dn-radius-lg)] bg-[var(--dn-brand-primary-btn)] px-6 text-sm font-medium text-[var(--dn-brand-primary-fg)] transition-colors hover:bg-[var(--dn-brand-primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--dn-bg-surface)] sm:w-auto"
              >
                <span>Get Started</span>
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
              <Link
                to="/login"
                className="inline-flex h-11 w-full items-center justify-center rounded-[var(--dn-radius-lg)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-elevated)] px-6 text-sm font-medium text-[var(--dn-text-primary)] transition-colors hover:border-[var(--dn-border-strong)] hover:bg-[var(--dn-bg-subtle)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--dn-bg-surface)] sm:w-auto"
              >
                Login
              </Link>
            </div>
          </SpotlightCard>
        </AnimatedContent>
      </div>
    </section>
  );
}
