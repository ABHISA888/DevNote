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
 * LightPorcelainBackdrop — Independent luminous light-mode atmosphere using
 * soft lavender radial layers and gentle GSAP-driven drift instead of inverted WebGL ink.
 */
function LightPorcelainBackdrop({ paused, reducedMotion }) {
  const stageRef = useRef(null);

  useGSAP(
    () => {
      const root = stageRef.current;
      if (!root || paused || reducedMotion) return undefined;

      const primaryOrb = root.querySelector('[data-light-orb="primary"]');
      const secondaryOrb = root.querySelector('[data-light-orb="secondary"]');
      const ctx = gsap.context(() => {
        if (primaryOrb) {
          gsap.to(primaryOrb, {
            x: 24,
            y: 16,
            scale: 1.05,
            duration: 9,
            repeat: -1,
            yoyo: true,
            ease: 'sine.inOut',
          });
        }
        if (secondaryOrb) {
          gsap.to(secondaryOrb, {
            x: -22,
            y: -14,
            scale: 1.04,
            duration: 11,
            repeat: -1,
            yoyo: true,
            ease: 'sine.inOut',
          });
        }
      }, root);

      return () => ctx.revert();
    },
    { scope: stageRef, dependencies: [paused, reducedMotion] }
  );

  return (
    <div ref={stageRef} aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Porcelain base gradient */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 80% 55% at 50% 0%, rgba(103, 65, 217, 0.08) 0%, rgba(185, 164, 255, 0.09) 35%, transparent 72%)',
        }}
      />
      {/* Sculpted lavender ribbon highlights */}
      <div
        data-light-orb="primary"
        className="absolute -top-24 left-1/2 h-[380px] w-[760px] -translate-x-1/2 rounded-full blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(139, 92, 246, 0.14) 0%, rgba(185, 164, 255, 0.12) 45%, transparent 75%)',
        }}
      />
      <div
        data-light-orb="secondary"
        className="absolute top-28 left-[14%] h-[260px] w-[420px] rounded-full blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(103, 65, 217, 0.07) 0%, rgba(232, 233, 240, 0.25) 60%, transparent 80%)',
        }}
      />
      {/* Subtle porcelain grid texture */}
      <div
        className="absolute inset-0 opacity-45"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(103, 65, 217, 0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(103, 65, 217, 0.045) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
          maskImage: 'radial-gradient(ellipse 75% 65% at 50% 25%, #000 10%, transparent 85%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 75% 65% at 50% 25%, #000 10%, transparent 85%)',
        }}
      />
    </div>
  );
}

/**
 * HeroDarkVeil — Renders independent Dark Mode WebGL2 DarkVeil and
 * Light Mode Porcelain/Lavender atmosphere with clean static fallbacks.
 */
export default function HeroDarkVeil({ paused = false }) {
  const { resolvedTheme } = useTheme();
  const prefersReducedMotion = usePrefersReducedMotion();
  const [canUseWebGL, setCanUseWebGL] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion || resolvedTheme === 'light') {
      setCanUseWebGL(false);
      return undefined;
    }
    setCanUseWebGL(detectWebGL2Support());

    const handleResize = () => {
      if (window.innerWidth < 768) {
        setCanUseWebGL(false);
      }
    };
    window.addEventListener('resize', handleResize, { passive: true });
    return () => window.removeEventListener('resize', handleResize);
  }, [prefersReducedMotion, resolvedTheme]);

  if (resolvedTheme === 'light') {
    return <LightPorcelainBackdrop paused={paused} reducedMotion={prefersReducedMotion} />;
  }

  if (!canUseWebGL || prefersReducedMotion) {
    return null;
  }

  return (
    <DarkVeil
      color="#7c3aed"
      lightMode={false}
      speed={0.28}
      scale={1.15}
      flow={0.85}
      brightness={0.56}
      sheen={0.18}
      glow={0.34}
      grain={0.02}
      quality={0.45}
      fade={0.42}
      opacity={0.72}
      mouseInteraction
      mouseStrength={0.55}
      paused={paused}
      className="pointer-events-none"
    />
  );
}
