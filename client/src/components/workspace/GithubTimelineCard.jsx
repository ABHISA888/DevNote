import { Calendar, Clock, DownloadCloud, GitCommit } from 'lucide-react';
import { Github } from '../common/BrandIcons';

export default function GithubTimelineCard({ project }) {
  if (!project || !project.githubUrl) return null;

  const formatDate = (dateStr) => {
    if (!dateStr) return 'Not available';
    return new Date(dateStr).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const getRepositoryAge = (createdDateStr) => {
    if (!createdDateStr) return 'N/A';
    const created = new Date(createdDateStr);
    const now = new Date();
    const diffDays = Math.ceil(Math.abs(now - created) / (1000 * 60 * 60 * 24));

    if (diffDays < 30) return `${diffDays} day${diffDays !== 1 ? 's' : ''}`;

    const diffMonths = Math.floor(diffDays / 30.4375);
    if (diffMonths < 12) return `${diffMonths} month${diffMonths !== 1 ? 's' : ''}`;

    const diffYears = Math.floor(diffMonths / 12);
    const remainingMonths = diffMonths % 12;
    if (remainingMonths === 0) return `${diffYears} yr${diffYears !== 1 ? 's' : ''}`;
    return `${diffYears} yr${diffYears !== 1 ? 's' : ''} ${remainingMonths} mo${remainingMonths !== 1 ? 's' : ''}`;
  };

  const timelineEvents = [
    {
      key: 'latest-commit',
      title: 'Latest Commit',
      date: project.latestCommitDate || project.lastPushAt,
      description: project.latestCommitMessage
        ? `"${project.latestCommitMessage.substring(0, 56)}${project.latestCommitMessage.length > 56 ? '...' : ''}"${project.latestCommitSha ? ` (${project.latestCommitSha.substring(0, 7)})` : ''}`
        : 'No commit summary cached',
      icon: GitCommit,
    },
    {
      key: 'repo-created',
      title: 'Repository Created',
      date: project.repositoryCreatedAt,
      description: 'Initial upstream GitHub creation',
      icon: Calendar,
    },
    {
      key: 'project-imported',
      title: 'Connected to DevNote',
      date: project.createdAt,
      description: 'Repository linked to project workspace',
      icon: DownloadCloud,
    },
    {
      key: 'project-started',
      title: 'Scheduled Start',
      date: project.startDate,
      description: 'Project timeline kickoff date',
      icon: Clock,
    },
  ].filter((e) => e.date);

  return (
    <section
      aria-labelledby="workspace-gh-timeline-heading"
      className="rounded-[var(--dn-radius-xl)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] p-5 shadow-[var(--dn-shadow-xs)]"
    >
      <div className="mb-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Github size={15} className="text-[var(--dn-text-primary)]" />
          <h3 id="workspace-gh-timeline-heading" className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--dn-text-muted)]">
            GitHub Activity &amp; Info
          </h3>
        </div>
        {project.primaryLanguage && (
          <span className="rounded-[var(--dn-radius-sm)] border border-[var(--dn-brand-primary)]/30 bg-[var(--dn-brand-primary-subtle)] px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--dn-brand-primary-text)]">
            {project.primaryLanguage}
          </span>
        )}
      </div>

      {(project.repositoryCreatedAt || project.license) && (
        <div className="mb-4 grid grid-cols-2 gap-3 border-b border-[var(--dn-border-subtle)] pb-4">
          {project.repositoryCreatedAt && (
            <div>
              <span className="block font-mono text-[9px] font-medium uppercase tracking-wider text-[var(--dn-text-muted)]">
                Repository Age
              </span>
              <span className="font-mono text-xs font-semibold text-[var(--dn-text-primary)]">
                {getRepositoryAge(project.repositoryCreatedAt)}
              </span>
            </div>
          )}
          {project.license && (
            <div className="min-w-0">
              <span className="block font-mono text-[9px] font-medium uppercase tracking-wider text-[var(--dn-text-muted)]">
                License
              </span>
              <span className="block truncate font-mono text-xs font-semibold text-[var(--dn-text-primary)]" title={project.license}>
                {project.license}
              </span>
            </div>
          )}
        </div>
      )}

      {project.ownerName && (
        <div className="mb-4 flex items-center gap-2.5 rounded-[var(--dn-radius-md)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] p-2.5">
          {project.ownerAvatar ? (
            <img
              src={project.ownerAvatar}
              alt={project.ownerName}
              className="h-6 w-6 rounded-full border border-[var(--dn-border-subtle)] object-cover"
            />
          ) : (
            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--dn-bg-muted)] font-mono text-[10px] font-semibold text-[var(--dn-text-primary)]">
              {project.ownerName.substring(0, 2).toUpperCase()}
            </div>
          )}
          <div className="flex min-w-0 flex-col">
            <span className="font-mono text-[9px] font-medium uppercase tracking-wider text-[var(--dn-text-muted)]">
              Repository Owner
            </span>
            <a
              href={`https://github.com/${project.ownerName}`}
              target="_blank"
              rel="noopener noreferrer"
              className="truncate font-mono text-xs font-semibold text-[var(--dn-text-primary)] hover:text-[var(--dn-brand-primary-text)]"
            >
              @{project.ownerName}
            </a>
          </div>
        </div>
      )}

      {timelineEvents.length > 0 && (
        <div className="relative ml-2.5 space-y-4 border-l border-[var(--dn-border-default)] pl-4">
          {timelineEvents.map((event) => {
            const Icon = event.icon;
            return (
              <div key={event.key} className="relative">
                <span className="absolute -left-[26px] top-0.5 flex h-5 w-5 items-center justify-center rounded-full border border-[var(--dn-border-default)] bg-[var(--dn-bg-elevated)] text-[var(--dn-brand-primary-text)]">
                  <Icon size={10} />
                </span>
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[var(--dn-text-primary)]">
                      {event.title}
                    </span>
                    <span className="font-mono text-[10px] text-[var(--dn-text-muted)]">
                      {formatDate(event.date)}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-[var(--dn-text-secondary)]">
                    {event.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
