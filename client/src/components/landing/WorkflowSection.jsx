import { useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { CheckSquare, FileText, FolderPlus, Key } from 'lucide-react';
import { Github } from '../common/BrandIcons';
import AnimatedContent from '../reactbits/AnimatedContent';
import SplitText from '../reactbits/SplitText';
import { DN_EASE, DN_SPRING_SNAPPY } from '../motion';
import { usePrefersReducedMotion } from '../../hooks/useScrollReveal';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const WORKFLOW_STEPS = [
  {
    id: 'create',
    number: '01',
    title: 'Create Project',
    description:
      'Initialize a structured workspace with category, deadline, status, tech stack, and Owner/Editor/Viewer roles.',
    icon: FolderPlus,
    artifactLabel: 'Workspace Setup',
    artifactTitle: 'Project Created · Role Controls Active',
    artifactMeta: 'Server-enforced membership separates Owner controls from Editor and Viewer access.',
  },
  {
    id: 'github',
    number: '02',
    title: 'Connect GitHub',
    description:
      'Link a GitHub repository URL to pull live README documentation, commit history, branches, releases, and stack context.',
    icon: Github,
    artifactLabel: 'Repository Sync',
    artifactTitle: 'ABHISA888/DevNote -> Metadata Linked',
    artifactMeta: 'Sanitized README.md, primary language, and commit activity stay right inside the workspace.',
  },
  {
    id: 'tasks',
    number: '03',
    title: 'Manage Tasks',
    description:
      'Coordinate delivery across Todo, In Progress, Review, and Completed stages with multiple GitHub assignees per task.',
    icon: CheckSquare,
    artifactLabel: 'Execution Tracking',
    artifactTitle: 'Task Status Board + Multi-Assignee Profiles',
    artifactMeta: 'Real completion progress updates workspace overview metrics as tasks ship.',
  },
  {
    id: 'document',
    number: '04',
    title: 'Document Work',
    description:
      'Write project-scoped Markdown technical notes, architecture decisions, and runbooks alongside code and tasks.',
    icon: FileText,
    artifactLabel: 'Technical Knowledge',
    artifactTitle: 'Pinned Markdown ADRs & Code Notes',
    artifactMeta: 'Architecture rationale and operational commands remain searchable next to the repository.',
  },
  {
    id: 'context',
    number: '05',
    title: 'Preserve Context',
    description:
      'Store encrypted AES-256-GCM environment variables and resume immediately from Continue Working without losing state.',
    icon: Key,
    artifactLabel: 'Continuity & Vault',
    artifactTitle: 'Continue Working + Masked Env Vault',
    artifactMeta: 'Separated Development, Testing, and Production keys stay masked with explicit Owner-only reveal.',
  },
];

export default function WorkflowSection() {
  const sectionRef = useRef(null);
  const connectorRef = useRef(null);
  const manualLockUntilRef = useRef(0);
  const prefersReducedMotion = usePrefersReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);

  const selectStepManually = (index) => {
    manualLockUntilRef.current = Date.now() + 2500;
    setActiveIndex(index);
  };

  useGSAP(
    () => {
      const el = connectorRef.current;
      if (!el || prefersReducedMotion) return undefined;

      const tween = gsap.fromTo(
        el,
        { scaleX: 0, transformOrigin: 'left center' },
        {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 76%',
            end: 'top 34%',
            scrub: 0.35,
            onUpdate: (self) => {
              if (
                typeof window !== 'undefined' &&
                window.innerWidth >= 1024 &&
                Date.now() > manualLockUntilRef.current
              ) {
                const idx = Math.min(
                  WORKFLOW_STEPS.length - 1,
                  Math.max(0, Math.floor(self.progress * WORKFLOW_STEPS.length))
                );
                setActiveIndex(idx);
              }
            },
          },
        }
      );

      return () => {
        tween.scrollTrigger?.kill();
        tween.kill();
      };
    },
    { scope: sectionRef, dependencies: [prefersReducedMotion] }
  );

  const activeStep = WORKFLOW_STEPS[activeIndex] || WORKFLOW_STEPS[0];
  const ActiveIcon = activeStep.icon;

  return (
    <MotionConfig reducedMotion="user">
      <section
        ref={sectionRef}
        id="workflow"
        className="scroll-mt-16 border-b border-[var(--dn-border-subtle)] bg-[var(--dn-bg-canvas)] py-16 sm:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <AnimatedContent
            distance={24}
            duration={0.6}
            trigger="scroll"
            className="mx-auto max-w-2xl text-center"
          >
            <p className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-[var(--dn-brand-primary-text)]">
              Connected Workflow
            </p>
            <h2 className="mt-2.5 text-3xl font-semibold tracking-[-0.025em] text-[var(--dn-text-primary)] sm:text-4xl">
              <span className="sr-only">How DevNote fits your engineering loop</span>
              {prefersReducedMotion ? (
                <span aria-hidden="true">How DevNote fits your engineering loop</span>
              ) : (
                <SplitText
                  tag="span"
                  text="How DevNote fits your engineering loop"
                  splitType="words"
                  effect="blur"
                  delay={24}
                  duration={0.62}
                  trigger="view"
                  threshold={0.12}
                  rootMargin="0px"
                  textAlign="center"
                  ariaHidden
                  className="block"
                />
              )}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[var(--dn-text-secondary)]">
              Select any stage below to follow how code context, team roles, tasks, and environment configuration stay connected.
            </p>
          </AnimatedContent>

          {/* Connected Journey Bar */}
          <div className="relative mt-10">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-8 right-8 top-8 hidden h-px bg-[var(--dn-border-subtle)] lg:block"
            >
              <div
                ref={connectorRef}
                className="h-full w-full bg-[var(--dn-brand-primary)]/60"
              />
            </div>

            <div className="relative grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
              {WORKFLOW_STEPS.map((step, index) => {
                const isSelected = index === activeIndex;
                const Icon = step.icon;
                return (
                  <button
                    key={step.id}
                    type="button"
                    onClick={() => selectStepManually(index)}
                    aria-pressed={isSelected}
                    className={`relative rounded-[var(--dn-radius-xl)] border p-5 text-left transition-all duration-[var(--dn-duration-base)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)] ${
                      isSelected
                        ? 'border-[var(--dn-brand-primary)] bg-[var(--dn-bg-surface)] shadow-[var(--dn-shadow-sm)]'
                        : 'border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)]/70 hover:border-[var(--dn-border-default)] hover:bg-[var(--dn-bg-surface)]'
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="workflow-active-underline"
                        transition={DN_SPRING_SNAPPY}
                        aria-hidden="true"
                        className="absolute inset-x-4 top-0 h-[2px] rounded-b-full bg-[var(--dn-brand-primary)]"
                      />
                    )}

                    <div className="flex items-center justify-between border-b border-[var(--dn-border-subtle)] pb-3">
                      <span className="inline-flex h-7 w-7 items-center justify-center rounded-[var(--dn-radius-md)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] text-[var(--dn-brand-primary-text)]">
                        <Icon size={14} aria-hidden="true" />
                      </span>
                      <span className="font-mono text-xs font-semibold text-[var(--dn-brand-primary-text)]">
                        {step.number}
                      </span>
                    </div>

                    <h3 className="mt-4 text-sm font-semibold tracking-[-0.01em] text-[var(--dn-text-primary)] sm:text-base">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-[var(--dn-text-secondary)] sm:text-sm">
                      {step.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Synchronized Stage Connection Detail */}
          <div className="mt-6 rounded-[var(--dn-radius-xl)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)] p-5 shadow-[var(--dn-shadow-xs)] sm:p-6">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={activeStep.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.2, ease: DN_EASE }}
                className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"
              >
                <div className="flex items-start gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--dn-radius-lg)] border border-[var(--dn-brand-primary)]/35 bg-[var(--dn-brand-primary-subtle)] text-[var(--dn-brand-primary-text)]">
                    <ActiveIcon size={18} aria-hidden="true" />
                  </div>
                  <div>
                    <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--dn-brand-primary-text)]">
                      Stage {activeStep.number} · {activeStep.artifactLabel}
                    </p>
                    <h4 className="mt-1 text-base font-semibold text-[var(--dn-text-primary)]">
                      {activeStep.artifactTitle}
                    </h4>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--dn-text-secondary)]">
                      {activeStep.artifactMeta}
                    </p>
                  </div>
                </div>

                <span className="shrink-0 self-start rounded-[var(--dn-radius-sm)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] px-2.5 py-1 font-mono text-[10px] text-[var(--dn-text-muted)] sm:self-center">
                  Step {activeIndex + 1} of {WORKFLOW_STEPS.length}
                </span>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
