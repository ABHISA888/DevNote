import { useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { motion, MotionConfig } from 'motion/react';
import { Eye, EyeOff, Key, Lock, ShieldCheck } from 'lucide-react';
import AnimatedContent from '../reactbits/AnimatedContent';
import SplitText from '../reactbits/SplitText';
import { DN_SPRING_SNAPPY } from '../motion';
import { usePrefersReducedMotion } from '../../hooks/useScrollReveal';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const envFeatures = [
  {
    icon: Lock,
    title: 'AES-256-GCM Secret Storage',
    desc: 'Secret values are encrypted at rest with per-record random initialization vectors and 16-byte authentication tags rather than plaintext.',
  },
  {
    icon: Key,
    title: 'Environment Separation',
    desc: 'Organize Development, Testing, and Production configuration cleanly while distinguishing secret keys from non-secret config.',
  },
  {
    icon: ShieldCheck,
    title: 'Owner-Only Explicit Reveal',
    desc: 'Secrets remain masked in list and mutation responses; only authenticated project Owners can trigger explicit Cache-Control: no-store reveals.',
  },
];

const DEMO_VAULT_ROWS = [
  {
    key: 'MONGODB_URI',
    env: 'Production',
    isSecret: true,
    placeholder: 'demo-mongodb://sample-user:***@example.invalid/demo',
  },
  {
    key: 'ENV_ENCRYPTION_KEY',
    env: 'Production',
    isSecret: true,
    placeholder: 'artificial-demo-hex-value-not-a-real-key-0000',
  },
  {
    key: 'CLIENT_URL',
    env: 'Production',
    isSecret: false,
    placeholder: 'https://example.invalid',
  },
  {
    key: 'NODE_ENV',
    env: 'Production',
    isSecret: false,
    placeholder: 'production',
  },
];

function VaultInteractiveShowcase() {
  const [simulatedRole, setSimulatedRole] = useState('owner');
  const [revealedKey, setRevealedKey] = useState(null);

  const isOwner = simulatedRole === 'owner';

  const handleRoleSwitch = (nextRole) => {
    setSimulatedRole(nextRole);
    if (nextRole !== 'owner') {
      setRevealedKey(null);
    }
  };

  return (
    <div className="overflow-hidden rounded-[var(--dn-radius-xl)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)] shadow-[var(--dn-shadow-md)]">
      {/* Header Chrome */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] px-4 py-3">
        <div className="flex items-center gap-2">
          <Lock size={13} className="text-[var(--dn-brand-primary-text)]" aria-hidden="true" />
          <span className="font-mono text-xs font-medium text-[var(--dn-text-primary)]">
            env-vault &middot; Demo
          </span>
          <span className="rounded-[var(--dn-radius-sm)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--dn-text-muted)]">
            Artificial Sample
          </span>
        </div>

        {/* Simulated Role Toggle */}
        <div
          role="group"
          aria-label="Simulate project role permissions"
          className="inline-flex items-center rounded-[var(--dn-radius-md)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] p-0.5"
        >
          {[
            { id: 'owner', label: 'Owner View' },
            { id: 'editor', label: 'Editor View' },
          ].map((role) => {
            const active = simulatedRole === role.id;
            return (
              <button
                key={role.id}
                type="button"
                onClick={() => handleRoleSwitch(role.id)}
                aria-pressed={active}
                className={`relative rounded-[var(--dn-radius-sm)] px-2.5 py-1 font-mono text-[10px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)] ${
                  active
                    ? 'text-[var(--dn-brand-primary-fg)]'
                    : 'text-[var(--dn-text-muted)] hover:text-[var(--dn-text-primary)]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="vault-role-pill"
                    transition={DN_SPRING_SNAPPY}
                    aria-hidden="true"
                    className="absolute inset-0 rounded-[var(--dn-radius-sm)] bg-[var(--dn-brand-primary-btn)]"
                  />
                )}
                <span className="relative z-10">{role.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Rows */}
      <div className="divide-y divide-[var(--dn-border-subtle)] p-4 font-mono text-xs">
        {DEMO_VAULT_ROWS.map((row) => {
          const isShown = row.isSecret ? isOwner && revealedKey === row.key : true;
          return (
            <div
              key={row.key}
              className="flex flex-wrap items-center justify-between gap-2 py-3 first:pt-1 last:pb-1"
            >
              <div className="min-w-0">
                <p className="font-semibold text-[var(--dn-text-primary)]">{row.key}</p>
                <p className="mt-0.5 text-[10px] text-[var(--dn-text-muted)]">
                  {row.isSecret ? `Encrypted · ${row.env}` : `Plaintext config · ${row.env}`}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="max-w-[200px] truncate rounded-[var(--dn-radius-sm)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] px-2.5 py-1 text-[11px] text-[var(--dn-text-secondary)]">
                  {isShown ? row.placeholder : '••••••••••••••'}
                </span>

                {row.isSecret && (
                  <button
                    type="button"
                    disabled={!isOwner}
                    onClick={() => setRevealedKey(isShown ? null : row.key)}
                    title={isOwner ? 'Toggle artificial sample reveal' : 'Owner permission required'}
                    className={`inline-flex items-center gap-1 rounded-[var(--dn-radius-sm)] border px-2 py-1 text-[10px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)] ${
                      isOwner
                        ? 'border-[var(--dn-border-default)] bg-[var(--dn-bg-elevated)] text-[var(--dn-text-primary)] hover:border-[var(--dn-brand-primary)]'
                        : 'cursor-not-allowed border-[var(--dn-border-subtle)] bg-[var(--dn-bg-subtle)] text-[var(--dn-text-muted)] opacity-70'
                    }`}
                  >
                    {isShown ? (
                      <>
                        <EyeOff size={10} aria-hidden="true" />
                        <span>Hide</span>
                      </>
                    ) : (
                      <>
                        <Eye size={10} aria-hidden="true" />
                        <span>{isOwner ? 'Reveal' : 'Locked'}</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Policy Status Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)]/65 px-4 py-2 font-mono text-[10px] text-[var(--dn-text-muted)]">
        <span>
          {isOwner
            ? 'Owner role: explicit reveal allowed (Cache-Control: no-store)'
            : 'Editor role: secret values remain masked by server policy'}
        </span>
        <span className="text-[var(--dn-brand-primary-text)]">AES-256-GCM</span>
      </div>
    </div>
  );
}

export default function EnvironmentSection() {
  const sectionRef = useRef(null);
  const leftColRef = useRef(null);
  const rightColRef = useRef(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  useGSAP(
    () => {
      const root = sectionRef.current;
      const leftEl = leftColRef.current;
      const rightEl = rightColRef.current;
      if (!root || !leftEl || !rightEl || prefersReducedMotion) return undefined;

      const mm = gsap.matchMedia();
      mm.add('(min-width: 1024px)', () => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: root,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.45,
          },
        });
        tl.fromTo(leftEl, { y: 14 }, { y: -12, ease: 'none' }, 0);
        tl.fromTo(rightEl, { y: -10 }, { y: 10, ease: 'none' }, 0);

        return () => {
          tl.scrollTrigger?.kill();
          tl.kill();
        };
      });

      return () => mm.revert();
    },
    { scope: sectionRef, dependencies: [prefersReducedMotion] }
  );

  return (
    <MotionConfig reducedMotion="user">
      <section
        ref={sectionRef}
        id="environment"
        className="relative isolate scroll-mt-16 overflow-hidden border-b border-[var(--dn-border-subtle)] bg-[var(--dn-bg-subtle)]/40 py-16 sm:py-20"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 top-1/2 h-80 w-80 -translate-y-1/2 rounded-full opacity-55 blur-3xl"
          style={{
            background:
              'radial-gradient(circle, rgba(139, 92, 246, 0.14) 0%, transparent 72%)',
          }}
        />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <AnimatedContent
            distance={28}
            duration={0.65}
            trigger="scroll"
            className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16"
          >
            <div ref={leftColRef}>
              <VaultInteractiveShowcase />
            </div>

            <div ref={rightColRef} className="space-y-8">
              <div className="space-y-3">
                <p className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-[var(--dn-brand-primary-text)]">
                  Security Architecture
                </p>
                <h2 className="text-2xl font-semibold tracking-[-0.025em] text-[var(--dn-text-primary)] sm:text-3xl">
                  <span className="sr-only">
                    Disciplined handling for environment configuration
                  </span>
                  {prefersReducedMotion ? (
                    <span aria-hidden="true">
                      Disciplined handling for environment configuration
                    </span>
                  ) : (
                    <SplitText
                      tag="span"
                      text="Disciplined handling for environment configuration"
                      splitType="words"
                      effect="blur"
                      delay={24}
                      duration={0.6}
                      trigger="view"
                      threshold={0.12}
                      rootMargin="0px"
                      textAlign="left"
                      ariaHidden
                      className="block"
                    />
                  )}
                </h2>
                <p className="text-sm leading-relaxed text-[var(--dn-text-secondary)]">
                  Keep non-secret configuration visible to collaborators while isolating sensitive credentials behind encrypted storage and strict Owner-only reveal.
                </p>
              </div>

              <div className="space-y-5">
                {envFeatures.map(({ icon: Icon, title, desc }) => (
                  <div key={title} className="flex items-start gap-3.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--dn-radius-lg)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] text-[var(--dn-brand-primary-text)]">
                      <Icon size={16} aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-[var(--dn-text-primary)]">{title}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-[var(--dn-text-secondary)]">
                        {desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </AnimatedContent>
        </div>
      </section>
    </MotionConfig>
  );
}
