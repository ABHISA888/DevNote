import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckSquare,
  Command,
  Eye,
  EyeOff,
  FileText,
  FolderKanban,
  GitCommitHorizontal,
  Key,
  Lock,
  Pin,
  Sparkles,
  X,
} from 'lucide-react';
import { Github } from '../common/BrandIcons';
import { DevNoteLogo } from '../brand';
import { BlurText, Magnet, SpotlightCard } from '../reactbits';
import { DN_EASE, DN_SPRING_SNAPPY, modalBackdropVariants } from '../motion';
import { useTheme } from '../../context/ThemeContext';
import { usePrefersReducedMotion } from '../../hooks/useScrollReveal';

const WALKTHROUGH_STEPS = [
  {
    id: 'studio',
    number: '01',
    tag: 'Project Studio',
    title: 'Organize active builds without tab sprawl',
    description:
      'Jump straight back into recent projects from Continue Working, switch between Grid and List layouts, and navigate anywhere in milliseconds using Ctrl+K / Cmd+K.',
    bullets: [
      'Separate Owner, Editor, and Viewer roles per workspace',
      'Pin priority projects and filter by status or stack',
    ],
    icon: FolderKanban,
  },
  {
    id: 'github',
    number: '02',
    tag: 'GitHub Integration',
    title: 'Keep upstream repository context beside work',
    description:
      'Attach a GitHub repository URL during project setup to bring repository metadata, commit history, stack tags, and sanitized README.md documentation inside DevNote.',
    bullets: [
      'Inspect branches, stars, issues, and license data',
      'Read formatted README guides alongside latest commits',
    ],
    icon: Github,
  },
  {
    id: 'tasks-notes',
    number: '03',
    tag: 'Tasks & Markdown Notes',
    title: 'Connect engineering tasks with technical rationale',
    description:
      'Move deliverables cleanly through Todo, In Progress, Review, and Completed with multiple GitHub collaborator assignees alongside pinned Markdown notes.',
    bullets: [
      'Multi-assignee attribution preserves collaboration history',
      'Real completion ratios drive workspace progress rings',
    ],
    icon: CheckSquare,
  },
  {
    id: 'vault',
    number: '04',
    tag: 'Encrypted Env Vault',
    title: 'Protect secrets while keeping non-secret config clear',
    description:
      'Segregate Development, Testing, and Production keys. Secret values are encrypted with AES-256-GCM at rest, masked by default, and explicitly revealed by project Owners.',
    bullets: [
      'Editors update non-secret keys without seeing sensitive credentials',
      'Explicit Owner reveals carry strict Cache-Control: no-store headers',
    ],
    icon: Key,
  },
];

const DEMO_TASK_STAGES = ['Todo', 'In Progress', 'Review', 'Completed'];

const SLIDE_VARIANTS = {
  enter: (direction) => ({
    opacity: 0,
    x: direction >= 0 ? 18 : -18,
  }),
  center: {
    opacity: 1,
    x: 0,
  },
  exit: (direction) => ({
    opacity: 0,
    x: direction >= 0 ? -18 : 18,
  }),
};

