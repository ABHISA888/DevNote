import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import WorkspacePreview from './WorkspacePreview';

const coreCapabilities = [
  'Project workspaces',
  'GitHub sync',
  'Markdown notes',
  'Task collaboration',
  'Encrypted env vault',
];

export default function HeroSection({ heroReady = true }) {
  const readyAttr = heroReady ? 'true' : 'false';

  return (
    <section className="relative bg-[var(--dn-bg-canvas)] py-14 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-12">
          {/* ── Editorial Copy Column ── */}
          <div className="lg:col-span-5 text-center lg:text-left">
            <div
              className="dn-hero-stagger inline-flex items-center gap-2 rounded-[var(--dn-radius-pill)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] px-3 py-1 text-[11px] font-medium tracking-[0.04em] text-[var(--dn-text-secondary)]"
              data-ready={readyAttr}
              style={{ '--dn-delay': '0ms' }}
            >
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-[var(--dn-accent-champagne)]"
              />
              <span>Developer Workspace</span>
            </div>

            <h1
              className="dn-hero-stagger mt-5 text-[2.25rem] font-semibold leading-[1.1] tracking-[-0.03em] text-[var(--dn-text-primary)] sm:text-5xl lg:text-[3.15rem]"
              data-ready={readyAttr}
              style={{ '--dn-delay': '80ms' }}
            >
              Never lose your{' '}
              <span className="font-serif font-medium italic text-[var(--dn-brand-primary)]">
                project context.
              </span>
            </h1>

            <p
              className="dn-hero-stagger mx-auto mt-5 max-w-lg text-base leading-relaxed text-[var(--dn-text-secondary)] lg:mx-0"
              data-ready={readyAttr}
              style={{ '--dn-delay': '160ms' }}
            >
              One workspace for your repositories, tasks, technical notes and development workflow.
            </p>

            {/* Primary & Secondary Actions */}
            <div
              className="dn-hero-stagger mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:justify-center lg:justify-start"
              data-ready={readyAttr}
              style={{ '--dn-delay': '240ms' }}
            >
              <Link
                to="/signup"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-[var(--dn-radius-lg)] bg-[var(--dn-brand-primary)] px-6 text-sm font-medium text-[var(--dn-brand-primary-fg)] shadow-[var(--dn-shadow-xs)] transition-colors duration-[var(--dn-duration-fast)] hover:bg-[var(--dn-brand-primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--dn-bg-canvas)]"
              >
                <span>Get Started</span>
                <ArrowRight size={15} aria-hidden="true" />
              </Link>

              <Link
                to="/login"
                className="inline-flex h-11 items-center justify-center rounded-[var(--dn-radius-lg)] border border-[var(--dn-border-strong)] bg-[var(--dn-bg-surface)] px-6 text-sm font-medium text-[var(--dn-text-primary)] transition-colors duration-[var(--dn-duration-fast)] hover:bg-[var(--dn-bg-subtle)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--dn-bg-canvas)]"
              >
                Login
              </Link>
            </div>

            {/* Quiet Truthful Capability Index */}
            <ul
              aria-label="Core workspace capabilities"
              className="dn-hero-stagger mt-9 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 border-t border-[var(--dn-border-subtle)] pt-5 lg:justify-start"
              data-ready={readyAttr}
              style={{ '--dn-delay': '300ms' }}
            >
              {coreCapabilities.map((item) => (
                <li
                  key={item}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--dn-text-muted)]"
                >
                  <span
                    aria-hidden="true"
                    className="h-1 w-1 rounded-full bg-[var(--dn-brand-primary)]"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* ── Genuine Interactive Product Preview ── */}
          <div
            className="dn-hero-stagger lg:col-span-7"
            data-ready={readyAttr}
            style={{ '--dn-delay': '200ms' }}
          >
            <WorkspacePreview />
          </div>
        </div>
      </div>
    </section>
  );
}
