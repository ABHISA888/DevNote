import { useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { CheckSquare, FolderGit2, Key, Shield } from 'lucide-react';
import AnimatedContent from '../reactbits/AnimatedContent';
import { DN_EASE, DN_SPRING_SNAPPY } from '../motion';
import { usePrefersReducedMotion } from '../../hooks/useScrollReveal';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const WORKFLOW_STEPS = [
  {
    id: 'create',
    number: '01',
    title: 'Create or Import Project',
    description:
      'Start a workspace from scratch or import a GitHub repository URL to pull README documentation, stack details, and repository metadata.',
    icon: FolderGit2,
    artifactLabel: 'Repository Intake',
    artifactTitle: 'ABHISA888/DevNote -> Workspace Initialized',
    artifactMeta: 'Populates README.md, tech stack chips, branches, and repository contributors.',
  },
  {
    id: 'organize',
    number: '02',
    title: 'Organize Context & Roles',
    description:
      'Invite collaborators via Owner-managed workspace links and assign explicit Owner, Editor, or Viewer permissions.',
    icon: Shield,
    artifactLabel: 'Access Governance',
    artifactTitle: 'Owner > Editor > Viewer Role Matrix',
    artifactMeta: 'Server-enforced membership checks isolate every private project, task, note, and secret.',
  },
  {
    id: 'execute',
    number: '03',
    title: 'Manage Tasks & Notes',
    description:
      'Track Todo, In Progress, Review, and Completed tasks with multiple GitHub assignees alongside Markdown technical notes.',
    icon: CheckSquare,
    artifactLabel: 'Delivery & Documentation',
    artifactTitle: 'Multi-Assignee Tasks + Project Markdown',
    artifactMeta: 'Update task progress, due dates, and architectural notes without leaving the workspace.',
  },
  {
    id: 'resume',
    number: '04',
    title: 'Resume With Context Intact',
    description:
      'Jump straight back into your active build from the Continue Working panel with tasks, deadlines, and encrypted env config ready.',
    icon: Key,
    artifactLabel: 'Immediate Continuity',
    artifactTitle: 'Command Center -> Active Workspace',
    artifactMeta: 'Separated Development, Testing, and Production variables stay ready and Owner-protected.',
  },
];

export default function WorkflowSection() {
  const sectionRef = useRef(null);
  const connectorRef = useRef(null);
  const prefersReducedMotion = usePrefersReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);

  useGSAP(
    () => {
      const el = connectorRef.current;
      if (!el || prefersReducedMotion) return undefined;

      const tween = gsap.fromTo(
        el,
        { scaleX: 0, transformOrigin: 'left center' },
        {
          scaleX: 1,
          duration: 0.9,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 70%',
            once: true,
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
        className="border-b border-[var(--dn-border-subtle)] bg-[var(--dn-bg-canvas)] py-20 sm:py-24"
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
              How DevNote fits your engineering loop
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[var(--dn-text-secondary)]">
              Select any stage below to follow how code context, team roles, tasks, and environment configuration stay connected.
            </p>
          </AnimatedContent>

          {/* Connected Journey Bar */}
          <div className="relative mt-14">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-8 right-8 top-8 hidden h-px bg-[var(--dn-border-subtle)] lg:block"
            >
              <div
                ref={connectorRef}
                className="h-full w-full bg-[var(--dn-brand-primary)]/60"
              />
            </div>

            <div className="relative grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {WORKFLOW_STEPS.map((step, index) => {
                const isSelected = index === activeIndex;
                const Icon = step.icon;
                return (
                  <button
                    key={step.id}
                    type="button"
                    onClick={() => setActiveIndex(index)}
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
