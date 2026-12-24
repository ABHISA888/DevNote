import { useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { motion, MotionConfig } from 'motion/react';
import { CheckSquare, FileText, FolderKanban, Key } from 'lucide-react';
import { Github } from '../common/BrandIcons';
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

export default function IsoStackSection() {
  const { resolvedTheme } = useTheme();
  const prefersReducedMotion = usePrefersReducedMotion();

  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const manualLockUntilRef = useRef(0);

  const [activeIndex, setActiveIndex] = useState(0);
  const [sceneIndex, setSceneIndex] = useState(0);
  const [spreadProgress, setSpreadProgress] = useState(1);

  // Reference Center Stage spread trajectory adapted smoothly to readable CSS 3D space
  useGSAP(
    () => {
      const section = sectionRef.current;
      const stage = stageRef.current;
      if (!section || !stage || prefersReducedMotion) {
        setSceneIndex(2);
        setSpreadProgress(1);
        return undefined;
      }

      const mm = gsap.matchMedia();

      mm.add('(min-width: 1024px)', () => {
        const trigger = ScrollTrigger.create({
          trigger: section,
          start: 'top 62%',
          end: 'bottom 58%',
          scrub: 0.45,
          onUpdate: (self) => {
            const p = self.progress;

            if (p < 0.18) {
              setSceneIndex(0);
              setSpreadProgress(0.2 + (p / 0.18) * 0.4);
            } else if (p < 0.35) {
              setSceneIndex(1);
              setSpreadProgress(0.6 + ((p - 0.18) / 0.17) * 0.4);
            } else if (p < 0.85) {
              setSceneIndex(2);
              setSpreadProgress(1);
              if (Date.now() > manualLockUntilRef.current) {
                const layerPos = ((p - 0.35) / 0.5) * ISO_LAYERS.length;
                setActiveIndex(Math.min(ISO_LAYERS.length - 1, Math.max(0, Math.floor(layerPos))));
              }
            } else {
              setSceneIndex(3);
              setSpreadProgress(1 - ((p - 0.85) / 0.15) * 0.55);
            }
          },
        });

        return () => {
          trigger.kill();
        };
      });

      return () => mm.revert();
    },
    { scope: sectionRef, dependencies: [prefersReducedMotion] }
  );

  const handleManualSelect = (index) => {
    manualLockUntilRef.current = Date.now() + 2000;
    setActiveIndex(index);
    setSceneIndex(2);
    setSpreadProgress(1);
  };

  const activeLayer = ISO_LAYERS[activeIndex] || ISO_LAYERS[0];
  const ActiveIcon = activeLayer.icon;
  const imgSuffix = resolvedTheme === 'light' ? 'light' : 'dark';

  return (
    <MotionConfig reducedMotion="user">
      <section
        ref={sectionRef}
        id="architecture"
        aria-labelledby="iso-stack-heading"
        className="relative border-b border-[var(--dn-border-subtle)] bg-[var(--dn-bg-canvas)] py-20 sm:py-24 lg:min-h-[175vh]"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="lg:sticky lg:top-20">
            {/* Section Header */}
            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-2xl">
                <p className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-[var(--dn-brand-primary-text)]">
                  Five-Layer Product Architecture
                </p>
                <h2
                  id="iso-stack-heading"
                  className="mt-2.5 text-3xl font-semibold tracking-[-0.025em] text-[var(--dn-text-primary)] sm:text-4xl"
                >
                  Every layer of DevNote, rendered in context.
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[var(--dn-text-secondary)] sm:text-base">
                  Scroll or pick a layer below to move through the actual Project Studio, GitHub README, Task Board, Notes, and Environment Vault interfaces.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-[var(--dn-radius-sm)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] px-2.5 py-1 font-mono text-[10px] text-[var(--dn-text-muted)]">
                  16:10 Product Previews · Sample Data
                </span>
                <span className="hidden rounded-[var(--dn-radius-sm)] border border-[var(--dn-brand-primary)]/30 bg-[var(--dn-brand-primary-subtle)] px-2.5 py-1 font-mono text-[10px] font-medium text-[var(--dn-brand-primary-text)] lg:inline-block">
                  {SCROLL_SCENES[sceneIndex]?.label}
                </span>
              </div>
            </div>

            {/* Asymmetric Stage + Synchronized Layer Narrative */}
            <div className="mt-10 grid items-center gap-10 lg:mt-12 lg:grid-cols-12 lg:gap-12">
              {/* Left: Layer Controls & Synchronized Capability Narrative (4/12) */}
              <div className="space-y-4 lg:col-span-4">
                <div role="tablist" aria-label="Iso Stack product layers" className="space-y-2">
                  {ISO_LAYERS.map((layer, index) => {
                    const Icon = layer.icon;
                    const isActive = index === activeIndex;
                    return (
                      <button
                        key={layer.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => handleManualSelect(index)}
                        className={`flex w-full items-center justify-between gap-3 rounded-[var(--dn-radius-lg)] border px-3.5 py-2.5 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)] ${
                          isActive
                            ? 'border-[var(--dn-brand-primary)] bg-[var(--dn-bg-surface)] text-[var(--dn-text-primary)] shadow-[var(--dn-shadow-sm)]'
                            : 'border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)]/70 text-[var(--dn-text-secondary)] hover:border-[var(--dn-border-default)] hover:bg-[var(--dn-bg-surface)]'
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
                            <Icon size={14} aria-hidden="true" />
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-xs font-semibold sm:text-[13px]">{layer.title}</p>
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

                {/* Synchronized Readable Capability Caption (outside 3D transforms) */}
                <motion.div
                  key={activeLayer.id}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.22, ease: DN_EASE }}
                  className="rounded-[var(--dn-radius-xl)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)] p-4 shadow-[var(--dn-shadow-xs)]"
                >
                  <div className="flex items-center gap-2 font-mono text-[11px] font-semibold text-[var(--dn-brand-primary-text)]">
                    <ActiveIcon size={13} aria-hidden="true" />
                    <span>
                      Layer {activeLayer.number} &mdash; {activeLayer.title}
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[var(--dn-text-secondary)] sm:text-sm">
                    {activeLayer.description}
                  </p>
                </motion.div>
              </div>

              {/* Right: 5-Layer Isometric 16:10 Image Composition (8/12) */}
              <div className="lg:col-span-8">
                {/* Desktop Isometric Spread Stage */}
                <div
                  ref={stageRef}
                  style={{ perspective: '1800px' }}
                  className="relative hidden min-h-[560px] items-center justify-center rounded-[var(--dn-radius-xl)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-subtle)]/45 px-10 py-12 lg:flex"
                >
                  {/* Directional floor light shadow matching reference angle -30 / softness 0.85 */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-12 bottom-6 h-24 rounded-full blur-3xl"
                    style={{
                      background:
                        resolvedTheme === 'light'
                          ? 'radial-gradient(ellipse at center, rgba(23, 24, 35, 0.16) 0%, transparent 72%)'
                          : 'radial-gradient(ellipse at center, rgba(139, 92, 246, 0.22) 0%, rgba(0, 0, 0, 0.65) 55%, transparent 78%)',
                    }}
                  />

                  <div
                    style={{ transformStyle: 'preserve-3d' }}
                    className="relative h-[400px] w-full max-w-[540px]"
                  >
                    {ISO_LAYERS.map((layer, index) => {
                      const isActive = index === activeIndex;
                      const relOffset = index - activeIndex;
                      const spreadUnit = 46 * spreadProgress;

                      // Scene choreography: active layer presents cleanly forward at legible perspective,
                      // supporting layers spread along isometric diagonal matching Center Stage shot geometry
                      const translateX = isActive ? -8 : relOffset * (24 * spreadProgress);
                      const translateY = isActive ? 0 : relOffset * spreadUnit;
                      const translateZ = isActive ? 72 : -Math.abs(relOffset) * (44 * spreadProgress);
                      const rotateX = isActive ? 6 : 20;
                      const rotateY = isActive ? -9 : -24;
                      const rotateZ = isActive ? 1 : 3.5;
                      const scale = isActive ? 1 : Math.max(0.76, 0.88 - Math.abs(relOffset) * 0.04);
                      const opacity = sceneIndex === 0 && !isActive
                        ? 0.88
                        : isActive
                        ? 1
                        : Math.max(0.35, 0.84 - Math.abs(relOffset) * 0.16);

                      return (
                        <div
                          key={layer.id}
                          style={{
                            zIndex: isActive ? 40 : 20 - Math.abs(relOffset),
                            transformStyle: 'preserve-3d',
                          }}
                          className="pointer-events-none absolute inset-0 flex items-center justify-center"
                        >
                          <button
                            type="button"
                            onClick={() => handleManualSelect(index)}
                            aria-label={`Inspect Layer ${layer.number}: ${layer.title}`}
                            style={{
                              opacity,
                              transform: `translate3d(${translateX}px, ${translateY}px, ${translateZ}px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) rotateZ(${rotateZ}deg) scale(${scale})`,
                              transition: prefersReducedMotion
                                ? 'none'
                                : 'transform 520ms cubic-bezier(0.22, 1, 0.36, 1), opacity 380ms ease, box-shadow 380ms ease',
                            }}
                            className={`pointer-events-auto relative aspect-[16/10] w-full overflow-hidden rounded-[var(--dn-radius-xl)] border text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)] ${
                              isActive
                                ? 'border-[var(--dn-brand-primary)] bg-[var(--dn-bg-surface)] shadow-[0_28px_60px_-14px_rgba(0,0,0,0.55)]'
                                : 'border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)] shadow-[0_18px_38px_-14px_rgba(0,0,0,0.45)]'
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
                              className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between border-t border-[var(--dn-border-subtle)] bg-[var(--dn-bg-canvas)]/90 px-3.5 py-2 font-mono text-[10px] backdrop-blur-sm"
                            >
                              <span className="font-semibold text-[var(--dn-text-primary)]">
                                {layer.number} &middot; {layer.title}
                              </span>
                              <span className="text-[var(--dn-brand-primary-text)]">
                                {layer.subtitle}
                              </span>
                            </div>
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Mobile & Tablet Clean 16:10 Showcase (< 1024px) */}
                <div className="space-y-3 lg:hidden">
                  <div className="overflow-hidden rounded-[var(--dn-radius-xl)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)] shadow-[var(--dn-shadow-md)]">
                    <div className="aspect-[16/10] w-full overflow-hidden bg-[var(--dn-bg-canvas)]">
                      <img
                        src={`/images/landing/${activeLayer.imageBase}-${imgSuffix}.webp`}
                        alt={activeLayer.alt}
                        width={1280}
                        height={800}
                        loading="lazy"
                        decoding="async"
                        className="block h-full w-full object-cover object-top"
                      />
                    </div>
                    <div className="flex items-center justify-between gap-2 border-t border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] px-3.5 py-2.5 font-mono text-[11px]">
                      <span className="truncate font-medium text-[var(--dn-text-secondary)]">
                        {activeLayer.caption}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleManualSelect((activeIndex + 1) % ISO_LAYERS.length)}
                        className="shrink-0 font-semibold text-[var(--dn-brand-primary-text)] hover:underline"
                      >
                        Next &rarr;
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
