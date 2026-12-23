import { useEffect, useRef, useState } from 'react';
import { FolderKanban, FileText, CheckSquare, Key } from 'lucide-react';
import { Github } from '../common/BrandIcons';
import WorkspacePreview from './WorkspacePreview';
import { useScrollReveal } from '../../hooks/useScrollReveal';

const STORY_CHAPTERS = [
  {
    id: 'organization',
    previewTab: 'overview',
    number: '01',
    icon: FolderKanban,
    title: 'Project Organization',
    summary:
      'Structure every codebase with dedicated categories, deadlines, tech stacks, pinning, favorites, and role-based access.',
    details: [
      'Separate Owner, Editor, and Viewer workspace permissions',
      'Pin active repositories and organize delivery timelines',
    ],
  },
  {
    id: 'github',
    previewTab: 'overview',
    number: '02',
    icon: Github,
    title: 'GitHub Repository Integration',
    summary:
      'Import repository metadata directly from GitHub so README documentation, commits, releases, and contributors stay beside your work.',
    details: [
      'Auto-import README.md, primary language, and license details',
      'Inspect latest commits, releases, and contributor profiles',
    ],
  },
  {
    id: 'notes',
    previewTab: 'notes',
    number: '03',
    icon: FileText,
    title: 'Developer Notes',
    summary:
      'Capture architecture decisions, setup steps, and engineering notes in Markdown right inside each project workspace.',
    details: [
      'Project-scoped Markdown notes with pinning and tags',
      'Keep technical context linked directly to the repository',
    ],
  },
  {
    id: 'tasks',
    previewTab: 'tasks',
    number: '04',
    icon: CheckSquare,
    title: 'Task Collaboration',
    summary:
      'Coordinate delivery with Todo, In Progress, Review, and Completed workflows and assign multiple GitHub collaborators per task.',
    details: [
      'Track priorities, due dates, and completion progress',
      'Assign multiple GitHub profiles cleanly across tasks',
    ],
  },
  {
    id: 'environment',
    previewTab: 'env',
    number: '05',
    icon: Key,
    title: 'Environment Configuration Management',
    summary:
      'Organize Development, Testing, and Production variables with AES-256-GCM secret encryption and Owner-only reveal.',
    details: [
      'Secret values stay masked in list and mutation responses',
      'Owners explicitly reveal secrets with audit logging',
    ],
  },
];

function StoryChapterCard({ chapter, isActive, onActivate, index }) {
  const { ref, isVisible } = useScrollReveal({ threshold: 0.2 });
  const cardRef = useRef(null);
  const Icon = chapter.icon;

  const setRefs = (el) => {
    ref.current = el;
    cardRef.current = el;
  };

  useEffect(() => {
    const el = cardRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            onActivate(chapter.id);
          }
        }
      },
      { rootMargin: '-38% 0px -45% 0px', threshold: 0.05 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [chapter.id, onActivate]);

  return (
    <article
      ref={setRefs}
      data-visible={isVisible ? 'true' : 'false'}
      style={{ '--dn-delay': `${Math.min(index * 50, 200)}ms` }}
      onClick={() => onActivate(chapter.id)}
      className={`dn-reveal cursor-pointer rounded-[var(--dn-radius-xl)] border p-6 transition-colors duration-[var(--dn-duration-base)] ${
        isActive
          ? 'border-[var(--dn-brand-primary)] bg-[var(--dn-bg-surface)] shadow-[var(--dn-shadow-sm)]'
          : 'border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] hover:border-[var(--dn-border-default)]'
      }`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--dn-radius-lg)] border ${
              isActive
                ? 'border-[var(--dn-brand-primary)] bg-[var(--dn-brand-primary-subtle)] text-[var(--dn-brand-primary)]'
                : 'border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] text-[var(--dn-text-secondary)]'
            }`}
          >
            <Icon size={17} aria-hidden="true" />
          </div>
          <h3 className="text-base font-semibold tracking-[-0.015em] text-[var(--dn-text-primary)]">
            {chapter.title}
          </h3>
        </div>
        <span className="font-mono text-xs font-medium text-[var(--dn-accent-champagne-text)]">
          {chapter.number}
        </span>
      </div>

      <p className="mt-3 text-sm leading-relaxed text-[var(--dn-text-secondary)]">
        {chapter.summary}
      </p>

      <ul className="mt-4 space-y-1.5 border-t border-[var(--dn-border-subtle)] pt-3">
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
    </article>
  );
}

export default function FeaturesSection() {
  const [activeChapterId, setActiveChapterId] = useState(STORY_CHAPTERS[0].id);
  const { ref: headerRef, isVisible: headerVisible } = useScrollReveal();

  const activeChapter =
    STORY_CHAPTERS.find((c) => c.id === activeChapterId) || STORY_CHAPTERS[0];

  return (
    <section
      id="features"
      className="border-y border-[var(--dn-border-subtle)] bg-[var(--dn-bg-subtle)]/55 py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div
          ref={headerRef}
          data-visible={headerVisible ? 'true' : 'false'}
          className="dn-reveal max-w-2xl"
        >
          <p className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-[var(--dn-accent-champagne-text)]">
            Workspace Architecture
          </p>
          <h2 className="mt-2.5 text-3xl font-semibold tracking-[-0.025em] text-[var(--dn-text-primary)] sm:text-4xl">
            Every engineering artifact in one deliberate place.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[var(--dn-text-secondary)]">
            Move from repository import to task delivery and encrypted configuration without jumping between disconnected tabs.
          </p>
        </div>

        <div className="mt-14 grid items-start gap-10 lg:grid-cols-12 lg:gap-12">
          {/* ── Scroll Storytelling Chapters ── */}
          <div className="space-y-4 lg:col-span-5">
            {STORY_CHAPTERS.map((chapter, index) => (
              <StoryChapterCard
                key={chapter.id}
                chapter={chapter}
                index={index}
                isActive={chapter.id === activeChapterId}
                onActivate={setActiveChapterId}
              />
            ))}
          </div>

          {/* ── Sticky Context Preview (Desktop) ── */}
          <div className="hidden lg:block lg:col-span-7 lg:sticky lg:top-24">
            <div className="space-y-3">
              <div className="flex items-center justify-between px-1 text-xs text-[var(--dn-text-muted)]">
                <span className="font-mono">
                  {activeChapter.number} — {activeChapter.title}
                </span>
                <span>Interactive preview</span>
              </div>
              <WorkspacePreview
                activeTab={activeChapter.previewTab}
                onTabChange={(tabId) => {
                  const matched = STORY_CHAPTERS.find((c) => c.previewTab === tabId);
                  if (matched) setActiveChapterId(matched.id);
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
