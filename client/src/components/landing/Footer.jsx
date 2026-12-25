import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { Mail } from 'lucide-react';
import { motion, MotionConfig } from 'motion/react';
import { Github } from '../common/BrandIcons';
import { DevNoteLogo } from '../brand';
import AnimatedContent from '../reactbits/AnimatedContent';
import Magnet from '../reactbits/Magnet';
import VariableProximity from '../reactbits/VariableProximity';
import { usePrefersReducedMotion } from '../../hooks/useScrollReveal';
import { DN_EASE } from '../motion';

gsap.registerPlugin(useGSAP);

const columns = [
  {
    heading: 'Product',
    links: [
      { label: 'Architecture', href: '#architecture' },
      { label: 'Capabilities', href: '#features' },
      { label: 'Workflow', href: '#workflow' },
      { label: 'Security', href: '#environment' },
      { label: 'Pricing', href: '#pricing' },
      { label: 'FAQ', href: '#faq' },
      { label: 'About', href: '#about' },
    ],
  },
  {
    heading: 'Account',
    links: [
      { label: 'Get Started', to: '/signup' },
      { label: 'Login', to: '/login' },
    ],
  },
  {
    heading: 'Resources',
    links: [
      { label: 'GitHub Repository', href: 'https://github.com/ABHISA888/DevNote', external: true },
      { label: 'Contact', href: 'mailto:abhinivesh@devnote.io' },
    ],
  },
];

const verifiedSocialLinks = [
  { icon: Github, label: 'GitHub', href: 'https://github.com/ABHISA888/DevNote', external: true },
  { icon: Mail, label: 'Email', href: 'mailto:abhinivesh@devnote.io', external: false },
];

