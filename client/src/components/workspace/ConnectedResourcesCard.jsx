import { BookOpen, ExternalLink, Layers, Link2 } from 'lucide-react';
import { Figma, Github } from '../common/BrandIcons';

export default function ConnectedResourcesCard({
  githubUrl,
  figmaUrl,
  apiDocUrl,
  postmanUrl,
  deploymentUrl,
}) {
  const links = [
    { label: 'GitHub Repository', url: githubUrl, icon: Github },
    { label: 'Live Deployment', url: deploymentUrl, icon: Layers },
    { label: 'Figma Design', url: figmaUrl, icon: Figma },
    { label: 'API Docs', url: apiDocUrl, icon: BookOpen },
    { label: 'Postman Collection', url: postmanUrl, icon: Link2 },
  ].filter((link) => link.url && String(link.url).trim() !== '');

  if (links.length === 0) return null;

  return (
    <section
      aria-labelledby="workspace-resources-heading"
      className="rounded-[var(--dn-radius-xl)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] p-5 shadow-[var(--dn-shadow-xs)]"
    >
      <h3 id="workspace-resources-heading" className="mb-3.5 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--dn-text-muted)]">
        Connected Resources
      </h3>
      <div className="space-y-2">
        {links.map((link) => {
          const Icon = link.icon;
          const safeUrl =
            link.url.startsWith('http://') || link.url.startsWith('https://')
              ? link.url
              : `https://${link.url}`;
          return (
            <a
              key={link.label}
              href={safeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center justify-between rounded-[var(--dn-radius-md)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] px-3 py-2.5 text-xs font-medium text-[var(--dn-text-primary)] transition-colors hover:border-[var(--dn-brand-primary)]/40 hover:bg-[var(--dn-bg-subtle)]"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <Icon size={14} className="shrink-0 text-[var(--dn-text-muted)] group-hover:text-[var(--dn-brand-primary-text)]" />
                <span className="truncate">{link.label}</span>
              </div>
              <ExternalLink size={12} className="ml-2 shrink-0 text-[var(--dn-text-muted)] group-hover:text-[var(--dn-brand-primary-text)]" />
            </a>
          );
        })}
      </div>
    </section>
  );
}
