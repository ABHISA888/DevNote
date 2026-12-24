import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { CheckSquare, FileText, FolderGit2, GitBranch, Lock } from 'lucide-react';
import { DevNoteLogo } from '../brand';
import SpotlightCard from '../reactbits/SpotlightCard';
import BlurText from '../reactbits/BlurText';
import { DN_EASE, DN_SPRING_SNAPPY } from '../motion';
import { useTheme } from '../../context/ThemeContext';
import { usePrefersReducedMotion } from '../../hooks/useScrollReveal';

gsap.registerPlugin(useGSAP);

const STAGE_SLIDES = [
  {
    id: 'projects',
    label: 'Projects',
    icon: FolderGit2,
    tag: 'Owner / Editor / Viewer',
    title: 'core-api-service (Sample)',
    detail: 'Track active milestones, deadlines, tech stack tags, and role-scoped collaborators.',
    chips: ['Node.js', 'Express', 'MongoDB'],
  },
  {
    id: 'github',
    label: 'GitHub',
    icon: GitBranch,
    tag: 'Repository Sync',
    title: 'ABHISA888/DevNote (Sample)',
    detail: 'README.md, branch status, commit history, and contributor profiles linked to your workspace.',
    chips: ['main branch', 'README synced', 'MIT'],
  },
  {
    id: 'tasks',
    label: 'Tasks',
    icon: CheckSquare,
    tag: 'Multi-Assignee',
    title: 'Harden RBAC project checks',
    detail: 'Assign multiple GitHub collaborators across Todo, In Progress, Review, and Completed states.',
    chips: ['In Progress', 'High priority', '2 assignees'],
  },
  {
    id: 'notes',
    label: 'Notes',
    icon: FileText,
    tag: 'Markdown ADR',
    title: 'architecture-decisions.md',
    detail: 'Document onboarding guides, API contracts, and runbooks alongside encrypted env config.',
    chips: ['Markdown', 'Pinned', 'AES-256-GCM Vault'],
  },
];

/**
 * Desktop-only Center Stage brand presentation for authentication pages.
 * Uses strictly artificial sample data, restrained GSAP entrance, Motion tab
 * transitions, and lightweight CSS theme-aware lighting (zero WebGL bloat).
 */
