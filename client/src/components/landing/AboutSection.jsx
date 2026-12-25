import { Compass, Code2 } from 'lucide-react';
import AnimatedContent from '../reactbits/AnimatedContent';
import SplitText from '../reactbits/SplitText';
import { usePrefersReducedMotion } from '../../hooks/useScrollReveal';

export default function AboutSection() {
  const prefersReducedMotion = usePrefersReducedMotion();

  return (
    <section
      id="about"
      className="scroll-mt-16 border-b border-[var(--dn-border-subtle)] bg-[var(--dn-bg-subtle)]/40 py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <AnimatedContent
          distance={24}
          duration={0.6}
          trigger="scroll"
          className="mx-auto max-w-2xl text-center"
        >
          <p className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-[var(--dn-brand-primary-text)]">
            About
          </p>
          <h2 className="mt-2.5 text-3xl font-semibold tracking-[-0.025em] text-[var(--dn-text-primary)] sm:text-4xl">
            <span className="sr-only">Built for calm engineering focus</span>
            {prefersReducedMotion ? (
              <span aria-hidden="true">Built for calm engineering focus</span>
            ) : (
              <SplitText
                tag="span"
                text="Built for calm engineering focus"
                splitType="words"
                effect="blur"
                delay={24}
                duration={0.6}
                trigger="view"
                threshold={0.12}
                rootMargin="0px"
                textAlign="center"
                ariaHidden
                className="block"
              />
            )}
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[var(--dn-text-secondary)]">
            DevNote keeps project planning, GitHub context, technical notes, and environment secrets in one coherent workspace.
          </p>
        </AnimatedContent>

        <AnimatedContent
          distance={26}
          delay={0.08}
          duration={0.6}
          trigger="scroll"
          className="mx-auto mt-10 max-w-3xl rounded-[var(--dn-radius-xl)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)] p-8 shadow-[var(--dn-shadow-xs)] sm:p-10"
        >
          <p className="text-center text-sm leading-relaxed text-[var(--dn-text-secondary)]">
            DevNote was engineered to reduce context switching across day-to-day software development—combining project structure, repository visibility, task ownership, Markdown notes, and encrypted environment variables.
          </p>

          <div className="mt-8 grid gap-6 border-t border-[var(--dn-border-subtle)] pt-8 sm:grid-cols-2">
            <div className="flex items-start gap-3.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--dn-radius-lg)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] text-[var(--dn-brand-primary-text)]">
                <Code2 size={16} aria-hidden="true" />
              </div>
              <div>
                <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--dn-text-muted)]">
                  Engineered By
                </h3>
                <p className="mt-1 text-sm font-semibold text-[var(--dn-text-primary)]">
                  Abhinivesh S and DevaHarsheni
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--dn-radius-lg)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] text-[var(--dn-brand-primary-text)]">
                <Compass size={16} aria-hidden="true" />
              </div>
              <div>
                <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--dn-text-muted)]">
                  Design Standard
                </h3>
                <p className="mt-1 text-sm text-[var(--dn-text-secondary)]">
                  Fast, clear, role-aware developer workspaces without clutter.
                </p>
              </div>
            </div>
          </div>
        </AnimatedContent>
      </div>
    </section>
  );
}