export default function Footer() {
  const wordmarkStageRef = useRef(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  useGSAP(
    () => {
      const stage = wordmarkStageRef.current;
      if (!stage || prefersReducedMotion) return undefined;

      const glowA = stage.querySelector('[data-footer-glow="a"]');
      const glowB = stage.querySelector('[data-footer-glow="b"]');
      const tl = gsap.timeline({ repeat: -1, yoyo: true });

      if (glowA) {
        tl.to(glowA, { x: 54, y: -14, scale: 1.07, duration: 8.5, ease: 'sine.inOut' }, 0);
      }
      if (glowB) {
        tl.to(glowB, { x: -48, y: 12, scale: 1.06, duration: 10, ease: 'sine.inOut' }, 0);
      }

      let inView = false;
      const syncRun = () => {
        if (document.hidden || !inView) tl.pause();
        else tl.resume();
      };
      const observer =
        typeof IntersectionObserver !== 'undefined'
          ? new IntersectionObserver((entries) => {
              inView = entries.some((entry) => entry.isIntersecting);
              syncRun();
            })
          : null;
      observer?.observe(stage);
      document.addEventListener('visibilitychange', syncRun);
      syncRun();

      return () => {
        observer?.disconnect();
        document.removeEventListener('visibilitychange', syncRun);
        tl.kill();
      };
    },
    { scope: wordmarkStageRef, dependencies: [prefersReducedMotion] }
  );

  const handlePointerMove = (e) => {
    if (prefersReducedMotion || e.pointerType === 'touch') return;
    const stage = wordmarkStageRef.current;
    const rect = stage?.getBoundingClientRect();
    if (!rect || !rect.width || !rect.height) return;
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    stage.style.setProperty('--ft-x', `${x.toFixed(1)}%`);
    stage.style.setProperty('--ft-y', `${y.toFixed(1)}%`);
    stage.style.setProperty('--ft-glow-op', '1');
    stage.style.setProperty('--ft-grid-op', '0.55');
  };

  const handlePointerLeave = () => {
    const stage = wordmarkStageRef.current;
    if (!stage) return;
    stage.style.setProperty('--ft-glow-op', '0');
    stage.style.setProperty('--ft-grid-op', '0.16');
  };

  return (
    <MotionConfig reducedMotion="user">
      <footer className="border-t border-[var(--dn-border-subtle)] bg-[var(--dn-bg-canvas)]">
        <div className="mx-auto max-w-7xl px-4 pb-8 pt-12 sm:px-6 lg:px-8 lg:pt-14">
          <AnimatedContent
            distance={18}
            duration={0.5}
            stagger={0.05}
            trigger="scroll"
            className="grid grid-cols-2 gap-8 lg:grid-cols-4"
          >
            {/* Brand column */}
            <div className="col-span-2 lg:col-span-1">
              <Link
                to="/"
                className="inline-flex items-center rounded-[var(--dn-radius-md)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
                aria-label="DevNote home"
              >
                <DevNoteLogo size="sm" animated={false} />
              </Link>

              <p className="mt-4 max-w-xs text-xs leading-relaxed text-[var(--dn-text-muted)]">
                One workspace for your repositories, tasks, technical notes, and environment configuration.
              </p>

              <div className="mt-5 flex items-center gap-2.5">
                {verifiedSocialLinks.map(({ icon: Icon, label, href, external }) => (
                  <a
                    key={label}
                    href={href}
                    target={external ? '_blank' : undefined}
                    rel={external ? 'noopener noreferrer' : undefined}
                    aria-label={label}
                    className="flex h-8 w-8 items-center justify-center rounded-[var(--dn-radius-md)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] text-[var(--dn-text-muted)] transition-colors hover:border-[var(--dn-border-default)] hover:text-[var(--dn-text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
                  >
                    <Icon size={14} aria-hidden="true" />
                  </a>
                ))}
              </div>
            </div>

            {/* Link columns */}
            {columns.map((col) => (
              <div key={col.heading}>
                <h3 className="mb-3.5 font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--dn-text-primary)]">
                  {col.heading}
                </h3>
                <ul className="space-y-2.5">
                  {col.links.map((link) => (
                    <li key={link.label}>
                      {link.to ? (
                        <Link
                          to={link.to}
                          className="text-xs font-medium text-[var(--dn-text-secondary)] transition-colors hover:text-[var(--dn-text-primary)]"
                        >
                          {link.label}
                        </Link>
                      ) : (
                        <a
                          href={link.href}
                          target={link.external ? '_blank' : undefined}
                          rel={link.external ? 'noopener noreferrer' : undefined}
                          className="text-xs font-medium text-[var(--dn-text-secondary)] transition-colors hover:text-[var(--dn-text-primary)]"
                        >
                          {link.label}
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </AnimatedContent>

          {/* Integrated Oversized Editorial Interactive Wordmark */}
          <div
            ref={wordmarkStageRef}
            onPointerMove={handlePointerMove}
            onPointerLeave={handlePointerLeave}
            style={{
              '--ft-x': '50%',
              '--ft-y': '50%',
              '--ft-glow-op': '0',
              '--ft-grid-op': '0.16',
            }}
            className="relative mt-10 overflow-hidden border-t border-[var(--dn-border-subtle)] py-8 text-center sm:py-10"
          >
            {/* Localized cursor-following spotlight & animated ambient lighting */}
            <div
              data-footer-glow="a"
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-6 left-[18%] h-32 w-80 rounded-full blur-3xl"
              style={{
                background:
                  'radial-gradient(ellipse at center, rgba(139, 92, 246, 0.16) 0%, transparent 72%)',
              }}
            />
            <div
              data-footer-glow="b"
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-6 right-[18%] h-32 w-80 rounded-full blur-3xl"
              style={{
                background:
                  'radial-gradient(ellipse at center, rgba(103, 232, 249, 0.09) 0%, transparent 72%)',
              }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 transition-opacity duration-500"
              style={{
                opacity: prefersReducedMotion ? 0 : 'var(--ft-glow-op)',
                background:
                  'radial-gradient(360px circle at var(--ft-x) var(--ft-y), rgba(139, 92, 246, 0.18) 0%, rgba(103, 232, 249, 0.07) 45%, transparent 72%)',
              }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 transition-opacity duration-500"
              style={{
                opacity: prefersReducedMotion ? 0.16 : 'var(--ft-grid-op)',
                backgroundImage:
                  'radial-gradient(rgba(139, 92, 246, 0.25) 1px, transparent 1px)',
                backgroundSize: '20px 20px',
                maskImage:
                  'radial-gradient(280px circle at var(--ft-x) var(--ft-y), #000 0%, transparent 80%)',
                WebkitMaskImage:
                  'radial-gradient(280px circle at var(--ft-x) var(--ft-y), #000 0%, transparent 80%)',
              }}
            />

            <Magnet
              padding={64}
              magnetStrength={14}
              maxOffset={6}
              disabled={prefersReducedMotion}
              wrapperClassName="relative z-10 w-full"
            >
              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, y: 14, scale: 0.985 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.35 }}
                transition={{ duration: 0.55, ease: DN_EASE }}
                className="select-none"
              >
                <VariableProximity
                  label="DevNote"
                  containerRef={wordmarkStageRef}
                  fromFontVariationSettings="'wght' 420, 'opsz' 36"
                  toFontVariationSettings="'wght' 900, 'opsz' 144"
                  radius={160}
                  falloff="gaussian"
                  smoothing={0.22}
                  scale={1.06}
                  lift={0.055}
                  fromColor="var(--dn-text-primary)"
                  toColor="var(--dn-brand-primary-text)"
                  disabled={prefersReducedMotion}
                  className="text-[clamp(4.25rem,17vw,13.5rem)] leading-[0.88] tracking-[-0.045em]"
                />
              </motion.div>
            </Magnet>
          </div>

          <div className="border-t border-[var(--dn-border-subtle)] pt-6 text-center">
            <p className="text-xs text-[var(--dn-text-muted)]">
              © {new Date().getFullYear()} DevNote. Engineered by Abhinivesh S and DevaHarsheni.
            </p>
          </div>
        </div>
      </footer>
    </MotionConfig>
  );
}
