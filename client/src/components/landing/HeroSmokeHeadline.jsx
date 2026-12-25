import { useEffect, useMemo, useRef, useState } from 'react';
import SplitText from '../reactbits/SplitText';
import { useTheme } from '../../context/ThemeContext';
import { usePrefersReducedMotion } from '../../hooks/useScrollReveal';

const LINE_LEAD = 'Never lose your';
const LINE_ACCENT = 'project context.';

const VIEWPORT_TIERS = {
  mobile: {
    particleCount: 16,
    letterDelay: 16,
    letterDuration: 0.56,
    accentStartDelay: 210,
    vaporMaxLife: 1.05,
    blurPx: 10,
  },
  tablet: {
    particleCount: 24,
    letterDelay: 20,
    letterDuration: 0.7,
    accentStartDelay: 270,
    vaporMaxLife: 1.3,
    blurPx: 12,
  },
  desktop: {
    particleCount: 36,
    letterDelay: 24,
    letterDuration: 0.82,
    accentStartDelay: 320,
    vaporMaxLife: 1.5,
    blurPx: 14,
  },
};

const DARK_SMOKE_PALETTE = [
  '139, 92, 246',   // Violet #8B5CF6
  '185, 164, 255',  // Lavender #B9A4FF
  '103, 232, 249',  // Subtle cyan highlight #67E8F9
];

const LIGHT_SMOKE_PALETTE = [
  '103, 65, 217',   // Violet #6741D9
  '167, 139, 250',  // Soft lavender mist #A78BFA
  '196, 181, 253',  // Porcelain lavender tint #C4B5FD
];

function getViewportTier() {
  if (typeof window === 'undefined') return 'desktop';
  if (window.innerWidth < 640) return 'mobile';
  if (window.innerWidth < 1024) return 'tablet';
  return 'desktop';
}

/**
 * HeroSmokeHeadline
 *
 * Accessible, zero-CLS hero headline combining GSAP SplitText blur-to-crisp
 * character condensation with a lightweight 2D drifting vapor field scoped to the
 * <h1> box. Respects `prefers-reduced-motion` and waits cleanly for `BrandSplash`.
 */
