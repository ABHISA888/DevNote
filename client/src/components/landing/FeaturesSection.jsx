import { useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { motion, MotionConfig } from 'motion/react';
import {
  CheckSquare,
  ChevronRight,
  FileText,
  FolderKanban,
  GitBranch,
  Key,
  Pin,
} from 'lucide-react';
import { Github } from '../common/BrandIcons';
import WorkspacePreview from './WorkspacePreview';
import AnimatedContent from '../reactbits/AnimatedContent';
import SplitText from '../reactbits/SplitText';
import SpotlightCard from '../reactbits/SpotlightCard';
import { DN_EASE, DN_SPRING_SNAPPY } from '../motion';
import { usePrefersReducedMotion } from '../../hooks/useScrollReveal';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const STORY_CHAPTERS = [
  {
    id: 'organization',
    previewTab: 'overview',
    number: '01',
    icon: FolderKanban,
    title: 'Organize Development Projects',
    summary:
      'Structure repositories with categories, deadlines, tech stacks, pinning, favorites, and role-based workspace access.',
    details: [
      'Separate Owner, Editor, and Viewer workspace permissions',
      'Pin active builds and track delivery timelines clearly',
    ],
  },
  {
    id: 'github',
    previewTab: 'github',
    number: '02',
    icon: Github,
    title: 'Connect GitHub Repositories',
    summary:
      'Import repository metadata directly from GitHub so README documentation, commits, releases, and contributors stay beside your work.',
    details: [
      'Import README.md, primary language, and repository license',
      'Inspect latest commits, releases, and contributors in context',
    ],
  },
  {
    id: 'tasks',
    previewTab: 'tasks',
    number: '03',
    icon: CheckSquare,
    title: 'Manage Tasks & Collaborators',
    summary:
      'Coordinate delivery across Todo, In Progress, Review, and Completed workflows with multi-assignee GitHub attribution.',
    details: [
      'Track task priority, completion progress, and due dates',
      'Assign multiple GitHub collaborator profiles per task',
    ],
  },
  {
    id: 'notes',
    previewTab: 'notes',
    number: '04',
    icon: FileText,
    title: 'Capture Technical Notes',
    summary:
      'Document architecture decisions, runbooks, and onboarding notes in Markdown directly inside each project workspace.',
    details: [
      'Project-scoped Markdown notes with pinning and tags',
      'Keep architecture context close to active repositories',
    ],
  },
  {
    id: 'environment',
    previewTab: 'env',
    number: '05',
    icon: Key,
    title: 'Manage Project Environment Config',
    summary:
      'Organize Development, Testing, and Production variables with AES-256-GCM secret encryption and Owner-only reveal.',
    details: [
      'Secret values stay masked in list and mutation responses',
      'Owners reveal secrets explicitly with no-store responses',
    ],
  },
];

const TASK_FLOW_STATES = ['Todo', 'In Progress', 'Review', 'Completed'];

const SAMPLE_REPOS = [
  {
    slug: 'ABHISA888/DevNote',
    branch: 'main',
    language: 'JavaScript · MERN',
    license: 'MIT',
    readme: 'Full-stack developer workspace uniting projects, tasks, Markdown notes, and env vault.',
  },
  {
    slug: 'sample-org/api-gateway',
    branch: 'release/v2',
    language: 'Node.js · Express',
    license: 'Apache-2.0',
    readme: 'Sample service manifest imported from GitHub URL metadata for demonstration only.',
  },
];

export default function FeaturesSection() {
  const sectionRef = useRef(null);
  const stickyStageRef = useRef(null);
  const manualLockUntilRef = useRef(0);
  const prefersReducedMotion = usePrefersReducedMotion();

  const [activeChapterId, setActiveChapterId] = useState(STORY_CHAPTERS[0].id);

  // Local interactive Bento demo state
  const [expandedProjectDemo, setExpandedProjectDemo] = useState(true);
  const [demoTaskStageIndex, setDemoTaskStageIndex] = useState(1);
  const [noteRawMode, setNoteRawMode] = useState(false);
  const [selectedRepoIndex, setSelectedRepoIndex] = useState(0);

  const activeIndex = Math.max(
    0,
    STORY_CHAPTERS.findIndex((c) => c.id === activeChapterId)
  );
  const activeChapter = STORY_CHAPTERS[activeIndex] || STORY_CHAPTERS[0];

  const activateManual = (chapterId) => {
    manualLockUntilRef.current = Date.now() + 1400;
    setActiveChapterId(chapterId);
  };

  // Scroll-driven desktop chapter progression via gsap.matchMedia & ScrollTrigger
  useGSAP(
    () => {
      const root = sectionRef.current;
      if (!root || prefersReducedMotion) return undefined;

      const mm = gsap.matchMedia();

      mm.add('(min-width: 1024px)', () => {
        const chapterEls = Array.from(root.querySelectorAll('[data-story-chapter]'));
        chapterEls.forEach((el) => {
          const cid = el.getAttribute('data-story-chapter');
          if (!cid) return;

          ScrollTrigger.create({
            trigger: el,
            start: 'top 56%',
            end: 'bottom 44%',
            onEnter: () => {
              if (Date.now() > manualLockUntilRef.current) setActiveChapterId(cid);
            },
            onEnterBack: () => {
              if (Date.now() > manualLockUntilRef.current) setActiveChapterId(cid);
            },
          });
        });

        if (stickyStageRef.current) {
          gsap.fromTo(
            stickyStageRef.current,
            { y: 14 },
            {
              y: -14,
              ease: 'none',
              scrollTrigger: {
                trigger: root,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.45,
              },
            }
          );
        }
      });

      return () => mm.revert();
    },
    { scope: sectionRef, dependencies: [prefersReducedMotion] }
  );

  const progressPercent = Math.round(((activeIndex + 1) / STORY_CHAPTERS.length) * 100);
  const currentRepo = SAMPLE_REPOS[selectedRepoIndex];

  return (
    <MotionConfig reducedMotion="user">
      <section
        ref={sectionRef}
        id="features"
        className="scroll-mt-16 border-b border-[var(--dn-border-subtle)] bg-[var(--dn-bg-subtle)]/40 py-16 sm:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <AnimatedContent distance={24} duration={0.6} trigger="scroll" className="max-w-2xl">
            <p className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-[var(--dn-brand-primary-text)]">
              Scroll Product Tour
            </p>
            <h2 className="mt-2.5 text-3xl font-semibold tracking-[-0.025em] text-[var(--dn-text-primary)] sm:text-4xl">
              <span className="sr-only">
                Every engineering artifact in one deliberate place.
              </span>
              {prefersReducedMotion ? (
                <span aria-hidden="true">
                  Every engineering artifact in one deliberate place.
                </span>
              ) : (
                <SplitText
                  tag="span"
                  text="Every engineering artifact in one deliberate place."
                  splitType="words"
                  effect="blur"
                  delay={24}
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
            <p className="mt-4 text-base leading-relaxed text-[var(--dn-text-secondary)]">
              Scroll through the five core workspace chapters or click any chapter to inspect the
              interactive demonstration stage.
            </p>
          </AnimatedContent>

          {/* Desktop 12-Col Scroll Storytelling + Sticky Center Stage */}
          <div className="mt-10 grid items-start gap-8 lg:mt-12 lg:grid-cols-12 lg:gap-10">
            {/* Chapters List */}
            <div className="space-y-3.5 lg:col-span-5">
              {STORY_CHAPTERS.map((chapter) => {
                const Icon = chapter.icon;
                const isActive = chapter.id === activeChapterId;
                return (
                  <button
                    key={chapter.id}
                    type="button"
                    data-story-chapter={chapter.id}
                    onClick={() => activateManual(chapter.id)}
                    aria-pressed={isActive}
                    className={`w-full rounded-[var(--dn-radius-xl)] border p-5 text-left transition-all duration-[var(--dn-duration-base)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)] ${
                      isActive
                        ? 'border-[var(--dn-brand-primary)] bg-[var(--dn-bg-surface)] shadow-[var(--dn-shadow-sm)]'
                        : 'border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)]/75 hover:border-[var(--dn-border-default)] hover:bg-[var(--dn-bg-surface)]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--dn-radius-lg)] border transition-colors ${
                            isActive
                              ? 'border-[var(--dn-brand-primary)]/40 bg-[var(--dn-brand-primary-subtle)] text-[var(--dn-brand-primary-text)]'
                              : 'border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] text-[var(--dn-text-secondary)]'
                          }`}
                        >
                          <Icon size={16} aria-hidden="true" />
                        </div>
                        <h3 className="text-sm font-semibold tracking-[-0.015em] text-[var(--dn-text-primary)] sm:text-base">
                          {chapter.title}
                        </h3>
                      </div>
                      <span
                        className={`font-mono text-xs font-semibold ${
                          isActive
                            ? 'text-[var(--dn-brand-primary-text)]'
                            : 'text-[var(--dn-text-muted)]'
                        }`}
                      >
                        {chapter.number}
                      </span>
                    </div>

                    <p className="mt-3 text-xs leading-relaxed text-[var(--dn-text-secondary)] sm:text-sm">
                      {chapter.summary}
                    </p>

                    <ul className="mt-3.5 space-y-1.5 border-t border-[var(--dn-border-subtle)] pt-3">
                      {chapter.details.map((detail) => (
                        <li
                          key={detail}
                          className="flex items-start gap-2 text-xs text-[var(--dn-text-muted)]"
                        >
                          <span
                            aria-hidden="true"
                            className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[var(--dn-brand-primary)]"
                          />
                          <span>{detail}</span>
                        </li>
                      ))}
                    </ul>
                  </button>
                );
              })}
            </div>

            {/* Sticky Stage (Desktop) */}
            <div className="hidden lg:sticky lg:top-24 lg:col-span-7 lg:block">
              <div ref={stickyStageRef} className="relative space-y-3">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-6 -z-10 rounded-full opacity-55 blur-3xl"
                  style={{
                    background:
                      'radial-gradient(ellipse at 50% 45%, rgba(139, 92, 246, 0.12) 0%, rgba(103, 232, 249, 0.04) 48%, transparent 74%)',
                  }}
                />
                <div className="flex items-center justify-between px-1">
                  <div className="flex items-center gap-2 font-mono text-xs">
                    <span className="font-semibold text-[var(--dn-brand-primary-text)]">
                      {activeChapter.number} / 05
                    </span>
                    <span className="text-[var(--dn-text-muted)]">&mdash;</span>
                    <span className="font-medium text-[var(--dn-text-primary)]">
                      {activeChapter.title}
                    </span>
                  </div>
                  <span className="font-mono text-[11px] text-[var(--dn-text-muted)]">
                    Sample Stage
                  </span>
                </div>

                {/* Chapter Scroll Progress Rail */}
                <div className="h-1 w-full overflow-hidden rounded-full bg-[var(--dn-bg-muted)]">
                  <motion.div
                    className="h-full rounded-full bg-[var(--dn-brand-primary)]"
                    animate={{ width: `${progressPercent}%` }}
                    transition={DN_SPRING_SNAPPY}
                  />
                </div>

                <WorkspacePreview
                  activeTab={activeChapter.previewTab}
                  onTabChange={(tabId) => {
                    const matched = STORY_CHAPTERS.find((c) => c.previewTab === tabId);
                    if (matched) activateManual(matched.id);
                  }}
                />
              </div>
            </div>
          </div>

          {/* Asymmetric Interactive Bento Demonstrations */}
          <div className="mt-14 border-t border-[var(--dn-border-subtle)] pt-12">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-[var(--dn-brand-primary-text)]">
                  Interactive Capabilities
                </p>
                <h3 className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-[var(--dn-text-primary)]">
                  Built for direct manipulation, not passive reading.
                </h3>
              </div>
              <span className="rounded-[var(--dn-radius-sm)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] px-2.5 py-1 font-mono text-[11px] text-[var(--dn-text-muted)]">
                Interactive Sample Demos
              </span>
            </div>

            <AnimatedContent
              distance={32}
              tilt={1.5}
              stagger={0.07}
              trigger="scroll"
              className="grid grid-cols-1 gap-5 lg:grid-cols-12"
            >
              {/* Bento 1 (col-span-7): Project Card Expanding Into Workspace */}
              <SpotlightCard
                className="border border-[var(--dn-border-subtle)] p-6 lg:col-span-7"
                intensity={0.18}
                borderGlow={0.38}
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <FolderKanban
                      size={15}
                      className="text-[var(--dn-brand-primary-text)]"
                      aria-hidden="true"
                    />
                    <span className="font-mono text-xs font-semibold uppercase tracking-[0.06em] text-[var(--dn-text-muted)]">
                      Workspace Expansion · Sample Demo
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setExpandedProjectDemo((v) => !v)}
                    aria-expanded={expandedProjectDemo}
                    className="rounded-[var(--dn-radius-md)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-elevated)] px-2.5 py-1 font-mono text-[11px] font-medium text-[var(--dn-text-primary)] transition-colors hover:border-[var(--dn-brand-primary)]"
                  >
                    {expandedProjectDemo ? 'Collapse card' : 'Expand workspace'}
                  </button>
                </div>

                <h4 className="mt-4 text-lg font-semibold text-[var(--dn-text-primary)]">
                  Switch seamlessly from portfolio view into full project context
                </h4>

                <motion.div
                  layout
                  transition={{ duration: 0.25, ease: DN_EASE }}
                  className="mt-5 rounded-[var(--dn-radius-lg)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Pin
                        size={13}
                        className="text-[var(--dn-brand-primary-text)]"
                        aria-hidden="true"
                      />
                      <span className="text-sm font-semibold text-[var(--dn-text-primary)]">
                        api-platform-v2 (Demo)
                      </span>
                    </div>
                    <span className="rounded-[var(--dn-radius-sm)] bg-[var(--dn-brand-primary-subtle)] px-2 py-0.5 font-mono text-[10px] font-medium text-[var(--dn-brand-primary-text)]">
                      In Progress
                    </span>
                  </div>

                  {expandedProjectDemo && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.2 }}
                      className="mt-4 grid grid-cols-1 gap-2.5 border-t border-[var(--dn-border-subtle)] pt-3.5 sm:grid-cols-3"
                    >
                      <div className="rounded-[var(--dn-radius-md)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] p-2.5">
                        <span className="font-mono text-[10px] text-[var(--dn-text-muted)]">
                          Role Access
                        </span>
                        <p className="mt-0.5 text-xs font-semibold text-[var(--dn-text-primary)]">
                          Owner · Team (3)
                        </p>
                      </div>
                      <div className="rounded-[var(--dn-radius-md)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] p-2.5">
                        <span className="font-mono text-[10px] text-[var(--dn-text-muted)]">
                          Modules Linked
                        </span>
                        <p className="mt-0.5 text-xs font-semibold text-[var(--dn-text-primary)]">
                          Tasks, Notes, Vault
                        </p>
                      </div>
                      <div className="rounded-[var(--dn-radius-md)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] p-2.5">
                        <span className="font-mono text-[10px] text-[var(--dn-text-muted)]">
                          Stack
                        </span>
                        <p className="mt-0.5 text-xs font-semibold text-[var(--dn-text-primary)]">
                          Node · React · Mongo
                        </p>
                      </div>
                    </motion.div>
                  )}
                </motion.div>
              </SpotlightCard>

              {/* Bento 2 (col-span-5): Task Workflow Transitions */}
              <SpotlightCard
                className="border border-[var(--dn-border-subtle)] p-6 lg:col-span-5"
                intensity={0.18}
                borderGlow={0.38}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold uppercase tracking-[0.06em] text-[var(--dn-text-muted)]">
                    Task Flow · Demo
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setDemoTaskStageIndex((i) => (i + 1) % TASK_FLOW_STATES.length)
                    }
                    className="inline-flex items-center gap-1 rounded-[var(--dn-radius-md)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-elevated)] px-2.5 py-1 font-mono text-[11px] font-medium text-[var(--dn-text-primary)] transition-colors hover:border-[var(--dn-brand-primary)]"
                  >
                    <span>Advance state</span>
                    <ChevronRight size={12} aria-hidden="true" />
                  </button>
                </div>

                <h4 className="mt-4 text-lg font-semibold text-[var(--dn-text-primary)]">
                  Move tasks cleanly across lifecycle states
                </h4>

                <div className="mt-5 space-y-3 rounded-[var(--dn-radius-lg)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] p-4">
                  <p className="text-xs font-medium text-[var(--dn-text-primary)]">
                    Sample Task: Validate RBAC invite link checks
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {TASK_FLOW_STATES.map((stateName, idx) => {
                      const active = idx === demoTaskStageIndex;
                      return (
                        <button
                          key={stateName}
                          type="button"
                          onClick={() => setDemoTaskStageIndex(idx)}
                          className={`relative rounded-[var(--dn-radius-md)] px-2.5 py-1 font-mono text-[11px] transition-colors ${
                            active
                              ? 'text-[var(--dn-brand-primary-fg)]'
                              : 'border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] text-[var(--dn-text-muted)] hover:text-[var(--dn-text-primary)]'
                          }`}
                        >
                          {active && (
                            <motion.span
                              layoutId="bento-task-stage-pill"
                              transition={DN_SPRING_SNAPPY}
                              aria-hidden="true"
                              className="absolute inset-0 -z-0 rounded-[var(--dn-radius-md)] bg-[var(--dn-brand-primary-btn)]"
                            />
                          )}
                          <span className="relative z-10">{stateName}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </SpotlightCard>

              {/* Bento 3 (col-span-5): Technical Markdown Note Reveal */}
              <SpotlightCard
                className="border border-[var(--dn-border-subtle)] p-6 lg:col-span-5"
                intensity={0.18}
                borderGlow={0.38}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold uppercase tracking-[0.06em] text-[var(--dn-text-muted)]">
                    Markdown Notes · Demo
                  </span>
                  <button
                    type="button"
                    onClick={() => setNoteRawMode((v) => !v)}
                    className="rounded-[var(--dn-radius-md)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-elevated)] px-2.5 py-1 font-mono text-[11px] font-medium text-[var(--dn-text-primary)] transition-colors hover:border-[var(--dn-brand-primary)]"
                  >
                    {noteRawMode ? 'Preview' : 'Markdown'}
                  </button>
                </div>

                <h4 className="mt-4 text-lg font-semibold text-[var(--dn-text-primary)]">
                  Keep architectural context readable
                </h4>

                <div className="mt-5 min-h-[112px] rounded-[var(--dn-radius-lg)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] p-3.5 text-xs">
                  {noteRawMode ? (
                    <pre className="overflow-x-auto font-mono text-[11px] leading-relaxed text-[var(--dn-text-secondary)]">
                      {`### Auth Guards\n- Owner: manage team & secrets\n- Editor: tasks & non-secret keys`}
                    </pre>
                  ) : (
                    <div className="space-y-1.5">
                      <p className="font-serif text-sm font-medium text-[var(--dn-text-primary)]">
                        Auth Guards
                      </p>
                      <p className="text-[var(--dn-text-secondary)]">
                        <strong>Owner</strong> manages team &amp; secrets; <strong>Editor</strong>{' '}
                        updates tasks and non-secret keys.
                      </p>
                    </div>
                  )}
                </div>
              </SpotlightCard>

              {/* Bento 4 (col-span-7): Repository Import Demonstration */}
              <SpotlightCard
                className="border border-[var(--dn-border-subtle)] p-6 lg:col-span-7"
                intensity={0.18}
                borderGlow={0.38}
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <GitBranch
                      size={15}
                      className="text-[var(--dn-brand-primary-text)]"
                      aria-hidden="true"
                    />
                    <span className="font-mono text-xs font-semibold uppercase tracking-[0.06em] text-[var(--dn-text-muted)]">
                      GitHub Repository Import · Demo
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {SAMPLE_REPOS.map((repo, idx) => (
                      <button
                        key={repo.slug}
                        type="button"
                        onClick={() => setSelectedRepoIndex(idx)}
                        className={`rounded-[var(--dn-radius-md)] border px-2 py-1 font-mono text-[10px] transition-colors ${
                          selectedRepoIndex === idx
                            ? 'border-[var(--dn-brand-primary)]/50 bg-[var(--dn-brand-primary-subtle)] text-[var(--dn-brand-primary-text)]'
                            : 'border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] text-[var(--dn-text-muted)]'
                        }`}
                      >
                        {repo.slug.split('/')[1]}
                      </button>
                    ))}
                  </div>
                </div>

                <h4 className="mt-4 text-lg font-semibold text-[var(--dn-text-primary)]">
                  Import repository metadata in one step
                </h4>

                <div className="mt-5 rounded-[var(--dn-radius-lg)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] p-4 font-mono text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-[var(--dn-text-primary)]">
                      {currentRepo.slug}
                    </span>
                    <div className="flex items-center gap-2 text-[10px] text-[var(--dn-text-muted)]">
                      <span>{currentRepo.branch}</span>
                      <span>&middot;</span>
                      <span>{currentRepo.language}</span>
                      <span>&middot;</span>
                      <span>{currentRepo.license}</span>
                    </div>
                  </div>
                  <p className="mt-2 font-sans text-xs leading-relaxed text-[var(--dn-text-secondary)]">
                    {currentRepo.readme}
                  </p>
                </div>
              </SpotlightCard>
            </AnimatedContent>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
