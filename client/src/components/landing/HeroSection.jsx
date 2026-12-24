import { lazy, Suspense, useRef } from 'react';
import { Link } from 'react-router-dom';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { ArrowDown, ArrowRight } from 'lucide-react';
import WorkspacePreview from './WorkspacePreview';
import { usePrefersReducedMotion } from '../../hooks/useScrollReveal';

gsap.registerPlugin(useGSAP);

const HeroDarkVeil = lazy(() => import('./HeroDarkVeil'));

const HEADLINE_WORDS = ['Never', 'lose', 'your'];
const HEADLINE_ACCENT_WORDS = ['project', 'context.'];

export default function HeroSection({ heroReady = true }) {
  const heroRef = useRef(null);
  const hasChoreographedRef = useRef(false);
  const prefersReducedMotion = usePrefersReducedMotion();

  useGSAP(
    () => {
      const root = heroRef.current;
      if (!root || !heroReady || prefersReducedMotion || hasChoreographedRef.current) return;
      hasChoreographedRef.current = true;

      const eyebrow = root.querySelector('[data-hero-el="eyebrow"]');
      const words = root.querySelectorAll('[data-hero-el="word"]');
      const subcopy = root.querySelector('[data-hero-el="subcopy"]');
      const ctas = root.querySelector('[data-hero-el="ctas"]');
      const preview = root.querySelector('[data-hero-el="preview"]');
      const veil = root.querySelector('[data-hero-el="veil"]');

      const tl = gsap.timeline({ defaults: { clearProps: 'transform,opacity' } });

      if (veil) {
        tl.fromTo(veil, { opacity: 0.4 }, { opacity: 1, duration: 0.7, ease: 'power2.out' }, 0);
      }

      if (eyebrow) {
        tl.from(
          eyebrow,
          { y: 10, opacity: 0, duration: 0.34, ease: 'power3.out' },
          0.02
        );
      }

      if (words.length > 0) {
        tl.from(
          words,
          {
            y: 18,
            opacity: 0,
            duration: 0.42,
            stagger: 0.045,
            ease: 'power3.out',
          },
          0.08
        );
      }

      if (subcopy) {
        tl.from(
          subcopy,
          { y: 12, opacity: 0, duration: 0.38, ease: 'power3.out' },
          0.22
        );
      }

      if (ctas) {
        tl.from(
          ctas,
          { y: 12, opacity: 0, duration: 0.36, ease: 'power3.out' },
          0.3
        );
      }

      if (preview) {
        tl.from(
          preview,
          { y: 20, opacity: 0, duration: 0.52, ease: 'power3.out' },
          0.34
        );
      }
    },
    { scope: heroRef, dependencies: [heroReady, prefersReducedMotion] }
  );

  return (
    <section
      ref={heroRef}
      className="relative overflow-hidden border-b border-[var(--dn-border-subtle)] bg-[var(--dn-bg-canvas)] pb-16 pt-12 sm:pb-24 sm:pt-16 lg:pb-28 lg:pt-20"
    >
      {/* Static CSS Midnight Studio atmospheric backdrop + subtle hairline grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            'radial-gradient(ellipse 70% 50% at 50% 0%, var(--dn-brand-primary-subtle) 0%, transparent 72%)',
        }}
      />

      {/* Lazy-loaded DarkVeil sculpted violet lighting (desktop + WebGL2 + no reduced motion) */}
      <div data-hero-el="veil" aria-hidden="true" className="pointer-events-none absolute inset-0">
        <Suspense fallback={null}>
          <HeroDarkVeil paused={!heroReady} />
        </Suspense>
      </div>

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Centered Editorial Impact */}
        <div className="mx-auto max-w-3xl text-center">
          <div
            data-hero-el="eyebrow"
            className="inline-flex items-center gap-2 rounded-[var(--dn-radius-pill)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)]/90 px-3 py-1 text-[11px] font-medium tracking-[0.03em] text-[var(--dn-text-secondary)] backdrop-blur-sm"
          >
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-[var(--dn-brand-primary)]"
            />
            <span className="font-mono">DevNote Workspace · Midnight Studio</span>
          </div>

          <h1 className="mt-6 text-[2.35rem] font-semibold leading-[1.06] tracking-[-0.035em] text-[var(--dn-text-primary)] sm:text-6xl lg:text-[4.1rem]">
            {HEADLINE_WORDS.map((word) => (
              <span key={word} data-hero-el="word" className="inline-block mr-[0.26em]">
                {word}
              </span>
            ))}
            <span className="whitespace-nowrap">
              {HEADLINE_ACCENT_WORDS.map((word, idx) => (
                <span
                  key={word}
                  data-hero-el="word"
                  className={`inline-block font-serif font-medium italic text-[var(--dn-brand-primary-text)] ${
                    idx === 0 ? 'mr-[0.24em]' : ''
                  }`}
                >
                  {word}
                </span>
              ))}
            </span>
          </h1>

          <p
            data-hero-el="subcopy"
            className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-[var(--dn-text-secondary)] sm:text-lg"
          >
            Your repositories, tasks, technical notes and development workflow, connected in one
            workspace.
          </p>

          {/* Refined Primary & Secondary CTAs */}
          <div
            data-hero-el="ctas"
            className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center"
          >
            <Link
              to="/signup"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-[var(--dn-radius-lg)] bg-[var(--dn-brand-primary-btn)] px-6 text-sm font-medium text-[var(--dn-brand-primary-fg)] shadow-[var(--dn-shadow-xs)] transition-all duration-[var(--dn-duration-fast)] hover:-translate-y-px hover:bg-[var(--dn-brand-primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--dn-bg-canvas)]"
            >
              <span>Get Started</span>
              <ArrowRight size={15} aria-hidden="true" />
            </Link>

            <Link
              to="/login"
              className="inline-flex h-11 items-center justify-center rounded-[var(--dn-radius-lg)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)]/90 px-6 text-sm font-medium text-[var(--dn-text-primary)] backdrop-blur-sm transition-colors duration-[var(--dn-duration-fast)] hover:border-[var(--dn-border-strong)] hover:bg-[var(--dn-bg-elevated)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--dn-bg-canvas)]"
            >
              Login
            </Link>

            <a
              href="#workspace-preview"
              className="inline-flex h-11 items-center justify-center gap-1.5 rounded-[var(--dn-radius-lg)] px-3 text-xs font-medium text-[var(--dn-text-muted)] transition-colors hover:text-[var(--dn-text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
            >
              <span>Inspect workspace</span>
              <ArrowDown size={13} aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Interactive Midnight Studio Workspace Showcase */}
        <div
          id="workspace-preview"
          data-hero-el="preview"
          className="mx-auto mt-12 max-w-5xl sm:mt-14"
        >
          <WorkspacePreview />
        </div>
      </div>
    </section>
  );
}
