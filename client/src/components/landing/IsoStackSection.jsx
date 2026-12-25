import { useCallback, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { motion, MotionConfig } from 'motion/react';
import { CheckSquare, FileText, FolderKanban, Key } from 'lucide-react';
import { Github } from '../common/BrandIcons';
import AnimatedContent from '../reactbits/AnimatedContent';
import SplitText from '../reactbits/SplitText';
import { useTheme } from '../../context/ThemeContext';
import { DN_EASE } from '../motion';
import { usePrefersReducedMotion } from '../../hooks/useScrollReveal';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const ISO_LAYERS = [
  {
    id: 'studio',
    number: '01',
    title: 'Project Studio',
    subtitle: 'Organization & Permissions',
    description:
      'Browse active builds in grid or list mode, pin priority work, and separate Owner, Editor, and Viewer controls.',
    icon: FolderKanban,
    imageBase: 'layer-1-studio',
    alt: 'DevNote Project Studio showing Continue Working focus panel and real project cards with tech stack chips and task progress',
    caption: 'Continue Working hero panel & filtered project cards (Sample Demo)',
  },
  {
    id: 'github',
    number: '02',
    title: 'GitHub Integration',
    subtitle: 'Upstream Telemetry & README',
    description:
      'Pull repository statistics, commit history, latest release tags, license metadata, and sanitized README outlines.',
    icon: Github,
    imageBase: 'layer-2-github',
    alt: 'DevNote GitHub integration view displaying repository stats, latest commit timeline, document outline, and README markdown',
    caption: 'GitHub stats, commit timeline & sanitized README.md viewer (Sample Demo)',
  },
  {
    id: 'tasks',
    number: '03',
    title: 'Task Management',
    subtitle: 'Multi-Assignee Sprints',
    description:
      'Track Todo, In Progress, Review, and Completed deliverables with completion rings and multiple GitHub assignees.',
    icon: CheckSquare,
    imageBase: 'layer-3-tasks',
    alt: 'DevNote Task Management table showing status distribution progress ring, priority tags, progress bars, and multiple assignee avatars',
    caption: 'Task completion ring, status breakdown & multi-assignee rows (Sample Demo)',
  },
  {
    id: 'notes',
    number: '04',
    title: 'Notes & Documentation',
    subtitle: 'Project Markdown Knowledge',
    description:
      'Maintain architecture decision records, runbooks, and tagged technical notes directly inside each project workspace.',
    icon: FileText,
    imageBase: 'layer-4-notes',
    alt: 'DevNote project Markdown notes workspace showing pinned notes sidebar and rendered technical documentation with code blocks',
    caption: 'Pinned notes directory and rendered Markdown documentation (Sample Demo)',
  },
  {
    id: 'vault',
    number: '05',
    title: 'Environment Variable Vault',
    subtitle: 'AES-256-GCM Secret Masking',
    description:
      'Segregate Development, Testing, and Production variables with masked secrets and explicit Owner-only reveal.',
    icon: Key,
    imageBase: 'layer-5-vault',
    alt: 'DevNote Environment Variable vault showing hidden secret masks, DEV TST PRD environment badges, and non-sensitive sample keys',
    caption: 'Masked secrets with Owner-only explicit reveal policy (Sample Demo)',
  },
];

const SCROLL_SCENES = [
  { id: 'intro', label: 'Scene 01 · Connected Stack' },
  { id: 'spread', label: 'Scene 02 · Layered Separation' },
  { id: 'focus', label: 'Scene 03 · Capability Focus' },
  { id: 'converge', label: 'Scene 04 · Unified Workspace' },
];

// Normalized timeline layout:
// [0..0.8] Intro + Spread | [0.8..5.8] 5 equal layer intervals (1.0 each) | [5.8..6.8] Converge
const INTRO_DURATION = 0.8;
const LAYER_STEP_DURATION = 1.0;
const CONVERGE_DURATION = 1.0;
const SCROLL_PX_PER_UNIT = 360;

export default function IsoStackSection() {
  const { resolvedTheme } = useTheme();
  const prefersReducedMotion = usePrefersReducedMotion();

  const sectionRef = useRef(null);
  const pinContainerRef = useRef(null);
  const scrollTriggerRef = useRef(null);
  const planeWrapRefs = useRef([]);
  const planeButtonRefs = useRef([]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [sceneIndex, setSceneIndex] = useState(0);

  const applyPlaneTransforms = useCallback((cursor, spread, scene, activeIdx) => {
    ISO_LAYERS.forEach((_, index) => {
      const wrap = planeWrapRefs.current[index];
      const btn = planeButtonRefs.current[index];
      if (!btn) return;
      const isActive = index === activeIdx;
      const continuousRel = index - cursor;
      const relAbs = Math.abs(continuousRel);
      const spreadUnit = 34 * spread;

      const translateX = isActive ? -6 : continuousRel * (18 * spread);
      const translateY = isActive ? 0 : continuousRel * spreadUnit;
      const translateZ = isActive ? 56 : -relAbs * (36 * spread);
      const rotateX = isActive ? 5 : 18;
      const rotateY = isActive ? -8 : -20;
      const rotateZ = isActive ? 0.5 : 2.5;
      const scale = isActive ? 1 : Math.max(0.76, 0.88 - relAbs * 0.04);
      const opacity =
        scene === 0 && !isActive
          ? 0.88
          : isActive
          ? 1
          : Math.max(0.34, 0.84 - relAbs * 0.16);

      if (wrap) {
        wrap.style.zIndex = String(isActive ? 40 : 20 - Math.round(relAbs));
      }
      btn.style.opacity = String(opacity);
      btn.style.transform = `translate3d(${translateX.toFixed(2)}px, ${translateY.toFixed(
        2
      )}px, ${translateZ.toFixed(2)}px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) rotateZ(${rotateZ}deg) scale(${scale.toFixed(
        4
      )})`;
    });
  }, []);

  // Desktop GSAP ScrollTrigger Pin & Calculated Multi-Layer Scrub Timeline
  // Updates 3D transforms directly via DOM refs to avoid 60fps React re-renders.
  useGSAP(
    () => {
      const section = sectionRef.current;
      const pinEl = pinContainerRef.current;
      if (!section || !pinEl || prefersReducedMotion) {
        setSceneIndex(2);
        applyPlaneTransforms(activeIndex, 1, 2, activeIndex);
        return undefined;
      }

      const mm = gsap.matchMedia();

      mm.add('(min-width: 1024px)', () => {
        const layersEnd = INTRO_DURATION + ISO_LAYERS.length * LAYER_STEP_DURATION;
        const totalUnits = layersEnd + CONVERGE_DURATION;

        // Scrubbed timeline object tracks continuous scroll units deterministically
        const scrubProxy = { progressUnit: 0 };
        const tl = gsap.timeline({ paused: true });
        tl.to(scrubProxy, {
          progressUnit: totalUnits,
          duration: totalUnits,
          ease: 'none',
        });

        const st = ScrollTrigger.create({
          trigger: pinEl,
          start: 'top 64px',
          end: () => `+=${Math.round(tl.duration() * SCROLL_PX_PER_UNIT)}`,
          pin: true,
          pinSpacing: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          refreshPriority: 1,
          animation: tl,
          scrub: 0.45,
          onUpdate: (self) => {
            const t = self.progress * totalUnits;
            let nextScene = 2;
            let nextSpread = 1;
            let nextCursor = 0;
            let nextActive = 0;

            if (t < 0.35) {
              nextScene = 0;
              nextSpread = 0.25 + (t / 0.35) * 0.4;
              nextActive = 0;
              nextCursor = 0;
            } else if (t < INTRO_DURATION) {
              nextScene = 1;
              nextSpread = 0.65 + ((t - 0.35) / (INTRO_DURATION - 0.35)) * 0.35;
              nextActive = 0;
              nextCursor = 0;
            } else if (t < layersEnd) {
              nextScene = 2;
              nextSpread = 1;
              nextCursor = Math.min(
                ISO_LAYERS.length - 1,
                Math.max(0, (t - INTRO_DURATION) / LAYER_STEP_DURATION)
              );
              nextActive = Math.min(ISO_LAYERS.length - 1, Math.max(0, Math.floor(nextCursor)));
            } else {
              nextScene = 3;
              nextActive = ISO_LAYERS.length - 1;
              nextCursor = ISO_LAYERS.length - 1;
              const convergeT = (t - layersEnd) / CONVERGE_DURATION;
              nextSpread = 1 - convergeT * 0.55;
            }

            applyPlaneTransforms(nextCursor, nextSpread, nextScene, nextActive);
            setSceneIndex((prev) => (prev === nextScene ? prev : nextScene));
            setActiveIndex((prev) => (prev === nextActive ? prev : nextActive));
          },
        });

        scrollTriggerRef.current = st;
        ScrollTrigger.refresh();

        return () => {
          scrollTriggerRef.current = null;
          st.kill();
          tl.kill();
        };
      });

      return () => mm.revert();
    },
    { scope: sectionRef, dependencies: [prefersReducedMotion] }
  );

  const handleSelectLayer = useCallback(
    (index) => {
      const clamped = Math.min(ISO_LAYERS.length - 1, Math.max(0, index));
      setActiveIndex(clamped);
      applyPlaneTransforms(clamped, 1, 2, clamped);

      const st = scrollTriggerRef.current;
      if (st && typeof window !== 'undefined' && window.innerWidth >= 1024 && !prefersReducedMotion) {
        const layersEnd = INTRO_DURATION + ISO_LAYERS.length * LAYER_STEP_DURATION;
        const totalUnits = layersEnd + CONVERGE_DURATION;
        const targetUnit = INTRO_DURATION + (clamped + 0.5) * LAYER_STEP_DURATION;
        const targetScrollY = st.start + (st.end - st.start) * (targetUnit / totalUnits);
        window.scrollTo({ top: targetScrollY, behavior: 'smooth' });
      }
    },
    [prefersReducedMotion, applyPlaneTransforms]
  );

  const handleLayerKeyDown = useCallback(
    (e, index) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
        e.preventDefault();
        handleSelectLayer((index + 1) % ISO_LAYERS.length);
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
        e.preventDefault();
        handleSelectLayer((index - 1 + ISO_LAYERS.length) % ISO_LAYERS.length);
      } else if (e.key === 'Home') {
        e.preventDefault();
        handleSelectLayer(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        handleSelectLayer(ISO_LAYERS.length - 1);
      }
    },
    [handleSelectLayer]
  );

  const activeLayer = ISO_LAYERS[activeIndex] || ISO_LAYERS[0];
  const ActiveIcon = activeLayer.icon;
  const imgSuffix = resolvedTheme === 'light' ? 'light' : 'dark';

  return (
    <MotionConfig reducedMotion="user">
      <section
        ref={sectionRef}
        id="architecture"
        aria-labelledby="iso-stack-heading"
        className="relative scroll-mt-16 border-b border-[var(--dn-border-subtle)] bg-[var(--dn-bg-canvas)]"
      >
        {/* Desktop Pinned Composition / Tablet Responsive Composition */}
        <div
          ref={pinContainerRef}
          className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:flex lg:min-h-[600px] lg:h-[calc(100vh-4rem)] lg:max-h-[840px] lg:flex-col lg:justify-center lg:px-8 lg:py-8"
        >
          {/* Section Header */}
          <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-[var(--dn-brand-primary-text)]">
                Five-Layer Product Architecture
              </p>
              <h2
                id="iso-stack-heading"
                className="mt-2 text-2xl font-semibold tracking-[-0.025em] text-[var(--dn-text-primary)] sm:text-3xl lg:text-4xl"
              >
                <span className="sr-only">Every layer of DevNote, rendered in context.</span>
                {prefersReducedMotion ? (
                  <span aria-hidden="true">Every layer of DevNote, rendered in context.</span>
                ) : (
                  <SplitText
                    tag="span"
                    text="Every layer of DevNote, rendered in context."
                    splitType="words"
                    effect="blur"
                    delay={26}
                    duration={0.62}
                    trigger="view"
                    threshold={0.12}
                    rootMargin="0px"
                    textAlign="left"
                    ariaHidden
                    className="block"
                  />
                )}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[var(--dn-text-secondary)]">
                Move through the five core DevNote modules—Project Studio, GitHub Sync, Task Boards, Markdown Notes, and Encrypted Env Vault.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div
                aria-label={`Layer ${activeIndex + 1} of ${ISO_LAYERS.length} active`}
                className="hidden items-center gap-1 rounded-[var(--dn-radius-sm)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] px-2 py-1.5 lg:flex"
              >
                {ISO_LAYERS.map((layer, idx) => (
                  <span
                    key={layer.id}
                    aria-hidden="true"
                    className={`h-1 rounded-full transition-all duration-300 ${
                      idx === activeIndex
                        ? 'w-5 bg-[var(--dn-brand-primary)]'
                        : idx < activeIndex
                        ? 'w-2.5 bg-[var(--dn-brand-primary)]/45'
                        : 'w-2 bg-[var(--dn-border-default)]'
                    }`}
                  />
                ))}
              </div>
              <span className="rounded-[var(--dn-radius-sm)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] px-2.5 py-1 font-mono text-[10px] text-[var(--dn-text-muted)]">
                16:10 Previews · Sample Data
              </span>
              <span className="hidden rounded-[var(--dn-radius-sm)] border border-[var(--dn-brand-primary)]/30 bg-[var(--dn-brand-primary-subtle)] px-2.5 py-1 font-mono text-[10px] font-medium text-[var(--dn-brand-primary-text)] lg:inline-block">
                {SCROLL_SCENES[sceneIndex]?.label}
              </span>
            </div>
          </div>

          {/* Desktop & Tablet Split Layout (>= 768px) */}
          <div className="mt-8 hidden items-center gap-8 md:grid md:grid-cols-12 lg:mt-8 lg:gap-10">
            {/* Left Layer Navigator & Caption (5 cols on Tablet, 4 on Desktop) */}
            <div className="space-y-3 md:col-span-5 lg:col-span-4">
              <div role="tablist" aria-label="Iso Stack product layers" className="space-y-1.5">
                {ISO_LAYERS.map((layer, index) => {
                  const Icon = layer.icon;
                  const isActive = index === activeIndex;
                  return (
                    <button
                      key={layer.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => handleSelectLayer(index)}
                      onKeyDown={(e) => handleLayerKeyDown(e, index)}
                      className={`flex w-full items-center justify-between gap-2.5 rounded-[var(--dn-radius-lg)] border px-3 py-2 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)] ${
                        isActive
                          ? 'border-[var(--dn-brand-primary)] bg-[var(--dn-bg-surface)] text-[var(--dn-text-primary)] shadow-[var(--dn-shadow-sm)]'
                          : 'border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)]/75 text-[var(--dn-text-secondary)] hover:border-[var(--dn-border-default)] hover:bg-[var(--dn-bg-surface)]'
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-[var(--dn-radius-md)] border ${
                            isActive
                              ? 'border-[var(--dn-brand-primary)]/40 bg-[var(--dn-brand-primary-subtle)] text-[var(--dn-brand-primary-text)]'
                              : 'border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] text-[var(--dn-text-muted)]'
                          }`}
                        >
                          <Icon size={13} aria-hidden="true" />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold lg:text-[13px]">{layer.title}</p>
                          <p className="truncate font-mono text-[10px] text-[var(--dn-text-muted)]">
                            {layer.subtitle}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`font-mono text-[11px] font-semibold ${
                          isActive ? 'text-[var(--dn-brand-primary-text)]' : 'text-[var(--dn-text-muted)]'
                        }`}
                      >
                        {layer.number}
                      </span>
                    </button>
                  );
                })}
              </div>

              <motion.div
                key={activeLayer.id}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, ease: DN_EASE }}
                className="rounded-[var(--dn-radius-xl)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)] p-3.5 shadow-[var(--dn-shadow-xs)]"
              >
                <div className="flex items-center gap-2 font-mono text-[11px] font-semibold text-[var(--dn-brand-primary-text)]">
                  <ActiveIcon size={13} aria-hidden="true" />
                  <span>
                    Layer {activeLayer.number} &mdash; {activeLayer.title}
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--dn-text-secondary)]">
                  {activeLayer.description}
                </p>
              </motion.div>
            </div>

            {/* Right Isometric 5-Layer 16:10 Stage (7 cols Tablet, 8 cols Desktop) */}
            <div className="md:col-span-7 lg:col-span-8">
              <div
                style={{ perspective: '1700px' }}
                className="relative flex h-[370px] items-center justify-center rounded-[var(--dn-radius-xl)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-subtle)]/40 px-6 py-6 lg:h-[clamp(410px,54vh,510px)] lg:px-10"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-10 bottom-4 h-20 rounded-full blur-3xl"
                  style={{
                    background:
                      resolvedTheme === 'light'
                        ? 'radial-gradient(ellipse at center, rgba(23, 24, 35, 0.14) 0%, transparent 72%)'
                        : 'radial-gradient(ellipse at center, rgba(139, 92, 246, 0.2) 0%, rgba(0, 0, 0, 0.6) 55%, transparent 78%)',
                  }}
                />

                <div
                  style={{ transformStyle: 'preserve-3d' }}
                  className="relative h-full w-full max-w-[430px] lg:max-w-[530px]"
                >
                  {ISO_LAYERS.map((layer, index) => {
                    const isActive = index === activeIndex;
                    const continuousRel = index - activeIndex;
                    const relOffset = Math.abs(continuousRel);

                    const translateX = isActive ? -6 : continuousRel * 18;
                    const translateY = isActive ? 0 : continuousRel * 34;
                    const translateZ = isActive ? 56 : -relOffset * 36;
                    const rotateX = isActive ? 5 : 18;
                    const rotateY = isActive ? -8 : -20;
                    const rotateZ = isActive ? 0.5 : 2.5;
                    const scale = isActive ? 1 : Math.max(0.76, 0.88 - relOffset * 0.04);
                    const opacity = isActive ? 1 : Math.max(0.34, 0.84 - relOffset * 0.16);

                    return (
                      <div
                        key={layer.id}
                        ref={(el) => {
                          planeWrapRefs.current[index] = el;
                        }}
                        style={{
                          zIndex: isActive ? 40 : 20 - Math.round(relOffset),
                          transformStyle: 'preserve-3d',
                        }}
                        className="pointer-events-none absolute inset-0 flex items-center justify-center"
                      >
                        <button
                          ref={(el) => {
                            planeButtonRefs.current[index] = el;
                          }}
                          type="button"
                          onClick={() => handleSelectLayer(index)}
                          aria-label={`Inspect Layer ${layer.number}: ${layer.title}`}
                          style={{
                            opacity,
                            transform: `translate3d(${translateX}px, ${translateY}px, ${translateZ}px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) rotateZ(${rotateZ}deg) scale(${scale})`,
                            transition: prefersReducedMotion
                              ? 'none'
                              : 'box-shadow 260ms ease, border-color 260ms ease',
                          }}
                          className={`pointer-events-auto relative aspect-[16/10] w-full overflow-hidden rounded-[var(--dn-radius-xl)] border text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)] ${
                            isActive
                              ? 'border-[var(--dn-brand-primary)] bg-[var(--dn-bg-surface)] shadow-[0_24px_52px_-14px_rgba(0,0,0,0.5)]'
                              : 'border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)] shadow-[0_14px_30px_-14px_rgba(0,0,0,0.4)]'
                          }`}
                        >
                          <img
                            src={`/images/landing/${layer.imageBase}-${imgSuffix}.webp`}
                            alt={layer.alt}
                            width={1280}
                            height={800}
                            loading="eager"
                            decoding="async"
                            className="block h-full w-full object-cover object-top"
                          />
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between border-t border-[var(--dn-border-subtle)] bg-[var(--dn-bg-canvas)]/92 px-3 py-1.5 font-mono text-[10px] backdrop-blur-sm"
                          >
                            <span className="font-semibold text-[var(--dn-text-primary)]">
                              {layer.number} &middot; {layer.title}
                            </span>
                            <span className="hidden text-[var(--dn-brand-primary-text)] sm:inline">
                              {layer.subtitle}
                            </span>
                          </div>
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Mobile Vertical Layered Presentation (< 768px) — All 5 layers stacked clearly for touch scroll */}
          <AnimatedContent
            distance={18}
            duration={0.48}
            stagger={0.08}
            trigger="scroll"
            className="mt-8 space-y-4 md:hidden"
          >
            {ISO_LAYERS.map((layer) => {
              const Icon = layer.icon;
              return (
                <article
                  key={layer.id}
                  className="overflow-hidden rounded-[var(--dn-radius-xl)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)] shadow-[var(--dn-shadow-xs)]"
                >
                  <div className="aspect-[16/10] w-full overflow-hidden border-b border-[var(--dn-border-subtle)] bg-[var(--dn-bg-canvas)]">
                    <img
                      src={`/images/landing/${layer.imageBase}-${imgSuffix}.webp`}
                      alt={layer.alt}
                      width={1280}
                      height={800}
                      loading="lazy"
                      decoding="async"
                      className="block h-full w-full object-cover object-top"
                    />
                  </div>
                  <div className="p-4">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="flex h-6 w-6 items-center justify-center rounded-[var(--dn-radius-sm)] border border-[var(--dn-brand-primary)]/35 bg-[var(--dn-brand-primary-subtle)] text-[var(--dn-brand-primary-text)]">
                          <Icon size={12} aria-hidden="true" />
                        </span>
                        <h3 className="text-sm font-semibold text-[var(--dn-text-primary)]">
                          {layer.number} &middot; {layer.title}
                        </h3>
                      </div>
                      <span className="font-mono text-[10px] text-[var(--dn-text-muted)]">
                        {layer.subtitle}
                      </span>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-[var(--dn-text-secondary)]">
                      {layer.description}
                    </p>
                  </div>
                </article>
              );
            })}
          </AnimatedContent>
        </div>
      </section>
    </MotionConfig>
  );
}
