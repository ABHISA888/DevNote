import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import DarkVeil from '../reactbits/DarkVeil';
import { useTheme } from '../../context/ThemeContext';
import { usePrefersReducedMotion } from '../../hooks/useScrollReveal';

gsap.registerPlugin(useGSAP);

function detectWebGL2Support() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  if (window.innerWidth < 768) return false;
  if (typeof navigator !== 'undefined') {
    if (typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency <= 2) {
      return false;
    }
    if (typeof navigator.deviceMemory === 'number' && navigator.deviceMemory <= 2) {
      return false;
    }
  }
  try {
    const probe = document.createElement('canvas');
    return Boolean(probe.getContext('webgl2'));
  } catch {
    return false;
  }
}

/**
 * LightPorcelainBackdrop — Localized light-mode atmosphere inside HeroSection.
 * Uses smooth continuous lavender/neutral radial drift with GSAP + IntersectionObserver.
 */
function LightPorcelainBackdrop({ paused, reducedMotion }) {
  const stageRef = useRef(null);

  useGSAP(
    () => {
      const root = stageRef.current;
      if (!root || paused || reducedMotion) return undefined;

      const primaryOrb = root.querySelector('[data-light-orb="primary"]');
      const secondaryOrb = root.querySelector('[data-light-orb="secondary"]');
      const ribbon = root.querySelector('[data-light-orb="ribbon"]');
      const sheen = root.querySelector('[data-light-orb="sheen"]');

      const tl = gsap.timeline({ repeat: -1, yoyo: true });
      if (primaryOrb) {
        tl.to(primaryOrb, { x: 68, y: 30, scale: 1.08, duration: 7.5, ease: 'sine.inOut' }, 0);
      }
      if (secondaryOrb) {
        tl.to(secondaryOrb, { x: -58, y: -32, scale: 1.06, duration: 9, ease: 'sine.inOut' }, 0);
      }
      if (ribbon) {
        tl.to(ribbon, { xPercent: 8, y: 22, rotation: 3, duration: 10.5, ease: 'sine.inOut' }, 0);
      }
      if (sheen) {
        tl.to(sheen, { xPercent: 18, opacity: 0.72, duration: 8, ease: 'sine.inOut' }, 0);
      }

      let inViewport = true;
      const syncRunState = () => {
        if (document.hidden || !inViewport) tl.pause();
        else tl.resume();
      };

      const observer =
        typeof IntersectionObserver !== 'undefined'
          ? new IntersectionObserver((entries) => {
              inViewport = entries.some((entry) => entry.isIntersecting);
              syncRunState();
            })
          : null;
      observer?.observe(root);
      document.addEventListener('visibilitychange', syncRunState);
      syncRunState();

      return () => {
        observer?.disconnect();
        document.removeEventListener('visibilitychange', syncRunState);
        tl.kill();
      };
    },
    { scope: stageRef, dependencies: [paused, reducedMotion] }
  );

  return (
    <div ref={stageRef} aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 85% 65% at 50% 0%, rgba(103, 65, 217, 0.09) 0%, rgba(185, 164, 255, 0.11) 42%, transparent 78%)',
        }}
      />
      <div
        data-light-orb="ribbon"
        className="absolute -top-24 -left-[10%] h-[360px] w-[120%] rounded-full blur-3xl"
        style={{
          background:
            'linear-gradient(110deg, rgba(185, 164, 255, 0.24) 0%, rgba(103, 65, 217, 0.14) 50%, rgba(216, 206, 255, 0.18) 100%)',
        }}
      />
      <div
        data-light-orb="primary"
        className="absolute top-[8%] left-[44%] h-[360px] w-[680px] -translate-x-1/2 rounded-full blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(139, 92, 246, 0.16) 0%, rgba(185, 164, 255, 0.14) 45%, transparent 74%)',
        }}
      />
      <div
        data-light-orb="secondary"
        className="absolute bottom-[4%] right-[8%] h-[300px] w-[480px] rounded-full blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(103, 65, 217, 0.12) 0%, rgba(185, 164, 255, 0.1) 55%, transparent 80%)',
        }}
      />
      <div
        data-light-orb="sheen"
        className="absolute inset-y-0 -left-1/4 w-3/4 opacity-45"
        style={{
          background:
            'radial-gradient(ellipse 60% 50% at 35% 45%, rgba(255, 255, 255, 0.7) 0%, rgba(185, 164, 255, 0.08) 55%, transparent 80%)',
        }}
      />
      <div
        className="absolute inset-0 opacity-45"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(103, 65, 217, 0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(103, 65, 217, 0.045) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
          maskImage: 'radial-gradient(ellipse 80% 75% at 50% 35%, #000 15%, transparent 88%)',
          WebkitMaskImage: 'radial-gradient(ellipse 80% 75% at 50% 35%, #000 15%, transparent 88%)',
        }}
      />
    </div>
  );
}

