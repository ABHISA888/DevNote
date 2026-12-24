import { lazy, Suspense, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { ArrowDown, ArrowRight, GitBranch, Lock, Pause, Play } from 'lucide-react';
import WorkspacePreview from './WorkspacePreview';
import { useTheme } from '../../context/ThemeContext';
import { usePrefersReducedMotion } from '../../hooks/useScrollReveal';

gsap.registerPlugin(useGSAP);

const HeroDarkVeil = lazy(() => import('./HeroDarkVeil'));

const HEADLINE_WORDS = ['Never', 'lose', 'your'];
const HEADLINE_ACCENT_WORDS = ['project', 'context.'];

export default function HeroSection({ heroReady = true }) {
  const { resolvedTheme } = useTheme();
  const heroRef = useRef(null);
  const stageFrameRef = useRef(null);
  const hasChoreographedRef = useRef(false);
  const prefersReducedMotion = usePrefersReducedMotion();
  const [motionPaused, setMotionPaused] = useState(false);

  useGSAP(
    () => {
      const root = heroRef.current;
      if (!root || !heroReady || prefersReducedMotion || hasChoreographedRef.current) return undefined;
      hasChoreographedRef.current = true;

      const eyebrow = root.querySelector('[data-hero-el="eyebrow"]');
      const words = root.querySelectorAll('[data-hero-el="word"]');
      const subcopy = root.querySelector('[data-hero-el="subcopy"]');
      const ctas = root.querySelector('[data-hero-el="ctas"]');
      const stageFrame = stageFrameRef.current;
      const stageLayers = root.querySelectorAll('[data-center-stage="layer"]');

      // NOTE: Do NOT animate the veil container opacity/transform in this intro timeline
      // so HeroDarkVeil runs independently and continuously without interference.
      const tl = gsap.timeline();

      if (eyebrow) {
        tl.from(
          eyebrow,
          { y: 10, opacity: 0, duration: 0.34, ease: 'power3.out', clearProps: 'transform,opacity' },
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
            clearProps: 'transform,opacity',
          },
          0.08
        );
      }

      if (subcopy) {
        tl.from(
          subcopy,
          { y: 12, opacity: 0, duration: 0.38, ease: 'power3.out', clearProps: 'transform,opacity' },
          0.22
        );
      }

      if (ctas) {
        tl.from(
          ctas,
          { y: 12, opacity: 0, duration: 0.36, ease: 'power3.out', clearProps: 'transform,opacity' },
          0.3
        );
      }

      if (stageFrame) {
        tl.fromTo(
          stageFrame,
          {
            y: 28,
            scale: 0.975,
            rotationX: 6,
            opacity: 0,
            transformPerspective: 1400,
            transformOrigin: 'center top',
          },
          {
            y: 0,
            scale: 1,
            rotationX: 0,
            opacity: 1,
            duration: 0.72,
            ease: 'power3.out',
          },
          0.34
        );
      }

      if (stageLayers.length > 0) {
        tl.fromTo(
          stageLayers,
          { y: 14, opacity: 0, scale: 0.96 },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 0.48,
            stagger: 0.09,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          },
          0.56
        );
      }

      const isFinePointer =
        typeof window !== 'undefined' &&
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(pointer: fine)').matches &&
        window.innerWidth >= 1024;

      if (!stageFrame || !isFinePointer) return undefined;

      const rotX = gsap.quickTo(stageFrame, 'rotationX', { duration: 0.45, ease: 'power3.out' });
      const rotY = gsap.quickTo(stageFrame, 'rotationY', { duration: 0.45, ease: 'power3.out' });

      const onPointerMove = (e) => {
        const rect = stageFrame.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        rotY(nx * 2.6);
        rotX(-ny * 2.2);
      };

      const onPointerLeave = () => {
        rotX(0);
        rotY(0);
      };

      stageFrame.addEventListener('pointermove', onPointerMove, { passive: true });
      stageFrame.addEventListener('pointerleave', onPointerLeave);

      return () => {
        stageFrame.removeEventListener('pointermove', onPointerMove);
        stageFrame.removeEventListener('pointerleave', onPointerLeave);
      };
    },
    { scope: heroRef, dependencies: [heroReady, prefersReducedMotion] }
  );

  const stageShadowStyle =
    resolvedTheme === 'light'
      ? {
          boxShadow:
            '0 28px 68px -18px rgba(23, 24, 35, 0.12), 0 8px 24px -8px rgba(103, 65, 217, 0.10)',
        }
      : {
          boxShadow:
            '0 32px 84px -20px rgba(0, 0, 0, 0.85), 0 0 56px -18px rgba(139, 92, 246, 0.22)',
        };

  return (
    <section
      ref={heroRef}
      className="relative isolate overflow-hidden border-b border-[var(--dn-border-subtle)] bg-[var(--dn-bg-canvas)] pb-16 pt-24 sm:pb-24 sm:pt-28 lg:pb-28 lg:pt-32 -mt-16"
    >
      {/* Static radial crown fallback */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            'radial-gradient(ellipse 70% 50% at 50% 0%, var(--dn-brand-primary-subtle) 0%, transparent 72%)',
        }}
      />

      {/* Localized continuous living background (Hero-only stacking context) */}
      <Suspense fallback={null}>
        <HeroDarkVeil paused={!heroReady || motionPaused} />
      </Suspense>

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <div
            data-hero-el="eyebrow"
            className="inline-flex items-center gap-2 rounded-[var(--dn-radius-pill)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)]/88 px-3 py-1 text-[11px] font-medium tracking-[0.03em] text-[var(--dn-text-secondary)] backdrop-blur-sm"
          >
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-[var(--dn-brand-primary)]"
            />
            <span className="font-mono">DevNote Workspace · Midnight Studio</span>
          </div>

          <h1 className="mt-6 text-[2.35rem] font-semibold leading-[1.06] tracking-[-0.035em] text-[var(--dn-text-primary)] sm:text-6xl lg:text-[4.1rem]">
            {HEADLINE_WORDS.map((word) => (
              <span key={word} data-hero-el="word" className="mr-[0.26em] inline-block">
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
              className="inline-flex h-11 items-center justify-center rounded-[var(--dn-radius-lg)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)]/85 px-6 text-sm font-medium text-[var(--dn-text-primary)] backdrop-blur-sm transition-colors duration-[var(--dn-duration-fast)] hover:border-[var(--dn-border-strong)] hover:bg-[var(--dn-bg-elevated)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--dn-bg-canvas)]"
            >
              Login
            </Link>

            <a
              href="#architecture"
              className="inline-flex h-11 items-center justify-center gap-1.5 rounded-[var(--dn-radius-lg)] px-3 text-xs font-medium text-[var(--dn-text-muted)] transition-colors hover:text-[var(--dn-text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
            >
              <span>Explore product stage</span>
              <ArrowDown size={13} aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Center Stage Layered Showcase */}
        <div
          id="workspace-preview"
          className="relative mx-auto mt-12 max-w-5xl sm:mt-16"
          style={{ perspective: '1400px' }}
        >
          <div
            data-center-stage="layer"
            aria-hidden="true"
            className="pointer-events-none absolute -top-4 right-6 z-20 hidden items-center gap-1.5 rounded-[var(--dn-radius-md)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)]/95 px-2.5 py-1 font-mono text-[10px] font-medium text-[var(--dn-text-secondary)] shadow-[var(--dn-shadow-sm)] backdrop-blur-sm lg:inline-flex"
          >
            <GitBranch size={11} className="text-[var(--dn-brand-primary-text)]" />
            <span>GitHub Repo Linked · main</span>
          </div>

          <div
            data-center-stage="layer"
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-3.5 left-6 z-20 hidden items-center gap-1.5 rounded-[var(--dn-radius-md)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)]/95 px-2.5 py-1 font-mono text-[10px] font-medium text-[var(--dn-text-secondary)] shadow-[var(--dn-shadow-sm)] backdrop-blur-sm lg:inline-flex"
          >
            <Lock size={11} className="text-[var(--dn-brand-primary-text)]" />
            <span>AES-256-GCM Secret Masking</span>
          </div>

          <div
            ref={stageFrameRef}
            style={{ ...stageShadowStyle, transformStyle: 'preserve-3d' }}
            className="rounded-[var(--dn-radius-xl)]"
          >
            <WorkspacePreview />
          </div>
        </div>
      </div>

      {/* Localized accessible pause-motion control anchored strictly inside HeroSection */}
      {!prefersReducedMotion && (
        <button
          type="button"
          onClick={() => setMotionPaused((prev) => !prev)}
          aria-pressed={motionPaused}
          aria-label={motionPaused ? 'Resume hero background animation' : 'Pause hero background animation'}
          className="absolute bottom-4 right-4 z-20 inline-flex items-center gap-1.5 rounded-[var(--dn-radius-md)] bg-[var(--dn-bg-surface)]/75 px-2.5 py-1.5 font-mono text-[10px] font-medium text-[var(--dn-text-secondary)] backdrop-blur-sm transition-colors hover:bg-[var(--dn-bg-surface)] hover:text-[var(--dn-text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
        >
          {motionPaused ? (
            <>
              <Play size={10} className="text-[var(--dn-brand-primary-text)]" aria-hidden="true" />
              <span>Resume backdrop</span>
            </>
          ) : (
            <>
              <Pause size={10} className="text-[var(--dn-brand-primary-text)]" aria-hidden="true" />
              <span>Pause backdrop</span>
            </>
          )}
        </button>
      )}
    </section>
  );
}
