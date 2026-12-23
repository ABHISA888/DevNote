import { Key, ShieldCheck, Lock } from 'lucide-react';
import { useScrollReveal } from '../../hooks/useScrollReveal';

const envFeatures = [
  {
    icon: Lock,
    title: 'AES-256-GCM Secret Storage',
    desc: 'Secret values are encrypted at rest with per-record initialization vectors and authentication tags rather than stored as plaintext.',
  },
  {
    icon: Key,
    title: 'Environment Separation',
    desc: 'Organize keys cleanly across Development, Testing, and Production targets with duplicate-key protection.',
  },
  {
    icon: ShieldCheck,
    title: 'Owner-Only Secret Reveal',
    desc: 'Secrets stay masked in list and update responses; only authenticated project Owners can explicitly reveal and copy values.',
  },
];

function VaultPanel() {
  return (
    <div className="overflow-hidden rounded-[var(--dn-radius-xl)] border border-[#242b27] bg-[#101413] text-[#F8F7F4] shadow-[var(--dn-shadow-md)]">
      <div className="flex items-center justify-between border-b border-[#242b27] bg-[#171c19] px-4 py-3">
        <div className="flex items-center gap-2">
          <Lock size={13} className="text-[#C5A477]" aria-hidden="true" />
          <span className="font-mono text-xs text-[#C9C5BC]">env-vault • Production</span>
        </div>
        <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-[#6D9787]">
          AES-256-GCM
        </span>
      </div>

      <div className="divide-y divide-[#242b27] p-4 font-mono text-xs">
        {[
          { key: 'MONGODB_URI', state: 'Encrypted secret', value: '••••••••••••••' },
          { key: 'ENV_ENCRYPTION_KEY', state: 'Encrypted secret', value: '••••••••••••••' },
          { key: 'CLIENT_URL', state: 'Plaintext config', value: 'https://devnotetool.vercel.app' },
          { key: 'NODE_ENV', state: 'Plaintext config', value: 'production' },
        ].map((row) => (
          <div
            key={row.key}
            className="flex flex-wrap items-center justify-between gap-2 py-3 first:pt-1 last:pb-1"
          >
            <div>
              <p className="font-semibold text-[#F8F7F4]">{row.key}</p>
              <p className="mt-0.5 text-[10px] text-[#9A988F]">{row.state}</p>
            </div>
            <span className="rounded-[var(--dn-radius-sm)] border border-[#28302b] bg-[#202622] px-2.5 py-1 text-[11px] text-[#C9C5BC]">
              {row.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function EnvironmentSection() {
  const { ref, isVisible } = useScrollReveal();

  return (
    <section className="border-b border-[var(--dn-border-subtle)] bg-[var(--dn-bg-subtle)]/55 py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div
          ref={ref}
          data-visible={isVisible ? 'true' : 'false'}
          className="dn-reveal grid items-center gap-12 lg:grid-cols-2 lg:gap-16"
        >
          <div>
            <VaultPanel />
          </div>

          <div className="space-y-8">
            <div className="space-y-3">
              <p className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-[var(--dn-accent-champagne-text)]">
                Security Architecture
              </p>
              <h2 className="text-2xl font-semibold tracking-[-0.025em] text-[var(--dn-text-primary)] sm:text-3xl">
                Disciplined handling for environment configuration
              </h2>
              <p className="text-sm leading-relaxed text-[var(--dn-text-secondary)]">
                Keep non-secret configuration visible to collaborators while isolating sensitive credentials under strict Owner-only controls.
              </p>
            </div>

            <div className="space-y-5">
              {envFeatures.map(({ icon: Icon, title, desc }) => (
                <div key={title} className="flex items-start gap-3.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--dn-radius-lg)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] text-[var(--dn-brand-primary)]">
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
        </div>
      </div>
    </section>
  );
}
