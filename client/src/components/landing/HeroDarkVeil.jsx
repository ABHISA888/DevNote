import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { useTheme } from '../../context/ThemeContext';
import { usePrefersReducedMotion } from '../../hooks/useScrollReveal';

gsap.registerPlugin(useGSAP);

const DarkVeil = lazy(() => import('../reactbits/DarkVeil'));
const ParticleRays = lazy(() => import('../reactbits/ParticleRays'));

function getDeviceTier() {
  if (typeof window === 'undefined') return 'desktop';
  if (window.innerWidth < 768) return 'mobile';
  if (window.innerWidth < 1024) return 'tablet';
  return 'desktop';
}

function detectWebGL2Support() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  if (typeof navigator !== 'undefined') {
    if (typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency <= 1) {
      return false;
    }
    if (typeof navigator.deviceMemory === 'number' && navigator.deviceMemory <= 1) {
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
 * Serves both desktop light mode and CSS fallback when WebGL2 is unavailable.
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
 * DarkDriftFallback — Lightweight ambient violet & subtle cyan CSS backdrop
 * used immediately on first paint and as fallback if WebGL2 fails or context drops.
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
            'radial-gradient(circle, rgba(124, 58, 237, 0.16) 0%, rgba(103, 232, 249, 0.08) 55%, transparent 80%)',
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
 * HeroDarkVeil — Adaptive Hero-scoped atmospheric background orchestrator.
 * - Mobile (< 768px): ParticleRays (~3,800 particles) in dark/light themes, lower GPU cap.
 * - Tablet (768px–1023px): ParticleRays (~5,800 particles) balanced across dark/light themes.
 * - Desktop (>= 1024px): Preserves DarkVeil in dark mode & LightPorcelainBackdrop in light mode.
 * - Strictly 1 WebGL2 canvas max; falls back smoothly to CSS gradients on reduced motion or failure.
 */
export default function HeroDarkVeil({ paused = false }) {
  const { resolvedTheme } = useTheme();
  const prefersReducedMotion = usePrefersReducedMotion();
  const [tier, setTier] = useState(getDeviceTier);
  const [canUseWebGL, setCanUseWebGL] = useState(false);
  const [contextLost, setContextLost] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      const next = getDeviceTier();
      setTier((prev) => (prev === next ? prev : next));
    };
    window.addEventListener('resize', handleResize, { passive: true });
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (prefersReducedMotion) {
      setCanUseWebGL(false);
      return undefined;
    }
    setCanUseWebGL(detectWebGL2Support());
    return undefined;
  }, [prefersReducedMotion]);

  const handleContextLost = useCallback(() => {
    setContextLost(true);
  }, []);

  const isLight = resolvedTheme === 'light';
  const webglReady = canUseWebGL && !prefersReducedMotion && !contextLost;
  const useParticleRays = webglReady && tier !== 'desktop';
  const useDesktopDarkVeil = webglReady && tier === 'desktop' && !isLight;
  const cssFallbackPaused = paused || useParticleRays || useDesktopDarkVeil;

  const isMobile = tier === 'mobile';

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {isLight ? (
        <LightPorcelainBackdrop paused={cssFallbackPaused} reducedMotion={prefersReducedMotion} />
      ) : (
        <DarkDriftFallback paused={cssFallbackPaused} reducedMotion={prefersReducedMotion} />
      )}

      <Suspense fallback={null}>
        {useParticleRays && (
          <div className={`pointer-events-none absolute inset-0 ${isLight ? 'opacity-75' : 'opacity-95'}`}>
            <ParticleRays
              color={isLight ? '#7C3AED' : '#8B5CF6'}
              particleColor={isLight ? '#60A5FA' : '#67E8F9'}
              lightMode={isLight}
              intensity={isLight ? (isMobile ? 0.32 : 0.36) : isMobile ? 0.85 : 0.96}
              spread={isMobile ? 0.95 : 1.05}
              length={1.08}
              originX={0.5}
              angle={0}
              rayCount={isMobile ? 9 : 11}
              particleCount={isMobile ? 3800 : 5800}
              particleSize={isMobile ? 0.9 : 1.0}
              speed={isMobile ? 0.85 : 0.95}
              sparkle={isMobile ? 0.9 : 1.05}
              hoverRadius={0.18}
              rippleStrength={1.0}
              rippleSpeed={1.05}
              intro
              introDuration={1.4}
              maxPixels={isMobile ? 1050000 : 1650000}
              paused={paused}
              onContextLost={handleContextLost}
            />
          </div>
        )}

        {useDesktopDarkVeil && (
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
            onContextLost={handleContextLost}
            className="pointer-events-none"
          />
        )}
      </Suspense>
    </div>
  );
}