export default function HeroSmokeHeadline({ heroReady = true, paused = false }) {
  const { resolvedTheme } = useTheme();
  const prefersReducedMotion = usePrefersReducedMotion();
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const hasPlayedRef = useRef(false);

  const [tier, setTier] = useState(getViewportTier);
  const [accentReady, setAccentReady] = useState(() => heroReady && !prefersReducedMotion);
  const [particlesActive, setParticlesActive] = useState(false);

  const config = VIEWPORT_TIERS[tier] || VIEWPORT_TIERS.desktop;

  useEffect(() => {
    const handleResize = () => {
      setTier(getViewportTier());
    };
    window.addEventListener('resize', handleResize, { passive: true });
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (prefersReducedMotion || !heroReady) {
      setAccentReady(false);
      return undefined;
    }

    if (hasPlayedRef.current) {
      setAccentReady(true);
      return undefined;
    }

    setParticlesActive(true);
    const timer = window.setTimeout(() => {
      setAccentReady(true);
    }, config.accentStartDelay);

    return () => window.clearTimeout(timer);
  }, [heroReady, prefersReducedMotion, config.accentStartDelay]);

  // Lightweight 2D drifting smoke-to-letter vapor effect (zero extra WebGL context)
  useEffect(() => {
    if (prefersReducedMotion || !heroReady || paused || !particlesActive) return undefined;
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return undefined;

    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const palette = resolvedTheme === 'light' ? LIGHT_SMOKE_PALETTE : DARK_SMOKE_PALETTE;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resizeCanvas = () => {
      const rect = container.getBoundingClientRect();
      const width = Math.max(1, Math.round(rect.width));
      const height = Math.max(1, Math.round(rect.height));
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return { width, height };
    };

    let dims = resizeCanvas();
    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            dims = resizeCanvas();
          })
        : null;
    resizeObserver?.observe(container);

    const wisps = Array.from({ length: config.particleCount }, (_, idx) => {
      const progressBand = idx / Math.max(1, config.particleCount - 1);
      const startX = (0.06 + progressBand * 0.88) * dims.width;
      const startY = dims.height * (0.28 + Math.random() * 0.56);
      const color = palette[idx % palette.length];
      return {
        x: startX,
        y: startY,
        vx: (Math.random() - 0.35) * 14,
        vy: -(8 + Math.random() * 14),
        radius: (tier === 'mobile' ? 16 : 22) + Math.random() * 20,
        alphaBase: resolvedTheme === 'light' ? 0.16 + Math.random() * 0.1 : 0.22 + Math.random() * 0.14,
        delay: progressBand * 0.42,
        life: config.vaporMaxLife * (0.75 + Math.random() * 0.35),
        color,
      };
    });

    let rafId = 0;
    let startTime = 0;
    let lastTime = 0;

    const tick = (now) => {
      if (!startTime) {
        startTime = now;
        lastTime = now;
      }
      const elapsed = (now - startTime) / 1000;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      ctx.clearRect(0, 0, dims.width, dims.height);
      let alive = false;

      for (const wisp of wisps) {
        const localT = elapsed - wisp.delay;
        if (localT < 0) {
          alive = true;
          continue;
        }
        const norm = localT / wisp.life;
        if (norm >= 1) continue;
        alive = true;

        wisp.x += wisp.vx * dt;
        wisp.y += wisp.vy * dt;
        const envelope = Math.sin(norm * Math.PI);
        const alpha = wisp.alphaBase * envelope;
        const r = wisp.radius * (0.85 + norm * 0.45);

        const grad = ctx.createRadialGradient(wisp.x, wisp.y, 0, wisp.x, wisp.y, r);
        grad.addColorStop(0, `rgba(${wisp.color}, ${alpha.toFixed(3)})`);
        grad.addColorStop(0.55, `rgba(${wisp.color}, ${(alpha * 0.42).toFixed(3)})`);
        grad.addColorStop(1, `rgba(${wisp.color}, 0)`);

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(wisp.x, wisp.y, r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (alive) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, dims.width, dims.height);
        hasPlayedRef.current = true;
        setParticlesActive(false);
      }
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
    };
  }, [
    prefersReducedMotion,
    heroReady,
    paused,
    particlesActive,
    resolvedTheme,
    config.particleCount,
    config.vaporMaxLife,
    tier,
  ]);

  const leadFrom = useMemo(
    () => ({
      opacity: 0,
      y: tier === 'mobile' ? 10 : 14,
      scale: 1.07,
      filter: `blur(${config.blurPx}px)`,
    }),
    [tier, config.blurPx]
  );

  const leadTo = useMemo(
    () => ({
      opacity: 1,
      y: 0,
      scale: 1,
      filter: 'blur(0px)',
    }),
    []
  );

  const leadSmokeAccent = resolvedTheme === 'light' ? '#6741D9' : '#67E8F9';
  const accentSmokeHighlight = resolvedTheme === 'light' ? '#8B5CF6' : '#B9A4FF';

  return (
    <div ref={containerRef} className="relative mx-auto mt-6 max-w-4xl">
      {!prefersReducedMotion && particlesActive && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute -inset-x-4 -inset-y-3 z-0 h-[calc(100%+1.5rem)] w-[calc(100%+2rem)]"
        />
      )}

      <h1 className="relative z-10 text-center text-[2.15rem] font-semibold leading-[1.08] tracking-[-0.035em] text-[var(--dn-text-primary)] sm:text-5xl lg:text-[4.1rem]">
        <span className="sr-only">{`${LINE_LEAD} ${LINE_ACCENT}`}</span>

        {prefersReducedMotion ? (
          <span aria-hidden="true">
            <span>{LINE_LEAD} </span>
            <span className="whitespace-nowrap font-serif font-medium italic text-[var(--dn-brand-primary-text)]">
              {LINE_ACCENT}
            </span>
          </span>
        ) : (
          <span aria-hidden="true" className="relative inline-block px-1">
            <SplitText
              tag="span"
              text={LINE_LEAD}
              splitType="chars"
              trigger="load"
              enabled={heroReady}
              ariaHidden
              delay={config.letterDelay}
              duration={config.letterDuration}
              ease="power3.out"
              from={leadFrom}
              to={leadTo}
              accentColor={leadSmokeAccent}
              hoverEffect="none"
              className="mr-[0.26em] align-baseline"
            />
            <span className="inline-block whitespace-nowrap">
              <SplitText
                tag="span"
                text={LINE_ACCENT}
                splitType="chars"
                trigger="load"
                enabled={heroReady && accentReady}
                ariaHidden
                delay={config.letterDelay + 4}
                duration={config.letterDuration + 0.08}
                ease="power3.out"
                from={leadFrom}
                to={leadTo}
                accentColor={accentSmokeHighlight}
                hoverEffect="none"
                className="font-serif font-medium italic text-[var(--dn-brand-primary-text)]"
              />
            </span>
          </span>
        )}
      </h1>
    </div>
  );
}
