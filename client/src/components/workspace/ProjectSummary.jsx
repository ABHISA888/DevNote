import { useState } from 'react';
import { Calendar, ChevronDown, ChevronUp, Code2, ExternalLink, Link2 } from 'lucide-react';
import { Github, Figma } from '../common/BrandIcons';

function getSafeColor(hex) {
  return typeof hex === 'string' && /^#[0-9a-f]{3,8}$/i.test(hex.trim())
    ? hex.trim()
    : '#8B5CF6';
}

function getSafeHref(url) {
  if (!url) return '';
  return url.startsWith('http://') || url.startsWith('https://') ? url : `https://${url}`;
}

export default function ProjectSummary({ project }) {
  const [expanded, setExpanded] = useState(false);

  if (!project) return null;

  const formatDate = (dateStr) => {
    if (!dateStr) return null;
    return new Date(dateStr).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const details = [
    { label: 'Category', value: project.category },
    { label: 'Visibility', value: project.visibility, capitalize: true },
    { label: 'Priority', value: project.priority },
    { label: 'Status', value: project.status },
    { label: 'Theme Color', value: project.themeColor, isColor: true },
    { label: 'Start Date', value: formatDate(project.startDate), icon: Calendar },
    { label: 'Deadline', value: formatDate(project.deadline), icon: Calendar },
    { label: 'Est. Duration', value: project.estimatedDuration },
  ].filter((item) => item.value);

  const links = [
    { label: 'GitHub Repository', value: project.githubUrl, icon: Github },
    { label: 'Live Deployment', value: project.deploymentUrl, icon: Link2 },
    { label: 'Figma Workspace', value: project.figmaUrl, icon: Figma },
    { label: 'API Documentation', value: project.apiDocUrl, icon: Link2 },
    { label: 'Postman Collection', value: project.postmanUrl, icon: Link2 },
  ].filter((item) => item.value && String(item.value).trim() !== '');

  const safeThemeColor = getSafeColor(project.themeColor);
  const isLongDesc = typeof project.description === 'string' && project.description.length > 260;

  return (
    <section
      aria-labelledby="workspace-overview-summary"
      className="rounded-[var(--dn-radius-xl)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] p-5 shadow-[var(--dn-shadow-xs)] sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--dn-border-subtle)] pb-4">
        <div>
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--dn-brand-primary-text)]">
            Workspace Summary
          </p>
          <h2 id="workspace-overview-summary" className="mt-1 text-base font-semibold tracking-tight text-[var(--dn-text-primary)]">
            Project Overview &amp; Metadata
          </h2>
        </div>

        {project.themeColor && (
          <div className="flex items-center gap-2 rounded-[var(--dn-radius-md)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] px-2.5 py-1">
            <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: safeThemeColor }} />
            <span className="font-mono text-[11px] uppercase text-[var(--dn-text-secondary)]">
              {project.themeColor}
            </span>
          </div>
        )}
      </div>

      {project.description && (
        <div className="mt-4">
          <h3 className="mb-2 font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--dn-text-muted)]">
            Description
          </h3>
          <div className="rounded-[var(--dn-radius-lg)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] p-3.5">
            <p className={`text-sm leading-relaxed text-[var(--dn-text-secondary)] ${isLongDesc && !expanded ? 'line-clamp-3' : ''}`}>
              {project.description}
            </p>
            {isLongDesc && (
              <button
                type="button"
                onClick={() => setExpanded((prev) => !prev)}
                className="mt-2 inline-flex items-center gap-1 font-mono text-[11px] font-medium text-[var(--dn-brand-primary-text)] hover:underline"
              >
                {expanded ? (
                  <>
                    Show less <ChevronUp size={12} />
                  </>
                ) : (
                  <>
                    Expand description <ChevronDown size={12} />
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      )}

      {details.length > 0 && (
        <div className="mt-5">
          <h3 className="mb-2.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--dn-text-muted)]">
            Configuration
          </h3>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {details.map((item) => (
              <div
                key={item.label}
                className="flex items-center justify-between gap-3 rounded-[var(--dn-radius-md)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] px-3.5 py-2.5"
              >
                <span className="font-mono text-[10px] font-medium uppercase tracking-wider text-[var(--dn-text-muted)]">
                  {item.label}
                </span>
                {item.isColor ? (
                  <span className="flex items-center gap-1.5 font-mono text-xs font-medium uppercase text-[var(--dn-text-primary)]">
                    <span className="h-3 w-3 rounded-full border border-white/20" style={{ backgroundColor: getSafeColor(item.value) }} />
                    {item.value}
                  </span>
                ) : (
                  <span className={`font-mono text-xs font-semibold text-[var(--dn-text-primary)] ${item.capitalize ? 'capitalize' : ''}`}>
                    {item.value}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {Array.isArray(project.techStack) && project.techStack.length > 0 && (
        <div className="mt-5">
          <h3 className="mb-2.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--dn-text-muted)]">
            Technology Stack
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {project.techStack.map((tech) => (
              <span
                key={tech}
                className="inline-flex items-center gap-1.5 rounded-[var(--dn-radius-sm)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] px-2.5 py-1 font-mono text-xs font-medium text-[var(--dn-text-secondary)]"
              >
                <Code2 size={12} className="text-[var(--dn-brand-primary-text)]" />
                {tech}
              </span>
            ))}
          </div>
        </div>
      )}

      {links.length > 0 && (
        <div className="mt-5 border-t border-[var(--dn-border-subtle)] pt-4">
          <h3 className="mb-2.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--dn-text-muted)]">
            Connected Links
          </h3>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {links.map((link) => {
              const Icon = link.icon;
              return (
                <a
                  key={link.label}
                  href={getSafeHref(link.value)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between rounded-[var(--dn-radius-md)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] px-3 py-2.5 transition-colors hover:border-[var(--dn-brand-primary)]/40 hover:bg-[var(--dn-bg-subtle)]"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[var(--dn-radius-sm)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] text-[var(--dn-text-secondary)] group-hover:text-[var(--dn-brand-primary-text)]">
                      <Icon size={13} />
                    </span>
                    <span className="truncate text-xs font-medium text-[var(--dn-text-primary)]">
                      {link.label}
                    </span>
                  </div>
                  <ExternalLink size={12} className="ml-2 shrink-0 text-[var(--dn-text-muted)] group-hover:text-[var(--dn-brand-primary-text)]" />
                </a>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