function StudioInteractiveCard({ selectedRole, onSelectRole }) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--dn-border-subtle)] pb-3">
        <div className="flex items-center gap-2">
          <Pin size={13} className="text-[var(--dn-brand-primary-text)]" aria-hidden="true" />
          <span className="font-mono text-xs font-semibold text-[var(--dn-text-primary)]">
            core-workspace (Sample)
          </span>
        </div>
        <span className="inline-flex items-center gap-1 rounded-[var(--dn-radius-sm)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] px-2 py-0.5 font-mono text-[10px] text-[var(--dn-text-muted)]">
          <Command size={10} aria-hidden="true" />K Command Palette
        </span>
      </div>

      <div>
        <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--dn-text-muted)]">
          Inspect Role Permissions
        </p>
        <div className="grid grid-cols-3 gap-1.5 rounded-[var(--dn-radius-md)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] p-1">
          {['Owner', 'Editor', 'Viewer'].map((role) => {
            const active = selectedRole === role;
            return (
              <button
                key={role}
                type="button"
                aria-pressed={active}
                onClick={() => onSelectRole(role)}
                className={`relative rounded-[var(--dn-radius-sm)] px-2 py-1.5 font-mono text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)] ${
                  active
                    ? 'text-[var(--dn-brand-primary-fg)]'
                    : 'text-[var(--dn-text-secondary)] hover:text-[var(--dn-text-primary)]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="onboarding-role-pill"
                    transition={DN_SPRING_SNAPPY}
                    aria-hidden="true"
                    className="absolute inset-0 rounded-[var(--dn-radius-sm)] bg-[var(--dn-brand-primary-btn)]"
                  />
                )}
                <span className="relative z-10">{role}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="rounded-[var(--dn-radius-lg)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] p-3.5 text-xs">
        <p className="font-semibold text-[var(--dn-text-primary)]">
          {selectedRole} access capabilities:
        </p>
        <p className="mt-1 leading-relaxed text-[var(--dn-text-secondary)]">
          {selectedRole === 'Owner'
            ? 'Full workspace control: manage projects, team invites, tasks, notes, and explicit secret reveals.'
            : selectedRole === 'Editor'
            ? 'Create and update tasks, Markdown notes, and non-secret keys without access to Owner secrets.'
            : 'Read authorized project context, tasks, notes, and non-secret environment configuration.'}
        </p>
      </div>
    </div>
  );
}

function GithubPreviewCard({ activeTab, onSelectTab }) {
  return (
    <div className="space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--dn-border-subtle)] pb-3">
        <div className="flex items-center gap-2 font-mono text-xs font-semibold text-[var(--dn-text-primary)]">
          <Github size={14} className="text-[var(--dn-brand-primary-text)]" aria-hidden="true" />
          <span>sample-org / api-service</span>
        </div>

        <div className="inline-flex items-center rounded-[var(--dn-radius-md)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] p-0.5 font-mono text-[10px]">
          {[
            { id: 'readme', label: 'README' },
            { id: 'commits', label: 'Commits' },
          ].map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                aria-pressed={active}
                onClick={() => onSelectTab(tab.id)}
                className={`relative rounded-[var(--dn-radius-sm)] px-2.5 py-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)] ${
                  active
                    ? 'text-[var(--dn-brand-primary-fg)]'
                    : 'text-[var(--dn-text-muted)] hover:text-[var(--dn-text-primary)]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="onboarding-github-pill"
                    transition={DN_SPRING_SNAPPY}
                    aria-hidden="true"
                    className="absolute inset-0 rounded-[var(--dn-radius-sm)] bg-[var(--dn-brand-primary-btn)]"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-1.5 font-mono sm:gap-2">
        {[
          { label: 'Language', value: 'JS · Node' },
          { label: 'Branch', value: 'main' },
          { label: 'License', value: 'MIT' },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-[var(--dn-radius-md)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] p-2 sm:p-2.5"
          >
            <p className="text-[10px] text-[var(--dn-text-muted)]">{item.label}</p>
            <p className="mt-0.5 truncate text-xs font-semibold text-[var(--dn-text-primary)]">
              {item.value}
            </p>
          </div>
        ))}
      </div>

      <div className="min-h-[86px] rounded-[var(--dn-radius-lg)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] p-3 text-xs text-[var(--dn-text-secondary)]">
        {activeTab === 'readme' ? (
          <>
            <p className="font-mono text-[10px] uppercase tracking-[0.06em] text-[var(--dn-brand-primary-text)]">
              README.md · Sanitized Preview (Sample)
            </p>
            <p className="mt-1.5 leading-relaxed">
              Repository architecture documentation, headings, and fenced code blocks render cleanly inside each DevNote workspace.
            </p>
          </>
        ) : (
          <div className="space-y-2 font-mono text-[11px]">
            <div className="flex items-center justify-between gap-2 text-[var(--dn-text-primary)]">
              <span className="inline-flex items-center gap-1.5 truncate">
                <GitCommitHorizontal size={12} className="shrink-0 text-[var(--dn-brand-primary-text)]" aria-hidden="true" />
                <span className="truncate">chore: harden workspace auth middleware</span>
              </span>
              <span className="shrink-0 text-[10px] text-[var(--dn-text-muted)]">main</span>
            </div>
            <div className="flex items-center justify-between gap-2 text-[var(--dn-text-secondary)]">
              <span className="inline-flex items-center gap-1.5 truncate">
                <GitCommitHorizontal size={12} className="shrink-0 text-[var(--dn-brand-primary-text)]" aria-hidden="true" />
                <span className="truncate">feat: encrypt project env secrets at rest</span>
              </span>
              <span className="shrink-0 text-[10px] text-[var(--dn-text-muted)]">sample</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function TasksNotesPreviewCard({ taskStageIndex, onSelectTaskStage }) {
  return (
    <div className="space-y-4">
      <div className="rounded-[var(--dn-radius-lg)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] p-3.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-[var(--dn-text-primary)]">
            Implement multi-assignee sync
          </span>
          <span className="font-mono text-[10px] text-[var(--dn-text-muted)]">AB &middot; DH</span>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {DEMO_TASK_STAGES.map((stage, idx) => {
            const active = idx === taskStageIndex;
            return (
              <button
                key={stage}
                type="button"
                aria-pressed={active}
                onClick={() => onSelectTaskStage(idx)}
                className={`relative rounded-[var(--dn-radius-sm)] px-2.5 py-1 font-mono text-[10px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)] ${
                  active
                    ? 'text-[var(--dn-brand-primary-fg)]'
                    : 'border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] text-[var(--dn-text-muted)] hover:text-[var(--dn-text-primary)]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="onboarding-task-pill"
                    transition={DN_SPRING_SNAPPY}
                    aria-hidden="true"
                    className="absolute inset-0 rounded-[var(--dn-radius-sm)] bg-[var(--dn-brand-primary-btn)]"
                  />
                )}
                <span className="relative z-10">{stage}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="rounded-[var(--dn-radius-lg)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] p-3.5">
        <div className="flex items-center gap-2 font-mono text-[10px] text-[var(--dn-brand-primary-text)]">
          <FileText size={12} aria-hidden="true" />
          <span>architecture-notes.md (Sample)</span>
        </div>
        <p className="mt-1.5 text-xs leading-relaxed text-[var(--dn-text-secondary)]">
          Every Markdown note stays scoped to its project workspace so onboarding and release notes remain close to the code.
        </p>
      </div>
    </div>
  );
}

function VaultPreviewCard({ revealed, onToggleReveal }) {
  return (
    <div className="space-y-3 font-mono text-xs">
      <div className="flex items-center justify-between border-b border-[var(--dn-border-subtle)] pb-2.5">
        <div className="flex items-center gap-1.5 text-[var(--dn-text-primary)]">
          <Lock size={12} className="text-[var(--dn-brand-primary-text)]" aria-hidden="true" />
          <span className="font-semibold">Production &middot; Vault Demo</span>
        </div>
        <span className="text-[10px] text-[var(--dn-brand-primary-text)]">AES-256-GCM</span>
      </div>

      <div className="flex items-center justify-between gap-2 rounded-[var(--dn-radius-md)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] p-3">
        <div className="min-w-0">
          <p className="font-semibold text-[var(--dn-text-primary)]">API_SECRET_DEMO</p>
          <p className="mt-0.5 truncate text-[10px] text-[var(--dn-text-secondary)]">
            {revealed ? 'sample-owner-revealed-value-only' : '••••••••••••••••••••••••'}
          </p>
        </div>
        <button
          type="button"
          onClick={onToggleReveal}
          className="inline-flex shrink-0 items-center gap-1 rounded-[var(--dn-radius-sm)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)] px-2.5 py-1 text-[10px] font-medium text-[var(--dn-text-primary)] transition-colors hover:border-[var(--dn-brand-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
        >
          {revealed ? (
            <>
              <EyeOff size={11} aria-hidden="true" />
              <span>Mask</span>
            </>
          ) : (
            <>
              <Eye size={11} aria-hidden="true" />
              <span>Owner Reveal</span>
            </>
          )}
        </button>
      </div>

      <div className="flex items-center justify-between rounded-[var(--dn-radius-md)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] p-3">
        <div>
          <p className="font-semibold text-[var(--dn-text-primary)]">NODE_ENV</p>
          <p className="mt-0.5 text-[10px] text-[var(--dn-text-secondary)]">production</p>
        </div>
        <span className="rounded-[var(--dn-radius-sm)] bg-[var(--dn-bg-surface)] px-2 py-0.5 text-[10px] text-[var(--dn-text-muted)]">
          Non-secret
        </span>
      </div>
    </div>
  );
}

/**
 * WelcomeOnboarding — First-run interactive product welcome & walkthrough
 * for authenticated DevNote users using Midnight Studio tokens.
 */
export default function WelcomeOnboarding({
  isOpen,
  userName,
  onSkip,
  onComplete,
  onCreateFirstProject,
}) {
  const { resolvedTheme } = useTheme();
  const prefersReducedMotion = usePrefersReducedMotion();
  const dialogRef = useRef(null);
  const primaryButtonRef = useRef(null);
  const previousFocusRef = useRef(null);

  // step === -1 is the animated Welcome screen; 0..3 are interactive walkthrough steps
  const [stepIndex, setStepIndex] = useState(-1);
  const [direction, setDirection] = useState(1);
  const [selectedRole, setSelectedRole] = useState('Owner');
  const [githubTab, setGithubTab] = useState('readme');
  const [taskStageIndex, setTaskStageIndex] = useState(1);
  const [vaultRevealed, setVaultRevealed] = useState(false);

  const firstName = useMemo(() => {
    if (!userName || typeof userName !== 'string') return '';
    return userName.trim().split(/\s+/)[0] || '';
  }, [userName]);

  const jumpToStep = useCallback((nextIndex) => {
    setStepIndex((prev) => {
      setDirection(nextIndex >= prev ? 1 : -1);
      return nextIndex;
    });
  }, []);

  const handleNext = useCallback(() => {
    if (stepIndex < WALKTHROUGH_STEPS.length - 1) {
      setDirection(1);
      setStepIndex((prev) => prev + 1);
    } else {
      onComplete?.();
    }
  }, [stepIndex, onComplete]);

  const handleBack = useCallback(() => {
    setDirection(-1);
    setStepIndex((prev) => Math.max(-1, prev - 1));
  }, []);

  // Reset to Welcome screen and manage focus capture/restoration on open/close
  useEffect(() => {
    if (isOpen) {
      setStepIndex(-1);
      setDirection(1);
      setVaultRevealed(false);
      previousFocusRef.current = document.activeElement;
      const raf = window.requestAnimationFrame(() => {
        primaryButtonRef.current?.focus();
      });
      return () => window.cancelAnimationFrame(raf);
    }

    if (previousFocusRef.current && typeof previousFocusRef.current.focus === 'function') {
      previousFocusRef.current.focus();
      previousFocusRef.current = null;
    }
    return undefined;
  }, [isOpen]);

  // Keep focus anchored inside dialog across AnimatePresence step swaps
  useEffect(() => {
    if (!isOpen || !dialogRef.current) return undefined;
    const timer = window.setTimeout(() => {
      if (dialogRef.current && !dialogRef.current.contains(document.activeElement)) {
        dialogRef.current.focus({ preventScroll: true });
      }
    }, 60);
    return () => window.clearTimeout(timer);
  }, [isOpen, stepIndex]);

  // Accessible Escape, Arrow navigation, and Tab containment inside dialog
  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (e) => {
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.key === 'Escape') {
        e.preventDefault();
        onSkip?.();
        return;
      }

      if (e.key === 'ArrowRight' && stepIndex < WALKTHROUGH_STEPS.length - 1) {
        e.preventDefault();
        handleNext();
        return;
      }

      if (e.key === 'ArrowLeft' && stepIndex > -1) {
        e.preventDefault();
        handleBack();
        return;
      }

      if (e.key === 'Tab' && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll(
            'button:not([disabled]), [href], input:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        );
        if (focusables.length === 0) return;
        const firstEl = focusables[0];
        const lastEl = focusables[focusables.length - 1];

        if (!dialogRef.current.contains(document.activeElement)) {
          e.preventDefault();
          (e.shiftKey ? lastEl : firstEl).focus();
        } else if (e.shiftKey && document.activeElement === firstEl) {
          e.preventDefault();
          lastEl.focus();
        } else if (!e.shiftKey && document.activeElement === lastEl) {
          e.preventDefault();
          firstEl.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, stepIndex, onSkip, handleNext, handleBack]);

  const activeStep = stepIndex >= 0 ? WALKTHROUGH_STEPS[stepIndex] : null;
  const ActiveStepIcon = activeStep?.icon;
  const isLastStep = stepIndex === WALKTHROUGH_STEPS.length - 1;

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="devnote-welcome-onboarding"
            role="dialog"
            aria-modal="true"
            aria-labelledby="onboarding-title"
            variants={modalBackdropVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-[var(--dn-bg-canvas)]/95 px-4 py-5 backdrop-blur-md sm:items-center sm:px-6 sm:py-10"
          >
            {/* Subtle Midnight Studio violet/cyan radial aura */}
            <div
              aria-hidden="true"
              className="pointer-events-none fixed inset-0"
              style={{
                background:
                  resolvedTheme === 'light'
                    ? 'radial-gradient(ellipse 72% 56% at 50% 15%, rgba(103, 65, 217, 0.09) 0%, rgba(185, 164, 255, 0.07) 45%, transparent 74%)'
                    : 'radial-gradient(ellipse 72% 56% at 50% 15%, rgba(139, 92, 246, 0.18) 0%, rgba(103, 232, 249, 0.05) 45%, transparent 75%)',
              }}
            />

            <motion.div
              ref={dialogRef}
              tabIndex={-1}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.985 }}
              transition={{ duration: 0.28, ease: DN_EASE }}
              className="relative z-10 w-full max-w-4xl overflow-hidden rounded-[var(--dn-radius-xl)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)] shadow-[var(--dn-shadow-md)] outline-none"
            >
              {/* Subtle top hairline accent */}
              <div
                aria-hidden="true"
                className="pointer-events-none h-px w-full bg-gradient-to-r from-transparent via-[var(--dn-brand-primary)]/70 to-transparent"
              />

              {/* Top Utility Bar */}
              <div className="flex items-center justify-between gap-3 border-b border-[var(--dn-border-subtle)] px-5 py-3.5 sm:px-7">
                <DevNoteLogo size="sm" animated={false} />

                <div className="flex items-center gap-3">
                  {/* Responsive Progress Indicators (compact on mobile, pill track on tablet/desktop) */}
                  <div className="flex items-center gap-1.5" aria-label="Onboarding progress">
                    {[-1, 0, 1, 2, 3].map((idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => jumpToStep(idx)}
                        aria-label={
                          idx === -1
                            ? 'Welcome screen'
                            : `Walkthrough step ${idx + 1}: ${WALKTHROUGH_STEPS[idx].tag}`
                        }
                        className={`h-1.5 rounded-full transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)] ${
                          idx === stepIndex
                            ? 'w-5 bg-[var(--dn-brand-primary)] sm:w-6'
                            : idx < stepIndex
                            ? 'w-2 bg-[var(--dn-brand-primary)]/45 sm:w-2.5'
                            : 'w-1.5 bg-[var(--dn-border-default)] hover:bg-[var(--dn-border-strong)] sm:w-2'
                        }`}
                      />
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={onSkip}
                    className="inline-flex items-center gap-1 rounded-[var(--dn-radius-md)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] px-2.5 py-1 font-mono text-[11px] font-medium text-[var(--dn-text-secondary)] transition-colors hover:border-[var(--dn-border-default)] hover:text-[var(--dn-text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
                  >
                    <span>Skip</span>
                    <X size={12} aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* Body Area */}
              <div className="p-5 sm:p-8 lg:p-10">
                <AnimatePresence mode="wait" custom={direction} initial={false}>
                  {stepIndex === -1 ? (
                    <motion.div
                      key="welcome-hero"
                      custom={direction}
                      variants={SLIDE_VARIANTS}
                      initial={prefersReducedMotion ? false : 'enter'}
                      animate="center"
                      exit={prefersReducedMotion ? { opacity: 0 } : 'exit'}
                      transition={{ duration: 0.24, ease: DN_EASE }}
                      className="mx-auto max-w-2xl py-2 text-center sm:py-4"
                    >
                      <div className="mb-5 flex justify-center">
                        <DevNoteLogo
                          size="lg"
                          markSize={56}
                          layout="stacked"
                          animated={!prefersReducedMotion}
                          reducedMotion={prefersReducedMotion}
                          showWordmark={false}
                        />
                      </div>

                      <div className="inline-flex items-center gap-1.5 rounded-[var(--dn-radius-pill)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] px-3 py-1 font-mono text-[11px] text-[var(--dn-brand-primary-text)]">
                        <Sparkles size={11} aria-hidden="true" />
                        <span>First-Run Workspace Guide</span>
                      </div>

                      <h1
                        id="onboarding-title"
                        className="mt-5 flex flex-wrap items-baseline justify-center gap-x-2 text-center text-3xl font-semibold tracking-[-0.03em] text-[var(--dn-text-primary)] sm:text-4xl lg:text-[2.75rem]"
                      >
                        <BlurText
                          as="span"
                          text={firstName ? 'Welcome to DevNote,' : 'Welcome to'}
                          delay={50}
                          stepDuration={0.28}
                          animateBy="words"
                          className="justify-center"
                        />
                        <span className="font-serif font-medium italic text-[var(--dn-brand-primary-text)]">
                          {firstName ? `${firstName}.` : 'DevNote.'}
                        </span>
                      </h1>

                      <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[var(--dn-text-secondary)] sm:text-base">
                        Your developer workspace brings active repositories, multi-assignee tasks, Markdown technical notes, and encrypted environment variables into one structured command center.
                      </p>

                      {/* Grounded capability highlights (factual platform features only) */}
                      <div className="mt-7 grid grid-cols-1 gap-2.5 text-left sm:grid-cols-3">
                        {[
                          { label: 'Role-Based Access', meta: 'Owner · Editor · Viewer' },
                          { label: 'Encrypted Vault', meta: 'AES-256-GCM Secret Masking' },
                          { label: 'Quick Command', meta: 'Press Ctrl+K / Cmd+K' },
                        ].map((item) => (
                          <div
                            key={item.label}
                            className="rounded-[var(--dn-radius-lg)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)]/70 p-3"
                          >
                            <p className="text-xs font-semibold text-[var(--dn-text-primary)]">
                              {item.label}
                            </p>
                            <p className="mt-0.5 font-mono text-[10px] text-[var(--dn-text-muted)]">
                              {item.meta}
                            </p>
                          </div>
                        ))}
                      </div>

                      <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                        <Magnet
                          padding={32}
                          magnetStrength={4}
                          maxOffset={3}
                          disabled={prefersReducedMotion}
                          wrapperClassName="w-full sm:w-auto"
                        >
                          <button
                            ref={primaryButtonRef}
                            type="button"
                            onClick={handleNext}
                            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-[var(--dn-radius-lg)] bg-[var(--dn-brand-primary-btn)] px-6 text-sm font-medium text-[var(--dn-brand-primary-fg)] transition-colors hover:bg-[var(--dn-brand-primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--dn-bg-surface)] sm:w-auto"
                          >
                            <span>Get Started</span>
                            <ArrowRight size={15} aria-hidden="true" />
                          </button>
                        </Magnet>

                        <button
                          type="button"
                          onClick={onSkip}
                          className="inline-flex h-11 w-full items-center justify-center rounded-[var(--dn-radius-lg)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-elevated)] px-5 text-sm font-medium text-[var(--dn-text-primary)] transition-colors hover:border-[var(--dn-border-strong)] hover:bg-[var(--dn-bg-subtle)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)] sm:w-auto"
                        >
                          Skip to Dashboard
                        </button>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key={activeStep.id}
                      custom={direction}
                      variants={SLIDE_VARIANTS}
                      initial={prefersReducedMotion ? false : 'enter'}
                      animate="center"
                      exit={prefersReducedMotion ? { opacity: 0 } : 'exit'}
                      transition={{ duration: 0.22, ease: DN_EASE }}
                    >
                      <div className="grid items-center gap-7 md:grid-cols-12 md:gap-8">
                        {/* Left Copy Column */}
                        <div className="md:col-span-6">
                          <div className="flex items-center gap-2.5">
                            <span className="flex h-8 w-8 items-center justify-center rounded-[var(--dn-radius-md)] border border-[var(--dn-brand-primary)]/35 bg-[var(--dn-brand-primary-subtle)] text-[var(--dn-brand-primary-text)]">
                              <ActiveStepIcon size={15} aria-hidden="true" />
                            </span>
                            <span className="font-mono text-xs font-semibold uppercase tracking-[0.08em] text-[var(--dn-brand-primary-text)]">
                              {activeStep.number} &middot; {activeStep.tag}
                            </span>
                          </div>

                          <h2
                            id="onboarding-title"
                            className="mt-4 text-2xl font-semibold tracking-[-0.025em] text-[var(--dn-text-primary)] sm:text-[1.75rem]"
                          >
                            {activeStep.title}
                          </h2>

                          <p className="mt-3 text-sm leading-relaxed text-[var(--dn-text-secondary)]">
                            {activeStep.description}
                          </p>

                          <ul className="mt-5 space-y-2.5 border-t border-[var(--dn-border-subtle)] pt-4">
                            {activeStep.bullets.map((bullet) => (
                              <li
                                key={bullet}
                                className="flex items-start gap-2.5 text-xs text-[var(--dn-text-secondary)]"
                              >
                                <span
                                  aria-hidden="true"
                                  className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[var(--dn-brand-primary-subtle)] text-[var(--dn-brand-primary-text)]"
                                >
                                  <Check size={10} strokeWidth={2.5} />
                                </span>
                                <span>{bullet}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* Right Interactive Walkthrough Card */}
                        <div className="md:col-span-6">
                          <SpotlightCard
                            className="border border-[var(--dn-border-default)] p-4 sm:p-5"
                            intensity={0.18}
                            borderGlow={0.38}
                          >
                            <div className="mb-3 flex items-center justify-between font-mono text-[10px] text-[var(--dn-text-muted)]">
                              <span>Interactive Walkthrough</span>
                              <span>
                                Step {stepIndex + 1} / {WALKTHROUGH_STEPS.length}
                              </span>
                            </div>

                            {activeStep.id === 'studio' && (
                              <StudioInteractiveCard
                                selectedRole={selectedRole}
                                onSelectRole={setSelectedRole}
                              />
                            )}
                            {activeStep.id === 'github' && (
                              <GithubPreviewCard
                                activeTab={githubTab}
                                onSelectTab={setGithubTab}
                              />
                            )}
                            {activeStep.id === 'tasks-notes' && (
                              <TasksNotesPreviewCard
                                taskStageIndex={taskStageIndex}
                                onSelectTaskStage={setTaskStageIndex}
                              />
                            )}
                            {activeStep.id === 'vault' && (
                              <VaultPreviewCard
                                revealed={vaultRevealed}
                                onToggleReveal={() => setVaultRevealed((v) => !v)}
                              />
                            )}
                          </SpotlightCard>
                        </div>
                      </div>

                      {/* Walkthrough Controls Footer */}
                      <div className="mt-8 flex flex-col-reverse items-stretch justify-between gap-3 border-t border-[var(--dn-border-subtle)] pt-5 sm:flex-row sm:items-center">
                        <div className="flex items-center justify-between gap-3 sm:justify-start">
                          <button
                            type="button"
                            onClick={handleBack}
                            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-[var(--dn-radius-md)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-elevated)] px-4 text-xs font-medium text-[var(--dn-text-primary)] transition-colors hover:border-[var(--dn-border-strong)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
                          >
                            <ArrowLeft size={14} aria-hidden="true" />
                            <span>Back</span>
                          </button>

                          <button
                            type="button"
                            onClick={onSkip}
                            className="px-2 py-1 text-xs font-medium text-[var(--dn-text-muted)] transition-colors hover:text-[var(--dn-text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
                          >
                            Skip tour
                          </button>
                        </div>

                        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                          {isLastStep ? (
                            <>
                              <button
                                type="button"
                                onClick={onComplete}
                                className="inline-flex h-10 items-center justify-center rounded-[var(--dn-radius-md)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-elevated)] px-4 text-xs font-medium text-[var(--dn-text-primary)] transition-colors hover:border-[var(--dn-border-strong)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
                              >
                                Enter Dashboard
                              </button>
                              <button
                                ref={primaryButtonRef}
                                type="button"
                                onClick={onCreateFirstProject}
                                className="inline-flex h-10 items-center justify-center gap-2 rounded-[var(--dn-radius-md)] bg-[var(--dn-brand-primary-btn)] px-5 text-xs font-semibold text-[var(--dn-brand-primary-fg)] transition-colors hover:bg-[var(--dn-brand-primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
                              >
                                <span>Get Started &middot; Create Project</span>
                                <ArrowRight size={14} aria-hidden="true" />
                              </button>
                            </>
                          ) : (
                            <button
                              ref={primaryButtonRef}
                              type="button"
                              onClick={handleNext}
                              className="inline-flex h-10 items-center justify-center gap-2 rounded-[var(--dn-radius-md)] bg-[var(--dn-brand-primary-btn)] px-5 text-xs font-semibold text-[var(--dn-brand-primary-fg)] transition-colors hover:bg-[var(--dn-brand-primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
                            >
                              <span>Continue</span>
                              <ArrowRight size={14} aria-hidden="true" />
                            </button>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
