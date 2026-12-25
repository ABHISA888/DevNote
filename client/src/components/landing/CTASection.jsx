import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { ArrowRight } from 'lucide-react';
import AnimatedContent from '../reactbits/AnimatedContent';
import Magnet from '../reactbits/Magnet';
import SpotlightCard from '../reactbits/SpotlightCard';
import { useTheme } from '../../context/ThemeContext';
import { usePrefersReducedMotion } from '../../hooks/useScrollReveal';

gsap.registerPlugin(ScrollTrigger, useGSAP);

export default function CTASection() {
  const { resolvedTheme } = useTheme();
  const prefersReducedMotion = usePrefersReducedMotion();
  const stageRef = useRef(null);
  const bloomRef = useRef(null);

  useGSAP(
    () => {
      const root = stageRef.current;
      const bloomEl = bloomRef.current;
      if (!root || prefersReducedMotion) return undefined;

      const leftGlow = root.querySelector('[data-cta-glow="left"]');
      const rightGlow = root.querySelector('[data-cta-glow="right"]');
      const tl = gsap.timeline({ repeat: -1, yoyo: true });

      if (leftGlow) {
        tl.to(leftGlow, { x: 46, y: -18, scale: 1.08, duration: 7.5, ease: 'sine.inOut' }, 0);
      }
      if (rightGlow) {
        tl.to(rightGlow, { x: -42, y: 20, scale: 1.06, duration: 9, ease: 'sine.inOut' }, 0);
      }

      const bloomTween = bloomEl
        ? gsap.fromTo(
            bloomEl,
            { scale: 0.98 },
            {
              scale: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: root,
                start: 'top 88%',
                end: 'top 42%',
                scrub: 0.35,
              },
            }
          )
        : null;

      let visible = true;
      const syncRun = () => {
        if (document.hidden || !visible) tl.pause();
        else tl.resume();
      };
      const observer =
        typeof IntersectionObserver !== 'undefined'
          ? new IntersectionObserver((entries) => {
              visible = entries.some((entry) => entry.isIntersecting);
              syncRun();
            })
          : null;
      observer?.observe(root);
      document.addEventListener('visibilitychange', syncRun);
      syncRun();

      return () => {
        observer?.disconnect();
        document.removeEventListener('visibilitychange', syncRun);
        bloomTween?.scrollTrigger?.kill();
        bloomTween?.kill();
        tl.kill();
      };
    },
    { scope: stageRef, dependencies: [prefersReducedMotion] }
  );

  return (
    <section
      ref={stageRef}
      className="relative isolate overflow-hidden bg-[var(--dn-bg-canvas)] px-4 py-14 sm:px-6 sm:py-16 lg:px-8"
    >
      <div className="mx-auto max-w-7xl">
        <AnimatedContent distance={28} duration={0.65} trigger="scroll">
          <div ref={bloomRef}>
            <SpotlightCard
            className="relative overflow-hidden border border-[var(--dn-border-default)] px-6 py-14 text-center shadow-[var(--dn-shadow-md)] sm:px-12 sm:py-16"
            intensity={0.22}
            borderGlow={0.45}
            spotlightSize={320}
          >
            {/* Animated Ambient Closing Lighting */}
            <div
              data-cta-glow="left"
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 left-[12%] h-64 w-96 rounded-full blur-3xl"
              style={{
                background:
                  resolvedTheme === 'light'
                    ? 'radial-gradient(circle, rgba(103, 65, 217, 0.14) 0%, transparent 72%)'
                    : 'radial-gradient(circle, rgba(139, 92, 246, 0.2) 0%, transparent 72%)',
              }}
            />
            <div
              data-cta-glow="right"
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 right-[12%] h-64 w-96 rounded-full blur-3xl"
              style={{
                background:
                  resolvedTheme === 'light'
                    ? 'radial-gradient(circle, rgba(96, 165, 250, 0.12) 0%, transparent 72%)'
                    : 'radial-gradient(circle, rgba(103, 232, 249, 0.11) 0%, transparent 72%)',
              }}
            />

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[var(--dn-brand-primary)]/70 to-transparent"
            />
            <span
              aria-hidden="true"
              className="relative z-10 mx-auto mb-5 block h-px w-12 bg-[var(--dn-brand-primary)]"
            />
            <h2 className="relative z-10 mx-auto max-w-xl text-2xl font-semibold tracking-[-0.025em] text-[var(--dn-text-primary)] sm:text-4xl">
              Keep every repository, note, and task in context.
            </h2>
            <p className="relative z-10 mx-auto mt-4 max-w-lg text-sm leading-relaxed text-[var(--dn-text-secondary)]">
              Create your DevNote workspace in seconds and collaborate cleanly with your engineering team.
            </p>

            <div className="relative z-10 mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Magnet
                padding={40}
                magnetStrength={4}
                maxOffset={4}
                disabled={prefersReducedMotion}
                wrapperClassName="w-full sm:w-auto"
              >
                <Link
                  to="/signup"
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-[var(--dn-radius-lg)] bg-[var(--dn-brand-primary-btn)] px-6 text-sm font-medium text-[var(--dn-brand-primary-fg)] transition-colors hover:bg-[var(--dn-brand-primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--dn-bg-surface)] sm:w-auto"
                >
                  <span>Get Started</span>
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </Magnet>
              <Link
                to="/login"
                className="inline-flex h-11 w-full items-center justify-center rounded-[var(--dn-radius-lg)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-elevated)] px-6 text-sm font-medium text-[var(--dn-text-primary)] transition-colors hover:border-[var(--dn-border-strong)] hover:bg-[var(--dn-bg-subtle)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--dn-bg-surface)] sm:w-auto"
              >
                Login
              </Link>
            </div>
          </SpotlightCard>
          </div>
        </AnimatedContent>
      </div>
    </section>
  );
}
