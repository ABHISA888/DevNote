import { useEffect, useState, useCallback } from 'react';
import { DevNoteLogo } from '../brand';
import { usePrefersReducedMotion } from '../../hooks/useScrollReveal';

export const SPLASH_STORAGE_KEY = 'devnote.splashSeen';

function shouldSkipSplashInitially() {
  if (typeof window === 'undefined') return true;
  if (
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    return true;
  }
  try {
    return sessionStorage.getItem(SPLASH_STORAGE_KEY) === '1';
  } catch {
    return true;
  }
}

/**
 * First-visit session brand introduction (~1.2s logo choreography + seamless fade).
 * Never mounts on auth/protected routes and immediately skips when reduced-motion
 * is requested or when the user has already seen the intro in this browser session.
 */
export default function BrandSplash({ onComplete }) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [phase, setPhase] = useState(() =>
    shouldSkipSplashInitially() ? 'done' : 'playing'
  );

  const finishSplash = useCallback(() => {
    setPhase('done');
    onComplete?.();
  }, [onComplete]);

  useEffect(() => {
    if (phase === 'done') {
      onComplete?.();
      return undefined;
    }

    try {
      sessionStorage.setItem(SPLASH_STORAGE_KEY, '1');
    } catch {
      // Ignore restricted sessionStorage environments
    }

    if (prefersReducedMotion) {
      finishSplash();
      return undefined;
    }

    const fadeTimer = setTimeout(() => {
      setPhase('exiting');
    }, 1150);

    const unmountTimer = setTimeout(() => {
      finishSplash();
    }, 1420);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(unmountTimer);
    };
  }, [phase, prefersReducedMotion, finishSplash, onComplete]);

  useEffect(() => {
    if (phase === 'done') return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        finishSplash();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [phase, finishSplash]);

  if (phase === 'done') return null;

  return (
    <div
      data-testid="brand-splash"
      data-phase={phase}
      aria-label="DevNote brand introduction"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#101413] px-6 transition-opacity duration-[260ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
        phase === 'exiting' ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <div className="flex flex-col items-center">
        <DevNoteLogo
          size="xl"
          markSize={88}
          tone="dark"
          layout="stacked"
          animated
          reducedMotion={prefersReducedMotion}
        />
        <span
          className="mt-6 h-px w-12 bg-[#C5A477]/50"
          aria-hidden="true"
        />
      </div>

      <button
        type="button"
        onClick={finishSplash}
        className="mt-10 rounded-[var(--dn-radius-md)] border border-[#28302b] bg-[#171c19] px-3 py-1.5 text-[11px] font-medium tracking-wide text-[#9A988F] transition-colors hover:border-[#333c37] hover:text-[#F8F7F4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D9787]"
      >
        Skip intro
      </button>
    </div>
  );
}
