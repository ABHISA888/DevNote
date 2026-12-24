import { AlertCircle, Calendar, Eye, GitBranch, GitFork, Star, Tag } from 'lucide-react';
import { Github } from '../common/BrandIcons';

export default function GithubStatsCard({ stats, release, githubUrl }) {
  if (!githubUrl || !stats) return null;

  const statItems = [
    { label: 'Stars', value: stats.stars || 0, icon: Star },
    { label: 'Forks', value: stats.forks || 0, icon: GitFork },
    { label: 'Open Issues', value: stats.openIssues || 0, icon: AlertCircle },
    { label: 'Watchers', value: stats.watchers || 0, icon: Eye },
  ];

  const formattedDate = stats.lastUpdated
    ? new Date(stats.lastUpdated).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : null;

  return (
    <section
      aria-labelledby="workspace-gh-stats-heading"
      className="rounded-[var(--dn-radius-xl)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] p-5 shadow-[var(--dn-shadow-xs)]"
    >
      <div className="mb-4 flex items-center gap-2">
        <Github size={15} className="text-[var(--dn-text-primary)]" />
        <h3 id="workspace-gh-stats-heading" className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--dn-text-muted)]">
          GitHub Repository Stats
        </h3>
      </div>

      <div className="mb-4 grid grid-cols-2 gap-2.5">
        {statItems.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="flex flex-col gap-1 rounded-[var(--dn-radius-md)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] p-3"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] font-medium uppercase tracking-wider text-[var(--dn-text-muted)]">
                  {item.label}
                </span>
                <Icon size={12} className="text-[var(--dn-brand-primary-text)]" />
              </div>
              <span className="font-mono text-base font-semibold text-[var(--dn-text-primary)]">
                {item.value.toLocaleString()}
              </span>
            </div>
          );
        })}
      </div>

      <div className="space-y-2 border-t border-[var(--dn-border-subtle)] pt-3 text-xs">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-[var(--dn-text-secondary)]">
            <GitBranch size={13} className="text-[var(--dn-text-muted)]" />
            <span>Default Branch</span>
          </div>
          <span className="rounded-[var(--dn-radius-sm)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--dn-text-primary)]">
            {stats.defaultBranch || 'main'}
          </span>
        </div>

        {release && (
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-[var(--dn-text-secondary)]">
              <Tag size={13} className="text-[var(--dn-text-muted)]" />
              <span>Latest Release</span>
            </div>
            {release.htmlUrl ? (
              <a
                href={release.htmlUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-[var(--dn-radius-sm)] border border-[var(--dn-brand-primary)]/30 bg-[var(--dn-brand-primary-subtle)] px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--dn-brand-primary-text)] hover:underline"
              >
                {release.tagName || release.name}
              </a>
            ) : (
              <span className="rounded-[var(--dn-radius-sm)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--dn-text-primary)]">
                {release.tagName || release.name}
              </span>
            )}
          </div>
        )}

        {formattedDate && (
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-[var(--dn-text-secondary)]">
              <Calendar size={13} className="text-[var(--dn-text-muted)]" />
              <span>Last Synced</span>
            </div>
            <span className="font-mono text-[11px] font-medium text-[var(--dn-text-primary)]">
              {formattedDate}
            </span>
          </div>
        )}
      </div>
    </section>
  );
}