/**
 * DarkDriftFallback — Lightweight ambient violet motion inside HeroSection
 * when WebGL2 is unavailable (mobile / low-spec devices) or context is lost.
 */
function DarkDriftFallback({ paused, reducedMotion }) {
  const stageRef = useRef(null);

  useGSAP(
    () => {
      const root = stageRef.current;
      if (!root || paused || reducedMotion) return undefined;

      const orbA = root.querySelector('[data-dark-orb="a"]');
      const orbB = root.querySelector('[data-dark-orb="b"]');
      const tl = gsap.timeline({ repeat: -1, yoyo: true });

      if (orbA) {
        tl.to(orbA, { x: 56, y: 26, scale: 1.07, duration: 8, ease: 'sine.inOut' }, 0);
      }
      if (orbB) {
        tl.to(orbB, { x: -50, y: -28, scale: 1.06, duration: 10, ease: 'sine.inOut' }, 0);
      }

      let inViewport = true;
      const syncRunState = () => {
        if (document.hidden || !inViewport) tl.pause();
        else tl.resume();
      };

      const observer =
        typeof IntersectionObserver !== 'undefined'
          ? new IntersectionObserver((entries) => {
              inViewport = entries.some((entry) => entry.isIntersecting);
              syncRunState();
            })
          : null;
      observer?.observe(root);
      document.addEventListener('visibilitychange', syncRunState);
      syncRunState();

      return () => {
        observer?.disconnect();
        document.removeEventListener('visibilitychange', syncRunState);
        tl.kill();
      };
    },
    { scope: stageRef, dependencies: [paused, reducedMotion] }
  );

  return (
    <div ref={stageRef} aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div
        data-dark-orb="a"
        className="absolute -top-24 left-1/2 h-[380px] w-[720px] -translate-x-1/2 rounded-full blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(139, 92, 246, 0.24) 0%, rgba(103, 65, 217, 0.1) 45%, transparent 74%)',
        }}
      />
      <div
        data-dark-orb="b"
        className="absolute bottom-[-8%] left-[18%] h-[320px] w-[500px] rounded-full blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(124, 58, 237, 0.16) 0%, rgba(185, 164, 255, 0.06) 55%, transparent 80%)',
        }}
      />
      <div
        className="absolute inset-0 opacity-35"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(139, 92, 246, 0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(139, 92, 246, 0.06) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
          maskImage: 'radial-gradient(ellipse 80% 70% at 50% 30%, #000 10%, transparent 85%)',
          WebkitMaskImage: 'radial-gradient(ellipse 80% 70% at 50% 30%, #000 10%, transparent 85%)',
        }}
      />
    </div>
  );
}

/**
 * HeroDarkVeil — Scoped strictly inside HeroSection (`absolute inset-0`).
 * Does NOT cover lower landing sections; preserves independent section surfaces.
 */
export default function HeroDarkVeil({ paused = false }) {
  const { resolvedTheme } = useTheme();
  const prefersReducedMotion = usePrefersReducedMotion();
  const [canUseWebGL, setCanUseWebGL] = useState(false);
  const [contextLost, setContextLost] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion || resolvedTheme === 'light') {
      setCanUseWebGL(false);
      return undefined;
    }

    const evaluateSupport = () => {
      setCanUseWebGL(detectWebGL2Support());
    };
    evaluateSupport();

    window.addEventListener('resize', evaluateSupport, { passive: true });
    return () => window.removeEventListener('resize', evaluateSupport);
  }, [prefersReducedMotion, resolvedTheme]);

  if (resolvedTheme === 'light') {
    return <LightPorcelainBackdrop paused={paused} reducedMotion={prefersReducedMotion} />;
  }

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <DarkDriftFallback
        paused={paused || (canUseWebGL && !contextLost)}
        reducedMotion={prefersReducedMotion}
      />
      {canUseWebGL && !prefersReducedMotion && !contextLost && (
        <DarkVeil
          color="#7c3aed"
          lightMode={false}
          speed={0.58}
          scale={1.12}
          flow={1.15}
          warp={0.12}
          brightness={0.66}
          sheen={0.28}
          glow={0.42}
          grain={0.02}
          quality={0.48}
          fade={0.32}
          opacity={0.8}
          mouseInteraction
          mouseStrength={0.65}
          paused={paused}
          onContextLost={() => setContextLost(true)}
          className="pointer-events-none"
        />
      )}
    </div>
  );
}
