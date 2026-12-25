import { Pencil, AlertCircle, Layers, BookOpen, Link2 } from 'lucide-react';
import { Github, Figma } from '../../common/BrandIcons';

/**
 * 🎓 TEACHING MOMENT: ReviewStep.jsx
 * 
 * WHY THIS EXISTS:
 * A review step allows users to verify their configuration before committing it.
 * This decreases validation errors on submission and increases user confidence.
 * 
 * DESIGN DETAILS:
 * - "Edit" pencil triggers let users hop directly back to relevant steps, minimizing effort.
 */
export default function ReviewStep({ projectData, onEditStep }) {
  const integrationIcons = {
    githubUrl: Github,
    figmaUrl: Figma,
    apiDocUrl: BookOpen,
    postmanUrl: Link2,
    deploymentUrl: Layers
  };

  const integrationLabels = {
    githubUrl: 'GitHub Repository',
    figmaUrl: 'Figma Workspace',
    apiDocUrl: 'API Documentation',
    postmanUrl: 'Postman Collection',
    deploymentUrl: 'Deployment Endpoint'
  };

  // Check if any integrations were filled
  const hasIntegrations = ['githubUrl', 'figmaUrl', 'apiDocUrl', 'postmanUrl', 'deploymentUrl'].some(
    (key) => !!projectData[key]
  );

  return (
    <div className="space-y-6">
      <div className="mx-auto max-w-md py-2 text-center">
        <h3 className="text-base font-semibold text-[var(--dn-text-primary)]">Final Project Review</h3>
        <p className="mt-1 text-xs leading-relaxed text-[var(--dn-text-secondary)]">
          Double-check your configurations. You can update these details anytime inside project settings.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {/* Basic Details Card */}
        <div className="space-y-4 rounded-[var(--dn-radius-lg)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] p-5">
          <div className="flex items-center justify-between">
            <h4 className="font-mono text-[11px] font-semibold uppercase tracking-widest text-[var(--dn-text-muted)]">Basic Project Details</h4>
            <button
              type="button"
              onClick={() => onEditStep(1)}
              className="flex items-center gap-1 text-xs font-medium text-[var(--dn-brand-primary-text)] transition hover:underline"
            >
              <Pencil size={11} /> Edit
            </button>
          </div>

          <div className="space-y-3">
            <div>
              <span className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--dn-text-muted)]">Project Name</span>
              <span className="text-sm font-semibold text-[var(--dn-text-primary)]">{projectData.name}</span>
            </div>
            <div>
              <span className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--dn-text-muted)]">Description</span>
              <p className="text-xs leading-relaxed text-[var(--dn-text-secondary)]">{projectData.description}</p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <span className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--dn-text-muted)]">Category</span>
                <span className="text-xs font-medium text-[var(--dn-text-primary)]">{projectData.category}</span>
              </div>
              <div>
                <span className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--dn-text-muted)]">Visibility</span>
                <span className="text-xs font-medium capitalize text-[var(--dn-text-primary)]">{projectData.visibility}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Schedule & Duration Card */}
        <div className="space-y-4 rounded-[var(--dn-radius-lg)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] p-5">
          <div className="flex items-center justify-between">
            <h4 className="font-mono text-[11px] font-semibold uppercase tracking-widest text-[var(--dn-text-muted)]">Project Schedule</h4>
            <button
              type="button"
              onClick={() => onEditStep(4)}
              className="flex items-center gap-1 text-xs font-medium text-[var(--dn-brand-primary-text)] transition hover:underline"
            >
              <Pencil size={11} /> Edit
            </button>
          </div>

          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <span className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--dn-text-muted)]">Priority</span>
                <span className={`mt-1 inline-flex items-center rounded-[var(--dn-radius-sm)] border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                  projectData.priority === 'High'
                    ? 'border-red-500/30 bg-red-500/15 text-red-400'
                    : projectData.priority === 'Medium'
                    ? 'border-[var(--dn-brand-primary)]/30 bg-[var(--dn-brand-primary-subtle)] text-[var(--dn-brand-primary-text)]'
                    : 'border-[var(--dn-border-default)] bg-[var(--dn-bg-elevated)] text-[var(--dn-text-secondary)]'
                }`}>
                  {projectData.priority} Priority
                </span>
              </div>
              <div>
                <span className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--dn-text-muted)]">Status</span>
                <span className="mt-1 inline-flex items-center rounded-[var(--dn-radius-sm)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-elevated)] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--dn-text-secondary)]">
                  {projectData.status || 'Todo'}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <span className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--dn-text-muted)]">Start Date</span>
                <span className="font-mono text-xs font-medium text-[var(--dn-text-primary)]">{projectData.startDate || 'Not specified'}</span>
              </div>
              <div>
                <span className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--dn-text-muted)]">Deadline</span>
                <span className="font-mono text-xs font-medium text-[var(--dn-text-primary)]">{projectData.deadline}</span>
              </div>
            </div>

            <div>
              <span className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--dn-text-muted)]">Estimated Duration</span>
              <span className="text-xs font-medium text-[var(--dn-text-primary)]">{projectData.estimatedDuration || 'Not specified'}</span>
            </div>
          </div>
        </div>

        {/* Tech Stack Card */}
        <div className="space-y-4 rounded-[var(--dn-radius-lg)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] p-5">
          <div className="flex items-center justify-between">
            <h4 className="font-mono text-[11px] font-semibold uppercase tracking-widest text-[var(--dn-text-muted)]">Tech Stack</h4>
            <button
              type="button"
              onClick={() => onEditStep(2)}
              className="flex items-center gap-1 text-xs font-medium text-[var(--dn-brand-primary-text)] transition hover:underline"
            >
              <Pencil size={11} /> Edit
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {projectData.techStack.map((tech) => (
              <span
                key={tech}
                className="rounded-[var(--dn-radius-sm)] border border-[var(--dn-brand-primary)]/25 bg-[var(--dn-brand-primary-subtle)] px-2.5 py-1 font-mono text-[11px] font-medium text-[var(--dn-brand-primary-text)]"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>

        {/* Connected Resources Card */}
        <div className="space-y-4 rounded-[var(--dn-radius-lg)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] p-5">
          <div className="flex items-center justify-between">
            <h4 className="font-mono text-[11px] font-semibold uppercase tracking-widest text-[var(--dn-text-muted)]">Connected Resources</h4>
            <button
              type="button"
              onClick={() => onEditStep(3)}
              className="flex items-center gap-1 text-xs font-medium text-[var(--dn-brand-primary-text)] transition hover:underline"
            >
              <Pencil size={11} /> Edit
            </button>
          </div>

          {hasIntegrations ? (
            <div className="space-y-2.5">
              {['githubUrl', 'figmaUrl', 'apiDocUrl', 'postmanUrl', 'deploymentUrl'].map((key) => {
                const url = projectData[key];
                if (!url) return null;
                const Icon = integrationIcons[key];
                return (
                  <div key={key} className="flex items-center justify-between border-b border-[var(--dn-border-subtle)] pb-2 last:border-0 last:pb-0">
                    <div className="flex items-center gap-2">
                      <Icon size={14} className="text-[var(--dn-text-muted)]" />
                      <span className="text-xs font-medium text-[var(--dn-text-secondary)]">{integrationLabels[key]}</span>
                    </div>
                    <span className="max-w-[200px] truncate font-mono text-[11px] font-medium text-[var(--dn-brand-primary-text)]" title={url}>
                      {url}
                    </span>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex items-center gap-2 py-2 text-[var(--dn-text-muted)]">
              <AlertCircle size={14} />
              <span className="text-xs font-medium">No connected resources selected.</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
