import { Link } from 'react-router-dom';
import { Shield, Sun, Moon, ArrowLeft } from 'lucide-react';
import { DevNoteLogo } from '../brand';
import { useTheme } from '../../context/ThemeContext';

/**
 * AuthLayout component
 *
 * Shared editorial split-screen layout for Login and Signup screens.
 * Preserves top-of-viewport form positioning on mobile so keyboards never
 * obstruct primary submit controls.
 */
export default function AuthLayout({ children }) {
  const { resolvedTheme, toggleTheme } = useTheme();

  return (
    <div className="flex min-h-screen flex-col lg:flex-row bg-[var(--dn-bg-canvas)] text-[var(--dn-text-primary)]">
      {/* ── LEFT PANEL: Obsidian Editorial Brand Context (Desktop Only) ── */}
      <aside className="hidden lg:flex lg:w-[46%] flex-col justify-between border-r border-[#242b27] bg-[#101413] px-12 py-12 text-[#F8F7F4]">
        <div className="flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center rounded-[var(--dn-radius-md)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D9787]"
            aria-label="DevNote home"
          >
            <DevNoteLogo size="md" tone="dark" animated={false} />
          </Link>
        </div>

        <div className="max-w-md space-y-6">
          <span aria-hidden="true" className="block h-px w-12 bg-[#C5A477]" />
          <h2 className="text-3xl font-semibold leading-[1.15] tracking-[-0.025em] text-[#F8F7F4]">
            Never lose your{' '}
            <span className="font-serif font-medium italic text-[#6D9787]">
              project context.
            </span>
          </h2>
          <p className="text-sm leading-relaxed text-[#C9C5BC]">
            One workspace for your repositories, tasks, technical notes, and environment configuration—organized by project and scoped by role.
          </p>

          <ul className="space-y-3 border-t border-[#242b27] pt-6 text-xs text-[#C9C5BC]">
            {[
              'GitHub repository README, stats, and commit sync',
              'Multi-assignee tasks with Owner, Editor, and Viewer roles',
              'AES-256-GCM encrypted environment secrets with Owner reveal',
            ].map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <span
                  aria-hidden="true"
                  className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C5A477]"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="font-mono text-[11px] text-[#9A988F]">
          DevNote Workspace
        </p>
      </aside>

      {/* ── RIGHT PANEL: Active Credential Card ── */}
      <div className="flex flex-1 flex-col items-center justify-start px-4 pb-12 pt-5 sm:px-6 lg:justify-center lg:px-12 lg:py-12">
        {/* Top utility bar */}
        <div className="mb-6 flex w-full max-w-[420px] items-center justify-between lg:mb-8">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-[var(--dn-radius-md)] px-2 py-1 text-xs font-medium text-[var(--dn-text-secondary)] transition-colors hover:bg-[var(--dn-bg-subtle)] hover:text-[var(--dn-text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
          >
            <ArrowLeft size={13} aria-hidden="true" />
            <span>Back to home</span>
          </Link>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              resolvedTheme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
            }
            className="inline-flex h-8 w-8 items-center justify-center rounded-[var(--dn-radius-md)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] text-[var(--dn-text-secondary)] transition-colors hover:border-[var(--dn-border-default)] hover:text-[var(--dn-text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
          >
            {resolvedTheme === 'dark' ? (
              <Sun size={15} aria-hidden="true" />
            ) : (
              <Moon size={15} aria-hidden="true" />
            )}
          </button>
        </div>

        <div
          className="dn-hero-stagger w-full max-w-[420px] space-y-5"
          data-ready="true"
          style={{ '--dn-delay': '40ms' }}
        >
          {children}

          {/* Security Trust Note */}
          <div className="flex items-start gap-3 rounded-[var(--dn-radius-xl)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] p-4 text-left">
            <Shield
              size={15}
              className="mt-0.5 shrink-0 text-[var(--dn-brand-primary)]"
              aria-hidden="true"
            />
            <p className="text-[11px] leading-relaxed text-[var(--dn-text-muted)]">
              Your account sessions and project environment secrets are protected with signed JWT authentication and server-side encryption.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
