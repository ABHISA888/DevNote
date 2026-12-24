import { lazy, Suspense, useEffect, useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { ArrowLeft, Moon, Shield, Sun } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { DN_EASE } from '../motion';

const AuthBrandShowcase = lazy(() => import('./AuthBrandShowcase'));

function useIsDesktopSplit() {
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : false
  );

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return undefined;
    const mq = window.matchMedia('(min-width: 1024px)');
    const sync = () => setIsDesktop(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  return isDesktop;
}

/**
 * AuthLayout — Split-screen Midnight Studio authentication shell.
 * Supports both React Router layout usage (<Outlet />) and direct `{children}`.
 * Lazy-loads the desktop brand panel only at >= 1024px so mobile and dashboard
 * bundles stay compact and forms render immediately.
 */
export default function AuthLayout({ children }) {
  const { resolvedTheme, toggleTheme } = useTheme();
  const location = useLocation();
  const isDesktop = useIsDesktopSplit();

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-screen flex-col bg-[var(--dn-bg-canvas)] text-[var(--dn-text-primary)] lg:flex-row">
        {/* Desktop Brand Presentation Panel (stays mounted across /login <-> /signup) */}
        {isDesktop && (
          <aside className="hidden lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-[46%] lg:shrink-0 border-r border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)]">
            <Suspense fallback={<div className="h-full w-full bg-[var(--dn-bg-surface)]" />}>
              <AuthBrandShowcase />
            </Suspense>
          </aside>
        )}

        {/* Active Credential Column */}
        <div className="relative flex flex-1 flex-col items-center justify-start px-4 pb-10 pt-5 sm:px-6 lg:justify-center lg:px-12 lg:py-10">
          {/* Subtle mobile porcelain/violet top tint */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-44 lg:hidden"
            style={{
              backgroundImage:
                'radial-gradient(ellipse 80% 70% at 50% 0%, var(--dn-brand-primary-subtle) 0%, transparent 75%)',
            }}
          />

          {/* Top utility bar */}
          <div className="relative z-10 mb-5 flex w-full max-w-[430px] items-center justify-between lg:mb-7">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-[var(--dn-radius-md)] px-2 py-1.5 text-xs font-medium text-[var(--dn-text-secondary)] transition-colors hover:bg-[var(--dn-bg-surface)] hover:text-[var(--dn-text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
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
              title={resolvedTheme === 'dark' ? 'Light theme' : 'Dark theme'}
              className="inline-flex h-8 w-8 items-center justify-center overflow-hidden rounded-[var(--dn-radius-md)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] text-[var(--dn-text-secondary)] transition-colors hover:border-[var(--dn-border-default)] hover:text-[var(--dn-text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
            >
              <AnimatePresence mode="wait" initial={false}>
                {resolvedTheme === 'dark' ? (
                  <motion.span
                    key="auth-sun"
                    initial={{ opacity: 0, rotate: -35, scale: 0.8 }}
                    animate={{ opacity: 1, rotate: 0, scale: 1 }}
                    exit={{ opacity: 0, rotate: 35, scale: 0.8 }}
                    transition={{ duration: 0.14, ease: DN_EASE }}
                    className="inline-flex"
                  >
                    <Sun size={14} aria-hidden="true" />
                  </motion.span>
                ) : (
                  <motion.span
                    key="auth-moon"
                    initial={{ opacity: 0, rotate: 35, scale: 0.8 }}
                    animate={{ opacity: 1, rotate: 0, scale: 1 }}
                    exit={{ opacity: 0, rotate: -35, scale: 0.8 }}
                    transition={{ duration: 0.14, ease: DN_EASE }}
                    className="inline-flex"
                  >
                    <Moon size={14} aria-hidden="true" />
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          </div>

          <div className="relative z-10 w-full max-w-[430px] space-y-4">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={children ? 'auth-child' : location.pathname}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2, ease: DN_EASE }}
              >
                {children ?? <Outlet />}
              </motion.div>
            </AnimatePresence>

            {/* Security Trust Note */}
            <div className="flex items-start gap-3 rounded-[var(--dn-radius-xl)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] p-3.5 text-left">
              <Shield
                size={14}
                className="mt-0.5 shrink-0 text-[var(--dn-brand-primary-text)]"
                aria-hidden="true"
              />
              <p className="text-[11px] leading-relaxed text-[var(--dn-text-muted)]">
                Sessions and project environment variables are protected with signed JWT authentication and server-side AES-256-GCM encryption.
              </p>
            </div>
          </div>
        </div>
      </div>
    </MotionConfig>
  );
}
