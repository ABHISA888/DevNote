import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { ArrowRight, ArrowUpRight, Moon, Sun } from 'lucide-react';
import { DevNoteLogo } from '../brand';
import Magnet from '../reactbits/Magnet';
import { useTheme } from '../../context/ThemeContext';
import { usePrefersReducedMotion } from '../../hooks/useScrollReveal';
import { DN_EASE, DN_SPRING_SNAPPY } from '../motion';

gsap.registerPlugin(useGSAP);

const navLinks = [
  { id: 'architecture', num: '01', label: 'Product', href: '#architecture' },
  { id: 'features', num: '02', label: 'Integrations', href: '#features' },
  { id: 'workflow', num: '03', label: 'Workflow', href: '#workflow' },
  { id: 'environment', num: '04', label: 'Security', href: '#environment' },
  { id: 'pricing', num: '05', label: 'Pricing', href: '#pricing' },
  { id: 'faq', num: '06', label: 'FAQ', href: '#faq' },
];

const overlayVariants = {
  initial: { opacity: 0 },
  animate: {
    opacity: 1,
    transition: { duration: 0.24, ease: DN_EASE },
  },
  exit: {
    opacity: 0,
    transition: { duration: 0.2, ease: DN_EASE },
  },
};

export default function Navbar({ heroReady = true }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('architecture');
  const { resolvedTheme, toggleTheme } = useTheme();
  const prefersReducedMotion = usePrefersReducedMotion();

  const navRef = useRef(null);
  const mobileOverlayRef = useRef(null);
  const menuTriggerRef = useRef(null);
  const closeTriggerRef = useRef(null);
  const wasMobileOpenRef = useRef(false);
  const hasAnimatedRef = useRef(false);

  // Subtle initial entrance once BrandSplash hands off to Hero
  useGSAP(
    () => {
      const el = navRef.current;
      if (!el || !heroReady || prefersReducedMotion || hasAnimatedRef.current) return;
      hasAnimatedRef.current = true;
      gsap.from(el, {
        y: -8,
        opacity: 0,
        duration: 0.38,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
    },
    { scope: navRef, dependencies: [heroReady, prefersReducedMotion] }
  );

  // Track scroll position smoothly without causing layout shifts
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 24);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Active section spy ordered strictly along DOM sections
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return undefined;
    const elements = navLinks
      .map((l) => document.getElementById(l.id))
      .filter(Boolean);
    if (elements.length === 0) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && entry.target.id) {
            setActiveSection(entry.target.id);
          }
        }
      },
      { rootMargin: '-32% 0px -56% 0px', threshold: 0.01 }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  // Mobile overlay Escape dismissal, scroll lock, and focus management
  useEffect(() => {
    if (mobileOpen) {
      wasMobileOpenRef.current = true;
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';

      const focusRaf = window.requestAnimationFrame(() => {
        closeTriggerRef.current?.focus();
      });

      const handleKeyDown = (e) => {
        if (e.key === 'Escape') {
          e.preventDefault();
          setMobileOpen(false);
          return;
        }
        if (e.key === 'Tab' && mobileOverlayRef.current) {
          const focusables = Array.from(
            mobileOverlayRef.current.querySelectorAll('a[href], button:not([disabled])')
          );
          if (focusables.length === 0) return;
          const firstEl = focusables[0];
          const lastEl = focusables[focusables.length - 1];
          if (!mobileOverlayRef.current.contains(document.activeElement)) {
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

      return () => {
        window.cancelAnimationFrame(focusRaf);
        window.removeEventListener('keydown', handleKeyDown);
        document.body.style.overflow = prevOverflow;
      };
    }

    if (wasMobileOpenRef.current) {
      wasMobileOpenRef.current = false;
      menuTriggerRef.current?.focus();
    }
    return undefined;
  }, [mobileOpen]);

  const handleAnchorNavigate = useCallback(
    (e, link) => {
      setActiveSection(link.id);
      setMobileOpen(false);

      const target = document.getElementById(link.id);
      if (!target) return;

      e.preventDefault();
      target.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'start',
      });
      try {
        window.history.replaceState(null, '', link.href);
      } catch {
        // Ignore restricted history environments
      }
    },
    [prefersReducedMotion]
  );

  const isLight = resolvedTheme === 'light';

  return (
    <MotionConfig reducedMotion="user">
      <header
        ref={navRef}
        className={`fixed inset-x-0 top-0 z-40 transition-[background-color,box-shadow,backdrop-filter] duration-300 ${
          isScrolled
            ? isLight
              ? 'bg-[var(--dn-bg-canvas)]/78 shadow-[0_1px_0_0_rgba(23,24,35,0.08)] backdrop-blur-xl'
              : 'bg-[var(--dn-bg-canvas)]/72 shadow-[0_1px_0_0_rgba(255,255,255,0.07)] backdrop-blur-xl'
            : 'bg-transparent shadow-none'
        }`}
      >
        <nav
          aria-label="Main navigation"
          className={`mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 transition-[height] duration-300 sm:px-6 lg:px-8 ${
            isScrolled ? 'h-[58px]' : 'h-[72px]'
          }`}
        >
          {/* Left: Brand Identity */}
          <div className="flex min-w-0 shrink-0 items-center">
            <Link
              to="/"
              onClick={() => window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' })}
              className="group inline-flex items-center gap-3 rounded-[var(--dn-radius-sm)] py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
              aria-label="DevNote home"
            >
              <DevNoteLogo size="sm" animated={false} />
              <span
                aria-hidden="true"
                className={`hidden overflow-hidden whitespace-nowrap font-mono text-[11px] tracking-tight text-[var(--dn-text-muted)] transition-all duration-300 xl:inline-block ${
                  isScrolled ? 'max-w-0 opacity-0' : 'max-w-[140px] opacity-75'
                }`}
              >
                &middot; Workspace
              </span>
            </Link>
          </div>

          {/* Center: Minimalist Editorial Navigation Links (Desktop >= 1024px) */}
          <ul
            className="hidden items-center gap-1 lg:flex"
            role="list"
          >
            {navLinks.map((link) => {
              const isActive = activeSection === link.id && isScrolled;
              return (
                <li key={link.id}>
                  <a
                    href={link.href}
                    onClick={(e) => handleAnchorNavigate(e, link)}
                    aria-current={isActive ? 'location' : undefined}
                    className={`relative inline-flex items-center whitespace-nowrap rounded-full px-3.5 py-1.5 text-[13px] font-medium tracking-[-0.01em] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)] ${
                      isActive
                        ? 'text-[var(--dn-text-primary)]'
                        : 'text-[var(--dn-text-secondary)] hover:bg-[var(--dn-text-primary)]/[0.05] hover:text-[var(--dn-text-primary)]'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="landing-nav-pill"
                        transition={DN_SPRING_SNAPPY}
                        aria-hidden="true"
                        className="absolute inset-0 -z-10 rounded-full bg-[var(--dn-text-primary)]/[0.07]"
                      />
                    )}
                    <span>{link.label}</span>
                  </a>
                </li>
              );
            })}
          </ul>

          {/* Right: Theme Switch, Login, and Primary Magnetic CTA */}
          <div className="hidden shrink-0 items-center gap-3 lg:flex">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                isLight ? 'Switch to dark theme' : 'Switch to light theme'
              }
              title={isLight ? 'Dark theme' : 'Light theme'}
              className="inline-flex h-9 w-9 items-center justify-center overflow-hidden rounded-full text-[var(--dn-text-secondary)] transition-colors duration-200 hover:bg-[var(--dn-text-primary)]/[0.06] hover:text-[var(--dn-text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
            >
              <AnimatePresence mode="wait" initial={false}>
                {isLight ? (
                  <motion.span
                    key="nav-moon"
                    initial={{ opacity: 0, rotate: 30, scale: 0.85 }}
                    animate={{ opacity: 1, rotate: 0, scale: 1 }}
                    exit={{ opacity: 0, rotate: -30, scale: 0.85 }}
                    transition={{ duration: 0.14, ease: DN_EASE }}
                    className="inline-flex"
                  >
                    <Moon size={15} aria-hidden="true" />
                  </motion.span>
                ) : (
                  <motion.span
                    key="nav-sun"
                    initial={{ opacity: 0, rotate: -30, scale: 0.85 }}
                    animate={{ opacity: 1, rotate: 0, scale: 1 }}
                    exit={{ opacity: 0, rotate: 30, scale: 0.85 }}
                    transition={{ duration: 0.14, ease: DN_EASE }}
                    className="inline-flex"
                  >
                    <Sun size={15} aria-hidden="true" />
                  </motion.span>
                )}
              </AnimatePresence>
            </button>

            <Link
              to="/login"
              className="whitespace-nowrap rounded-full px-3 py-1.5 text-[13px] font-medium text-[var(--dn-text-secondary)] transition-colors duration-200 hover:text-[var(--dn-text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
            >
              Login
            </Link>

            <Magnet padding={24} magnetStrength={5} maxOffset={3} disabled={prefersReducedMotion}>
              <Link
                to="/signup"
                className="group inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full bg-[var(--dn-brand-primary-btn)] px-4 text-[13px] font-medium text-[var(--dn-brand-primary-fg)] transition-colors duration-200 hover:bg-[var(--dn-brand-primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--dn-bg-canvas)]"
              >
                <span>Get Started</span>
                <ArrowRight
                  size={13}
                  aria-hidden="true"
                  className="transition-transform duration-200 group-hover:translate-x-0.5"
                />
              </Link>
            </Magnet>
          </div>

          {/* Mobile & Tablet Compact Controls (< 1024px) */}
          <div className="flex shrink-0 items-center gap-2 lg:hidden">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isLight ? 'Switch to dark theme' : 'Switch to light theme'}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[var(--dn-text-secondary)] transition-colors hover:bg-[var(--dn-text-primary)]/[0.06] hover:text-[var(--dn-text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
            >
              {isLight ? (
                <Moon size={16} aria-hidden="true" />
              ) : (
                <Sun size={16} aria-hidden="true" />
              )}
            </button>

            <Link
              to="/signup"
              className="hidden h-9 items-center rounded-full bg-[var(--dn-brand-primary-btn)] px-3.5 text-xs font-medium text-[var(--dn-brand-primary-fg)] transition-colors hover:bg-[var(--dn-brand-primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)] sm:inline-flex"
            >
              Get Started
            </Link>

            <button
              ref={menuTriggerRef}
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-expanded={mobileOpen}
              aria-controls="landing-mobile-overlay"
              aria-label="Open navigation menu"
              className="inline-flex h-10 w-12 items-center justify-center rounded-full bg-[var(--dn-text-primary)]/[0.06] text-[var(--dn-text-primary)] transition-colors hover:bg-[var(--dn-text-primary)]/[0.11] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
            >
              <span className="relative block h-2.5 w-[18px]" aria-hidden="true">
                <span className="absolute inset-x-0 top-0 h-[1.75px] rounded-full bg-current" />
                <span className="absolute inset-x-0 bottom-0 h-[1.75px] rounded-full bg-current" />
              </span>
            </button>
          </div>
        </nav>
      </header>

      {/* Full-Viewport Editorial Mobile Overlay Navigation */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            ref={mobileOverlayRef}
            id="landing-mobile-overlay"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            variants={overlayVariants}
            initial={prefersReducedMotion ? false : 'initial'}
            animate="animate"
            exit={prefersReducedMotion ? { opacity: 0 } : 'exit'}
            className="fixed inset-0 z-50 flex flex-col justify-between overflow-y-auto bg-[var(--dn-bg-canvas)]/96 px-5 pb-8 pt-3 backdrop-blur-2xl sm:px-8 lg:hidden"
          >
            {/* Top Overlay Header */}
            <div className="flex h-12 items-center justify-between gap-4">
              <Link
                to="/"
                onClick={() => setMobileOpen(false)}
                aria-label="DevNote home"
                className="inline-flex items-center rounded-[var(--dn-radius-sm)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
              >
                <DevNoteLogo size="sm" animated={false} />
              </Link>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={toggleTheme}
                  aria-label={isLight ? 'Switch to dark theme' : 'Switch to light theme'}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[var(--dn-text-secondary)] hover:bg-[var(--dn-text-primary)]/[0.06] hover:text-[var(--dn-text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
                >
                  {isLight ? (
                    <Moon size={16} aria-hidden="true" />
                  ) : (
                    <Sun size={16} aria-hidden="true" />
                  )}
                </button>

                <button
                  ref={closeTriggerRef}
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close navigation menu"
                  className="inline-flex h-10 w-12 items-center justify-center rounded-full bg-[var(--dn-text-primary)]/[0.08] text-[var(--dn-text-primary)] transition-colors hover:bg-[var(--dn-text-primary)]/[0.14] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
                >
                  <span className="relative block h-3 w-[18px]" aria-hidden="true">
                    <span className="absolute inset-x-0 top-1/2 h-[1.75px] -translate-y-1/2 rotate-45 rounded-full bg-current" />
                    <span className="absolute inset-x-0 top-1/2 h-[1.75px] -translate-y-1/2 -rotate-45 rounded-full bg-current" />
                  </span>
                </button>
              </div>
            </div>

            {/* Staggered Editorial Navigation List */}
            <nav aria-label="Mobile sections" className="my-8">
              <p className="mb-4 font-mono text-[10px] font-medium uppercase tracking-[0.1em] text-[var(--dn-text-muted)]">
                Navigation
              </p>
              <ul className="divide-y divide-[var(--dn-border-subtle)]/70" role="list">
                {navLinks.map((link, idx) => {
                  const isActive = activeSection === link.id;
                  return (
                    <motion.li
                      key={link.id}
                      initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
                      transition={{
                        duration: 0.24,
                        delay: prefersReducedMotion ? 0 : idx * 0.04,
                        ease: DN_EASE,
                      }}
                    >
                      <a
                        href={link.href}
                        onClick={(e) => handleAnchorNavigate(e, link)}
                        className="group flex min-h-[56px] items-center justify-between gap-4 py-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
                      >
                        <div className="flex items-baseline gap-4">
                          <span className="font-mono text-xs font-medium text-[var(--dn-brand-primary-text)]">
                            {link.num}
                          </span>
                          <span
                            className={`text-2xl font-medium tracking-[-0.025em] transition-colors ${
                              isActive
                                ? 'text-[var(--dn-text-primary)]'
                                : 'text-[var(--dn-text-secondary)] group-hover:text-[var(--dn-text-primary)]'
                            }`}
                          >
                            {link.label}
                          </span>
                        </div>
                        <ArrowUpRight
                          size={18}
                          aria-hidden="true"
                          className={`transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${
                            isActive ? 'text-[var(--dn-brand-primary-text)]' : 'text-[var(--dn-text-muted)]'
                          }`}
                        />
                      </a>
                    </motion.li>
                  );
                })}
              </ul>
            </nav>

            {/* Bottom Touch-Friendly Actions */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: prefersReducedMotion ? 0 : 0.2, ease: DN_EASE }}
              className="flex flex-col gap-2.5 border-t border-[var(--dn-border-subtle)] pt-5"
            >
              <Link
                to="/signup"
                onClick={() => setMobileOpen(false)}
                className="flex h-12 items-center justify-center gap-2 rounded-full bg-[var(--dn-brand-primary-btn)] px-6 text-sm font-semibold text-[var(--dn-brand-primary-fg)] transition-colors hover:bg-[var(--dn-brand-primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
              >
                <span>Get Started</span>
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="flex h-12 items-center justify-center rounded-full border border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)] px-6 text-sm font-medium text-[var(--dn-text-primary)] transition-colors hover:border-[var(--dn-border-strong)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
              >
                Login
              </Link>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
