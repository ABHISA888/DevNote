import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { DevNoteLogo } from '../brand';
import { useTheme } from '../../context/ThemeContext';
import { usePrefersReducedMotion } from '../../hooks/useScrollReveal';
import { DN_EASE, DN_SPRING_SNAPPY, dropdownVariants } from '../motion';

gsap.registerPlugin(useGSAP);

const navLinks = [
  { id: 'features', label: 'Capabilities', href: '#features' },
  { id: 'workflow', label: 'Workflow', href: '#workflow' },
  { id: 'environment', label: 'Security', href: '#environment' },
  { id: 'pricing', label: 'Pricing', href: '#pricing' },
  { id: 'about', label: 'About', href: '#about' },
];

export default function Navbar({ heroReady = true }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('features');
  const { resolvedTheme, toggleTheme } = useTheme();
  const prefersReducedMotion = usePrefersReducedMotion();
  const navRef = useRef(null);
  const hasAnimatedRef = useRef(false);

  useGSAP(
    () => {
      const el = navRef.current;
      if (!el || !heroReady || prefersReducedMotion || hasAnimatedRef.current) return;
      hasAnimatedRef.current = true;
      gsap.from(el, {
        y: -8,
        opacity: 0,
        duration: 0.36,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
    },
    { scope: navRef, dependencies: [heroReady, prefersReducedMotion] }
  );

  // Scroll-dependent appearance & active section tracking
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 18);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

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
      { rootMargin: '-35% 0px -55% 0px', threshold: 0.01 }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen]);

  return (
    <MotionConfig reducedMotion="user">
      <header
        ref={navRef}
        className={`sticky top-0 z-40 transition-all duration-[var(--dn-duration-base)] ${
          isScrolled
            ? 'border-b border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)]/92 shadow-[var(--dn-shadow-xs)] backdrop-blur-md'
            : 'border-b border-[var(--dn-border-subtle)] bg-[var(--dn-bg-canvas)]/88 backdrop-blur-sm'
        }`}
      >
        <nav
          className={`mx-auto flex max-w-7xl items-center justify-between px-4 transition-[padding] duration-[var(--dn-duration-base)] sm:px-6 lg:px-8 ${
            isScrolled ? 'py-2.5' : 'py-3.5'
          }`}
          aria-label="Main navigation"
        >
          <Link
            to="/"
            className="inline-flex items-center rounded-[var(--dn-radius-md)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
            aria-label="DevNote home"
          >
            <DevNoteLogo size="sm" animated={false} />
          </Link>

          {/* Desktop Navigation with Motion active pill */}
          <ul className="hidden items-center gap-1 md:flex" role="list">
            {navLinks.map((link) => {
              const isActive = activeSection === link.id && isScrolled;
              return (
                <li key={link.id}>
                  <a
                    href={link.href}
                    onClick={() => setActiveSection(link.id)}
                    className={`relative inline-flex items-center rounded-[var(--dn-radius-md)] px-3 py-1.5 text-xs font-medium transition-colors duration-[var(--dn-duration-fast)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)] ${
                      isActive
                        ? 'text-[var(--dn-text-primary)]'
                        : 'text-[var(--dn-text-secondary)] hover:text-[var(--dn-text-primary)]'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="landing-nav-active-pill"
                        transition={DN_SPRING_SNAPPY}
                        aria-hidden="true"
                        className="absolute inset-0 -z-10 rounded-[var(--dn-radius-md)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)]"
                      />
                    )}
                    <span>{link.label}</span>
                  </a>
                </li>
              );
            })}
          </ul>

          {/* Desktop Actions */}
          <div className="hidden items-center gap-2 md:flex">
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
                    key="nav-sun"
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
                    key="nav-moon"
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

            <Link
              to="/login"
              className="rounded-[var(--dn-radius-md)] px-3 py-1.5 text-xs font-medium text-[var(--dn-text-secondary)] transition-colors hover:bg-[var(--dn-bg-subtle)] hover:text-[var(--dn-text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
            >
              Login
            </Link>

            <Link
              to="/signup"
              className="rounded-[var(--dn-radius-md)] bg-[var(--dn-brand-primary-btn)] px-4 py-2 text-xs font-semibold text-[var(--dn-brand-primary-fg)] shadow-[var(--dn-shadow-xs)] transition-colors hover:bg-[var(--dn-brand-primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--dn-bg-canvas)]"
            >
              Get Started
            </Link>
          </div>

          {/* Mobile Controls */}
          <div className="flex items-center gap-2 md:hidden">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                resolvedTheme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
              }
              className="inline-flex h-8 w-8 items-center justify-center rounded-[var(--dn-radius-md)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] text-[var(--dn-text-secondary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
            >
              {resolvedTheme === 'dark' ? (
                <Sun size={15} aria-hidden="true" />
              ) : (
                <Moon size={15} aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              className="inline-flex h-8 w-8 items-center justify-center rounded-[var(--dn-radius-md)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] text-[var(--dn-text-secondary)] hover:text-[var(--dn-text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
              onClick={() => setMobileOpen((v) => !v)}
              aria-expanded={mobileOpen}
              aria-label="Toggle mobile menu"
            >
              {mobileOpen ? <X size={16} aria-hidden="true" /> : <Menu size={16} aria-hidden="true" />}
            </button>
          </div>
        </nav>

        {/* Responsive Mobile Drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              key="landing-mobile-menu"
              variants={dropdownVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              className="border-t border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] px-4 pb-5 pt-3 md:hidden"
            >
              <ul className="space-y-1.5" role="list">
                {navLinks.map((link) => (
                  <li key={link.id}>
                    <a
                      href={link.href}
                      onClick={() => {
                        setActiveSection(link.id);
                        setMobileOpen(false);
                      }}
                      className="block rounded-[var(--dn-radius-md)] px-2.5 py-2 text-sm font-medium text-[var(--dn-text-secondary)] hover:bg-[var(--dn-bg-elevated)] hover:text-[var(--dn-text-primary)]"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex flex-col gap-2 border-t border-[var(--dn-border-subtle)] pt-4">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-[var(--dn-radius-md)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-elevated)] px-4 py-2 text-center text-sm font-medium text-[var(--dn-text-primary)]"
                >
                  Login
                </Link>
                <Link
                  to="/signup"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-[var(--dn-radius-md)] bg-[var(--dn-brand-primary-btn)] px-4 py-2 text-center text-sm font-semibold text-[var(--dn-brand-primary-fg)]"
                >
                  Get Started
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </MotionConfig>
  );
}
