import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { Menu, X, Sun, Moon } from 'lucide-react';
import { DevNoteLogo } from '../brand';
import { useTheme } from '../../context/ThemeContext';
import { usePrefersReducedMotion } from '../../hooks/useScrollReveal';

gsap.registerPlugin(useGSAP);

const navLinks = [
  { label: 'Capabilities', href: '#features' },
  { label: 'Workflow', href: '#workflow' },
  { label: 'Pricing', href: '#pricing' },
  { label: 'About', href: '#about' },
];

export default function Navbar({ heroReady = true }) {
  const [mobileOpen, setMobileOpen] = useState(false);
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

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen]);

  return (
    <header
      ref={navRef}
      className="sticky top-0 z-40 border-b border-[var(--dn-border-subtle)] bg-[var(--dn-bg-canvas)]/95 backdrop-blur-sm"
    >
      <nav
        className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8"
        aria-label="Main navigation"
      >
        {/* ── Brand Logo ── */}
        <Link
          to="/"
          className="inline-flex items-center rounded-[var(--dn-radius-md)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
          aria-label="DevNote home"
        >
          <DevNoteLogo size="sm" animated={false} />
        </Link>

        {/* ── Desktop Nav Links ── */}
        <ul className="hidden items-center gap-7 md:flex" role="list">
          {navLinks.map((link) => (
            <li key={link.label}>
              <a
                href={link.href}
                className="text-sm font-medium text-[var(--dn-text-secondary)] transition-colors duration-[var(--dn-duration-fast)] hover:text-[var(--dn-text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)] rounded-[var(--dn-radius-sm)] px-1 py-0.5"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        {/* ── Desktop Actions ── */}
        <div className="hidden items-center gap-2.5 md:flex">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              resolvedTheme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
            }
            title={resolvedTheme === 'dark' ? 'Light theme' : 'Dark theme'}
            className="inline-flex h-8 w-8 items-center justify-center rounded-[var(--dn-radius-md)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] text-[var(--dn-text-secondary)] transition-colors hover:border-[var(--dn-border-default)] hover:text-[var(--dn-text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
          >
            {resolvedTheme === 'dark' ? (
              <Sun size={15} aria-hidden="true" />
            ) : (
              <Moon size={15} aria-hidden="true" />
            )}
          </button>

          <Link
            to="/login"
            className="rounded-[var(--dn-radius-md)] px-3 py-1.5 text-sm font-medium text-[var(--dn-text-secondary)] transition-colors hover:bg-[var(--dn-bg-subtle)] hover:text-[var(--dn-text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
          >
            Login
          </Link>

          <Link
            to="/signup"
            className="rounded-[var(--dn-radius-md)] bg-[var(--dn-brand-primary-btn)] px-4 py-2 text-sm font-medium text-[var(--dn-brand-primary-fg)] shadow-[var(--dn-shadow-xs)] transition-colors hover:bg-[var(--dn-brand-primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--dn-bg-canvas)]"
          >
            Get Started
          </Link>
        </div>

        {/* ── Mobile Controls ── */}
        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              resolvedTheme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
            }
            className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--dn-radius-md)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] text-[var(--dn-text-secondary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
          >
            {resolvedTheme === 'dark' ? (
              <Sun size={16} aria-hidden="true" />
            ) : (
              <Moon size={16} aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--dn-radius-md)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] text-[var(--dn-text-secondary)] hover:text-[var(--dn-text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
            onClick={() => setMobileOpen((v) => !v)}
            aria-expanded={mobileOpen}
            aria-label="Toggle mobile menu"
          >
            {mobileOpen ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
          </button>
        </div>
      </nav>

      {/* ── Mobile Menu ── */}
      {mobileOpen && (
        <div className="border-t border-[var(--dn-border-subtle)] bg-[var(--dn-bg-canvas)] px-4 pb-5 pt-3 md:hidden">
          <ul className="space-y-2" role="list">
            {navLinks.map((link) => (
              <li key={link.label}>
                <a
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-[var(--dn-radius-md)] px-2 py-2 text-sm font-medium text-[var(--dn-text-secondary)] hover:bg-[var(--dn-bg-subtle)] hover:text-[var(--dn-text-primary)]"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex flex-col gap-2.5 border-t border-[var(--dn-border-subtle)] pt-4">
            <Link
              to="/login"
              onClick={() => setMobileOpen(false)}
              className="rounded-[var(--dn-radius-md)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)] px-4 py-2.5 text-center text-sm font-medium text-[var(--dn-text-primary)]"
            >
              Login
            </Link>
            <Link
              to="/signup"
              onClick={() => setMobileOpen(false)}
              className="rounded-[var(--dn-radius-md)] bg-[var(--dn-brand-primary-btn)] px-4 py-2.5 text-center text-sm font-medium text-[var(--dn-brand-primary-fg)]"
            >
              Get Started
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
