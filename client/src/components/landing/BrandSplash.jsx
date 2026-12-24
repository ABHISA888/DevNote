import { useCallback, useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { DevNoteLogo } from '../brand';
import { usePrefersReducedMotion } from '../../hooks/useScrollReveal';

gsap.registerPlugin(useGSAP);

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
 * First-visit session GSAP brand introduction (~1.4s vector draw + transition).
 * Renders only on the public landing route, never blocks OAuth callbacks or
 * authenticated routes, and skips cleanly for repeat visits or reduced motion.
 */
export default function BrandSplash({ onRevealHero, onComplete }) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const splashRef = useRef(null);
  const timelineRef = useRef(null);
  const finishedRef = useRef(false);
  const [visible, setVisible] = useState(() => !shouldSkipSplashInitially());

  const finishSplash = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    timelineRef.current?.kill();
    setVisible(false);
    onRevealHero?.();
    onComplete?.();
  }, [onRevealHero, onComplete]);

  useEffect(() => {
    if (!visible) {
      onRevealHero?.();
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
    }

    return undefined;
  }, [visible, prefersReducedMotion, finishSplash, onRevealHero, onComplete]);

  useEffect(() => {
    if (!visible) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        finishSplash();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [visible, finishSplash]);

  useGSAP(
    () => {
      const root = splashRef.current;
      if (!root || !visible || prefersReducedMotion) return undefined;

      const cover = root.querySelector('[data-logo-part="cover"]');
      const spine = root.querySelector('[data-logo-part="spine"]');
      const lines = Array.from(root.querySelectorAll('[data-logo-part="line"]'));
      const pen = root.querySelector('[data-logo-part="pen"]');
      const wordmark = root.querySelector('[data-logo-part="wordmark"]');
      const rule = root.querySelector('[data-logo-part="rule"]');

      const prepStroke = (el, fallbackLen = 160) => {
        if (!el) return;
        const len =
          typeof el.getTotalLength === 'function' ? Math.ceil(el.getTotalLength()) : fallbackLen;
        gsap.set(el, {
          strokeDasharray: len,
          strokeDashoffset: len,
          opacity: 0.25,
        });
      };

      prepStroke(cover, 170);
      prepStroke(spine, 48);
      lines.forEach((line) => prepStroke(line, 24));
      if (pen) gsap.set(pen, { opacity: 0, x: 7, y: -7 });
      if (wordmark) gsap.set(wordmark, { opacity: 0, x: -6 });
      if (rule) gsap.set(rule, { scaleX: 0, opacity: 0, transformOrigin: 'center center' });

      const tl = gsap.timeline({
        onComplete: finishSplash,
      });
      timelineRef.current = tl;

      if (cover) {
        tl.to(cover, {
          strokeDashoffset: 0,
          opacity: 1,
          duration: 0.44,
          ease: 'power2.out',
        });
      }

      if (spine) {
        tl.to(
          spine,
          {
            strokeDashoffset: 0,
            opacity: 1,
            duration: 0.26,
            ease: 'power2.out',
          },
          '-=0.22'
        );
      }

      if (lines.length > 0) {
        tl.to(
          lines,
          {
            strokeDashoffset: 0,
            opacity: 1,
            duration: 0.22,
            stagger: 0.06,
            ease: 'power2.out',
          },
          '-=0.14'
        );
      }

      if (pen) {
        tl.to(
          pen,
          {
            opacity: 1,
            x: 0,
            y: 0,
            duration: 0.28,
            ease: 'back.out(1.4)',
          },
          '-=0.12'
        );
      }

      if (wordmark) {
        tl.to(
          wordmark,
          {
            opacity: 1,
            x: 0,
            duration: 0.28,
            ease: 'power2.out',
          },
          '-=0.14'
        );
      }

      if (rule) {
        tl.to(
          rule,
          {
            scaleX: 1,
            opacity: 1,
            duration: 0.24,
            ease: 'power2.out',
          },
          '-=0.18'
        );
      }

      tl.add(() => {
        onRevealHero?.();
      }, '+=0.14').to(root, {
        opacity: 0,
        y: -8,
        duration: 0.26,
        ease: 'power2.inOut',
      });

      return () => {
        tl.kill();
      };
    },
    { scope: splashRef, dependencies: [visible, prefersReducedMotion] }
  );

  if (!visible) return null;

  return (
    <div
      ref={splashRef}
      data-testid="brand-splash"
      aria-label="DevNote brand introduction"
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#08090D] px-6"
    >
      <div className="flex flex-col items-center">
        <DevNoteLogo
          size="xl"
          markSize={84}
          tone="dark"
          layout="stacked"
          animated
          gsapDriven
          reducedMotion={prefersReducedMotion}
        />
        <span
          data-logo-part="rule"
          className="mt-6 h-px w-14 bg-[#8B5CF6]/70"
          aria-hidden="true"
        />
      </div>

      <button
        type="button"
        onClick={finishSplash}
        className="mt-10 rounded-[var(--dn-radius-md)] border border-[#292B36] bg-[#13141C] px-3 py-1.5 font-mono text-[11px] font-medium tracking-wide text-[#A0A3B3] transition-colors hover:border-[#8B5CF6]/60 hover:text-[#F5F6FA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B5CF6]"
      >
        Skip intro
      </button>
    </div>
  );
}
