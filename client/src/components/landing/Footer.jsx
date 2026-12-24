import { Link } from 'react-router-dom';
import { Mail } from 'lucide-react';
import { Github } from '../common/BrandIcons';
import { DevNoteLogo } from '../brand';
import AnimatedContent from '../reactbits/AnimatedContent';

const columns = [
  {
    heading: 'Product',
    links: [
      { label: 'Capabilities', href: '#features' },
      { label: 'Workflow', href: '#workflow' },
      { label: 'Security', href: '#environment' },
      { label: 'Pricing', href: '#pricing' },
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
  return (
    <footer className="border-t border-[var(--dn-border-subtle)] bg-[var(--dn-bg-canvas)]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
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

        <div className="mt-12 border-t border-[var(--dn-border-subtle)] pt-6 text-center">
          <p className="text-xs text-[var(--dn-text-muted)]">
            © {new Date().getFullYear()} DevNote. Engineered by Abhinivesh S and DevaHarsheni.
          </p>
        </div>
      </div>
    </footer>
  );
}
