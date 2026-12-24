import { useState } from 'react';
import { Search, Flame, Clock, Info } from 'lucide-react';

/**
 * 🎓 TEACHING MOMENT: ConfigurationStep.jsx
 * 
 * WHY THIS EXISTS:
 * Aligning the project with the correct tech stack and setting developer priorities early
 * establishes clean dashboard filters.
 * 
 * DESIGN DETAILS:
 * - Tech badges act as toggles. Clicking one adds or removes it from the array.
 * - Priority is represented as high-contrast selection pills (Red, Indigo, Slate).
 */
export default function ConfigurationStep({ projectData, onChange }) {
  const [searchTerm, setSearchTerm] = useState('');

  const suggestedTechs = [
    'React', 'Next.js', 'Node.js', 'Tailwind CSS', 'PostgreSQL', 
    'TypeScript', 'Python', 'Go', 'Docker', 'MongoDB', 
    'Redis', 'GraphQL', 'OpenAI', 'Swift', 'Kotlin', 'Rust'
  ];

  const handleTechToggle = (tech) => {
    const isSelected = projectData.techStack.includes(tech);
    let updatedStack;
    if (isSelected) {
      updatedStack = projectData.techStack.filter((t) => t !== tech);
    } else {
      updatedStack = [...projectData.techStack, tech];
    }
    onChange({ techStack: updatedStack });
  };

  const filteredTechs = suggestedTechs.filter((tech) =>
    tech.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const priorities = ['High', 'Medium', 'Low'];
  const priorityStyles = {
    High: 'border-red-500/40 bg-red-500/15 text-red-400',
    Medium: 'border-[var(--dn-brand-primary)]/40 bg-[var(--dn-brand-primary-subtle)] text-[var(--dn-brand-primary-text)]',
    Low: 'border-[var(--dn-border-strong)] bg-[var(--dn-bg-elevated)] text-[var(--dn-text-primary)]'
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      {/* Configuration Inputs */}
      <div className="space-y-5 lg:col-span-2">
        <h3 className="text-base font-semibold text-[var(--dn-text-primary)]">Configure Stack</h3>

        {/* Tech Stack Selector */}
        <div>
          <label className="mb-2 block text-[11px] font-medium uppercase tracking-wider text-[var(--dn-text-muted)]">
            Select Technologies <span className="text-[var(--dn-status-error)]">*</span>
          </label>

          {/* Search Input */}
          <div className="relative mb-3.5">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-[var(--dn-text-muted)]">
              <Search size={14} />
            </div>
            <input
              type="text"
              placeholder="Search technologies (e.g. React, Docker...)"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="h-10 w-full rounded-[var(--dn-radius-md)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)] pl-9 pr-3 text-sm text-[var(--dn-text-primary)] placeholder:text-[var(--dn-text-muted)] outline-none transition focus:border-[var(--dn-brand-primary)]"
            />
          </div>

          {/* Technology Badges Grid */}
          <div className="mb-4 flex flex-wrap gap-2">
            {filteredTechs.map((tech) => {
              const isSelected = projectData.techStack.includes(tech);
              return (
                <button
                  key={tech}
                  type="button"
                  onClick={() => handleTechToggle(tech)}
                  className={`rounded-[var(--dn-radius-md)] border px-3 py-1.5 text-xs font-medium transition ${
                    isSelected
                      ? 'border-[var(--dn-brand-primary)] bg-[var(--dn-brand-primary-subtle)] text-[var(--dn-brand-primary-text)]'
                      : 'border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)] text-[var(--dn-text-secondary)] hover:border-[var(--dn-border-strong)] hover:text-[var(--dn-text-primary)]'
                  }`}
                >
                  {tech}
                </button>
              );
            })}
            {filteredTechs.length === 0 && (
              <span className="py-1 text-xs font-medium text-[var(--dn-text-muted)]">No matches found for &ldquo;{searchTerm}&rdquo;</span>
            )}
          </div>

          {/* Selected stack tags helper list */}
          {projectData.techStack.length > 0 && (
            <div className="rounded-[var(--dn-radius-md)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] p-3">
              <span className="mb-2 block font-mono text-[10px] font-semibold uppercase tracking-widest text-[var(--dn-text-muted)]">Selected Tech Stack</span>
              <div className="flex flex-wrap gap-1.5">
                {projectData.techStack.map((tech) => (
                  <span
                    key={tech}
                    className="inline-flex items-center gap-1 rounded-[var(--dn-radius-sm)] border border-[var(--dn-brand-primary)]/30 bg-[var(--dn-brand-primary-subtle)] px-2 py-0.5 font-mono text-[11px] font-medium text-[var(--dn-brand-primary-text)]"
                  >
                    {tech}
                    <button
                      type="button"
                      onClick={() => handleTechToggle(tech)}
                      className="ml-1 text-[11px] font-bold text-[var(--dn-brand-primary-text)] hover:text-[var(--dn-text-primary)]"
                      aria-label={`Remove ${tech}`}
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Priority Selection */}
        <div>
          <label className="mb-2 block text-[11px] font-medium uppercase tracking-wider text-[var(--dn-text-muted)]">
            Project Priority
          </label>
          <div className="flex max-w-md gap-2.5">
            {priorities.map((priority) => {
              const isSelected = projectData.priority === priority;
              return (
                <button
                  key={priority}
                  type="button"
                  onClick={() => onChange({ priority })}
                  className={`flex-1 rounded-[var(--dn-radius-md)] border py-2.5 text-xs font-semibold transition-all ${
                    isSelected
                      ? priorityStyles[priority]
                      : 'border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)] text-[var(--dn-text-secondary)] hover:bg-[var(--dn-bg-elevated)] hover:text-[var(--dn-text-primary)]'
                  }`}
                >
                  {priority}
                </button>
              );
            })}
          </div>
        </div>

        {/* Estimated Duration */}
        <div>
          <label htmlFor="estDuration" className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-[var(--dn-text-muted)]">
            Estimated Duration / Time Estimate
          </label>
          <div className="relative">
            <input
              id="estDuration"
              type="text"
              placeholder="e.g. 3 months, 6 weeks, etc."
              value={projectData.estimatedDuration}
              onChange={(e) => onChange({ estimatedDuration: e.target.value })}
              className="h-10 w-full rounded-[var(--dn-radius-md)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)] px-3 pr-9 text-sm text-[var(--dn-text-primary)] placeholder:text-[var(--dn-text-muted)] outline-none transition focus:border-[var(--dn-brand-primary)]"
            />
            <Clock size={14} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[var(--dn-text-muted)]" />
          </div>
        </div>
      </div>

      {/* Developer Tip Sidebar */}
      <div className="flex h-fit flex-col gap-4 rounded-[var(--dn-radius-lg)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] p-5 lg:col-span-1">
        <div className="flex items-start gap-2.5">
          <Flame size={18} className="mt-0.5 shrink-0 text-[var(--dn-brand-primary-text)]" />
          <div>
            <h4 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--dn-text-primary)]">Developer Tip</h4>
            <p className="mt-1 text-xs leading-relaxed text-[var(--dn-text-secondary)]">
              Selecting your primary stack helps organize project browsing and technology filters across the workspace.
            </p>
          </div>
        </div>

        <div className="mt-2 flex items-start gap-2 border-t border-[var(--dn-border-subtle)] pt-3">
          <Info size={14} className="mt-0.5 shrink-0 text-[var(--dn-brand-primary-text)]" />
          <span className="text-[11px] leading-relaxed text-[var(--dn-text-secondary)]">
            Choose at least one technology or framework to continue to the next step.
          </span>
        </div>
      </div>
    </div>
  );
}
