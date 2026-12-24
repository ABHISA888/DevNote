import { Link2, BookOpen, Layers } from 'lucide-react';
import { Github, Figma } from '../../common/BrandIcons';

/**
 * 🎓 TEACHING MOMENT: IntegrationsStep.jsx
 * 
 * WHY THIS EXISTS:
 * Integrating third-party platforms (GitHub, Figma, Postman) centralizes references.
 * Instead of searching bookmarks, a developer can click straight from the DevNote workspace page
 * to repository branches, design mockups, or endpoints.
 * 
 * DESIGN DETAILS:
 * - Brand color highlights on focus (e.g. GitHub dark, Figma purple/orange, Postman orange).
 * - Integration links are fully optional but structured correctly as URL validations later.
 */
export default function IntegrationsStep({ projectData, onChange }) {
  const integrations = [
    {
      key: 'githubUrl',
      label: 'GitHub Repository',
      placeholder: 'e.g. https://github.com/username/repo',
      icon: Github,
      color: 'text-[var(--dn-text-primary)]'
    },
    {
      key: 'figmaUrl',
      label: 'Figma Workspace URL',
      placeholder: 'e.g. https://figma.com/file/...',
      icon: Figma,
      color: 'text-orange-400'
    },
    {
      key: 'apiDocUrl',
      label: 'API Documentation URL',
      placeholder: 'e.g. https://api.project.com/docs',
      icon: BookOpen,
      color: 'text-[var(--dn-brand-primary-text)]'
    },
    {
      key: 'postmanUrl',
      label: 'Postman Collection URL',
      placeholder: 'e.g. https://postman.com/workspace/...',
      icon: Link2,
      color: 'text-orange-400'
    },
    {
      key: 'deploymentUrl',
      label: 'Deployment URL (Optional)',
      placeholder: 'e.g. https://project.vercel.app',
      icon: Layers,
      color: 'text-[var(--dn-brand-primary-text)]'
    }
  ];

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      {/* Integrations Inputs */}
      <div className="space-y-4 lg:col-span-2">
        <div>
          <h3 className="text-base font-semibold text-[var(--dn-text-primary)]">Connected Resources</h3>
          <p className="mt-1 text-xs text-[var(--dn-text-secondary)]">
            Connect external project endpoints, design boards, and repositories to centralize your workspace.
          </p>
        </div>

        <div className="space-y-3.5">
          {integrations.map((field) => {
            const Icon = field.icon;
            return (
              <div key={field.key} className="flex flex-col gap-1.5">
                <label htmlFor={field.key} className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-wider text-[var(--dn-text-muted)]">
                  <Icon size={14} className={field.color} />
                  {field.label}
                </label>
                <input
                  id={field.key}
                  type="url"
                  placeholder={field.placeholder}
                  value={projectData[field.key]}
                  onChange={(e) => onChange({ [field.key]: e.target.value })}
                  className="h-10 w-full rounded-[var(--dn-radius-md)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)] px-3 text-sm text-[var(--dn-text-primary)] placeholder:text-[var(--dn-text-muted)] outline-none transition focus:border-[var(--dn-brand-primary)]"
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* Connection Help Card */}
      <div className="flex h-fit flex-col gap-4 rounded-[var(--dn-radius-lg)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] p-5 lg:col-span-1">
        <div className="flex items-start gap-2.5">
          <Link2 size={18} className="mt-0.5 shrink-0 text-[var(--dn-brand-primary-text)]" />
          <div>
            <h4 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--dn-text-primary)]">Sync & Integrations</h4>
            <p className="mt-1 text-xs leading-relaxed text-[var(--dn-text-secondary)]">
              Connected links appear directly in your project studio cards and workspace navigation.
            </p>
          </div>
        </div>

        <div className="mt-2 space-y-2 border-t border-[var(--dn-border-subtle)] pt-3 text-xs leading-relaxed text-[var(--dn-text-secondary)]">
          <div className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--dn-brand-primary)]" />
            <span>All fields are optional.</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--dn-brand-primary)]" />
            <span>URLs can be updated anytime in project settings.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