export default function AuthBrandShowcase() {
  const { resolvedTheme } = useTheme();
  const prefersReducedMotion = usePrefersReducedMotion();
  const panelRef = useRef(null);
  const stageRef = useRef(null);
  const hasPlayedRef = useRef(false);

  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  // One-time GSAP Center Stage settle on initial desktop mount
  useGSAP(
    () => {
      const stage = stageRef.current;
      const root = panelRef.current;
      if (!stage || !root || prefersReducedMotion || hasPlayedRef.current) return undefined;
      hasPlayedRef.current = true;

      const tl = gsap.timeline();
      tl.fromTo(
        stage,
        {
          y: 18,
          rotationX: 5,
          scale: 0.98,
          opacity: 0,
          transformPerspective: 1200,
          transformOrigin: 'center center',
        },
        {
          y: 0,
          rotationX: 0,
          scale: 1,
          opacity: 1,
          duration: 0.62,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        }
      );

      return () => tl.kill();
    },
    { scope: panelRef, dependencies: [prefersReducedMotion] }
  );

  // Gentle auto-rotation paused on hover/focus, reduced motion, or hidden tab
  useEffect(() => {
    if (prefersReducedMotion || isPaused) return undefined;
    const interval = setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      setActiveIndex((prev) => (prev + 1) % STAGE_SLIDES.length);
    }, 4500);
    return () => clearInterval(interval);
  }, [prefersReducedMotion, isPaused]);

  const currentSlide = STAGE_SLIDES[activeIndex] || STAGE_SLIDES[0];
  const SlideIcon = currentSlide.icon;

  return (
    <MotionConfig reducedMotion="user">
      <div
        ref={panelRef}
        className="relative flex h-full w-full flex-col justify-between overflow-hidden px-10 py-10 xl:px-12 xl:py-12"
      >
        {/* Theme-aware lightweight atmospheric glow (zero WebGL) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              resolvedTheme === 'dark'
                ? 'radial-gradient(ellipse 75% 55% at 25% 15%, rgba(139, 92, 246, 0.16) 0%, rgba(19, 20, 28, 0) 70%)'
                : 'radial-gradient(ellipse 80% 60% at 25% 15%, rgba(103, 65, 217, 0.10) 0%, rgba(185, 164, 255, 0.14) 38%, transparent 72%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-35"
          style={{
            backgroundImage:
              resolvedTheme === 'dark'
                ? 'linear-gradient(to right, rgba(139, 92, 246, 0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(139, 92, 246, 0.06) 1px, transparent 1px)'
                : 'linear-gradient(to right, rgba(103, 65, 217, 0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(103, 65, 217, 0.05) 1px, transparent 1px)',
            backgroundSize: '44px 44px',
            maskImage: 'radial-gradient(ellipse 80% 70% at 40% 35%, #000 15%, transparent 85%)',
            WebkitMaskImage:
              'radial-gradient(ellipse 80% 70% at 40% 35%, #000 15%, transparent 85%)',
          }}
        />

        {/* Brand Anchor */}
        <div className="relative z-10 flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center rounded-[var(--dn-radius-md)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
            aria-label="DevNote home"
          >
            <DevNoteLogo size="md" animated={false} />
          </Link>

          <span className="rounded-[var(--dn-radius-sm)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)]/80 px-2 py-0.5 font-mono text-[10px] text-[var(--dn-text-muted)]">
            Midnight Studio
          </span>
        </div>

        {/* Center Editorial & Interactive Workspace Stage */}
        <div className="relative z-10 my-auto space-y-7 py-8">
          <div className="max-w-md space-y-3">
            <BlurText
              as="h2"
              text="Never lose your project context."
              animateBy="words"
              direction="bottom"
              delay={40}
              stepDuration={0.22}
              blur={4}
              distance={8}
              className="text-3xl font-semibold leading-[1.12] tracking-[-0.025em] text-[var(--dn-text-primary)]"
            />
            <p className="text-sm leading-relaxed text-[var(--dn-text-secondary)]">
              One workspace for repositories, multi-assignee tasks, Markdown notes, and encrypted environment configuration.
            </p>
          </div>

          {/* Center Stage Card */}
          <div
            ref={stageRef}
            onPointerEnter={() => setIsPaused(true)}
            onPointerLeave={() => setIsPaused(false)}
            onFocus={() => setIsPaused(true)}
            onBlur={() => setIsPaused(false)}
            style={{ perspective: '1200px' }}
          >
            <SpotlightCard
              className="border border-[var(--dn-border-default)] p-5 shadow-[var(--dn-shadow-md)]"
              intensity={0.2}
              borderGlow={0.42}
              spotlightSize={220}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--dn-border-subtle)] pb-3">
                <div className="flex items-center gap-1" role="tablist" aria-label="Product demo highlights">
                  {STAGE_SLIDES.map((slide, idx) => {
                    const active = idx === activeIndex;
                    return (
                      <button
                        key={slide.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setActiveIndex(idx)}
                        className={`relative rounded-[var(--dn-radius-sm)] px-2.5 py-1 font-mono text-[10px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)] ${
                          active
                            ? 'text-[var(--dn-brand-primary-fg)]'
                            : 'text-[var(--dn-text-muted)] hover:text-[var(--dn-text-primary)]'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="auth-stage-tab"
                            transition={DN_SPRING_SNAPPY}
                            aria-hidden="true"
                            className="absolute inset-0 rounded-[var(--dn-radius-sm)] bg-[var(--dn-brand-primary-btn)]"
                          />
                        )}
                        <span className="relative z-10">{slide.label}</span>
                      </button>
                    );
                  })}
                </div>

                <span className="font-mono text-[10px] text-[var(--dn-text-muted)]">
                  Sample Demo
                </span>
              </div>

              <div className="mt-4 min-h-[126px]">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={currentSlide.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.18, ease: DN_EASE }}
                    className="space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="flex h-7 w-7 items-center justify-center rounded-[var(--dn-radius-md)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] text-[var(--dn-brand-primary-text)]">
                          <SlideIcon size={14} aria-hidden="true" />
                        </span>
                        <span className="text-sm font-semibold text-[var(--dn-text-primary)]">
                          {currentSlide.title}
                        </span>
                      </div>
                      <span className="rounded-[var(--dn-radius-sm)] bg-[var(--dn-brand-primary-subtle)] px-2 py-0.5 font-mono text-[10px] font-medium text-[var(--dn-brand-primary-text)]">
                        {currentSlide.tag}
                      </span>
                    </div>

                    <p className="text-xs leading-relaxed text-[var(--dn-text-secondary)]">
                      {currentSlide.detail}
                    </p>

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {currentSlide.chips.map((chip) => (
                        <span
                          key={chip}
                          className="rounded-[var(--dn-radius-sm)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] px-2 py-0.5 font-mono text-[10px] text-[var(--dn-text-secondary)]"
                        >
                          {chip}
                        </span>
                      ))}
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </SpotlightCard>
          </div>
        </div>

        {/* Footer Security Signal */}
        <div className="relative z-10 flex items-center justify-between border-t border-[var(--dn-border-subtle)] pt-4 font-mono text-[11px] text-[var(--dn-text-muted)]">
          <span className="inline-flex items-center gap-1.5">
            <Lock size={12} className="text-[var(--dn-brand-primary-text)]" aria-hidden="true" />
            Signed JWT + AES-256-GCM Vault
          </span>
          <span>DevNote Workspace</span>
        </div>
      </div>
    </MotionConfig>
  );
}
