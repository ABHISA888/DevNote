import { useEffect, useState } from 'react';
import DarkVeil from '../reactbits/DarkVeil';
import { useTheme } from '../../context/ThemeContext';
import { usePrefersReducedMotion } from '../../hooks/useScrollReveal';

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
 * HeroDarkVeil — Renders React Bits DarkVeil sculpted violet lighting on capable
 * desktop browsers while cleanly falling back to static CSS on reduced motion,
 * mobile, low-power devices, or WebGL2 initialization failures.
 */
export default function HeroDarkVeil({ paused = false }) {
  const { resolvedTheme } = useTheme();
  const prefersReducedMotion = usePrefersReducedMotion();
  const [canUseWebGL, setCanUseWebGL] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion) {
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
  }, [prefersReducedMotion]);

  if (!canUseWebGL || prefersReducedMotion) {
    return null;
  }

  return (
    <DarkVeil
      color={resolvedTheme === 'dark' ? '#7c3aed' : '#6741d9'}
      lightMode={resolvedTheme === 'light'}
      speed={0.28}
      scale={1.15}
      flow={0.85}
      brightness={resolvedTheme === 'dark' ? 0.56 : 0.34}
      sheen={0.18}
      glow={0.34}
      grain={0.02}
      quality={0.45}
      fade={0.42}
      opacity={resolvedTheme === 'dark' ? 0.72 : 0.28}
      mouseInteraction
      mouseStrength={0.55}
      paused={paused}
      className="pointer-events-none"
    />
  );
}
