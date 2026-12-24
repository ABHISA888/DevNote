import { useEffect, useState } from 'react';
import { Heart, Globe, Lock, ShieldCheck, CheckCircle2, Loader2 } from 'lucide-react';
import { Github } from '../../common/BrandIcons';
import { projectService } from '../../../services/api/projectService';
import toast from 'react-hot-toast';

export default function BasicInfoStep({ projectData, onChange, initialSource = 'manual' }) {
  const [importSource, setImportSource] = useState(initialSource);
  const [githubOwner, setGithubOwner] = useState('');
  const [githubRepo, setGithubRepo] = useState('');
  const [loadingRepo, setLoadingRepo] = useState(false);

  useEffect(() => {
    setImportSource(initialSource);
  }, [initialSource]);

  const setupChecklist = [
    'Use a clear, descriptive name so teammates can identify it at a glance.',
    'Write a concise description capturing the purpose and scope.',
    'Pick the correct category — it drives search filters across the dashboard.',
    'Set visibility carefully. Private projects are only accessible to invited members.',
    'Mark as Favourite to pin it to your quick-access feed.',
  ];

  const mapLanguageToCategory = (lang) => {
    if (!lang) return 'Fullstack';
    const l = lang.toLowerCase();
    if (['javascript', 'typescript', 'html', 'css', 'vue', 'react'].includes(l)) return 'Frontend';
    if (['python', 'go', 'rust', 'ruby', 'java', 'php', 'c#', 'cpp'].includes(l)) return 'Backend';
    return 'Fullstack';
  };

  const handleFetchGithubInfo = async () => {
    if (!githubOwner.trim() || !githubRepo.trim()) {
      toast.error('Please enter both Owner and Repository name.');
      return;
    }
    try {
      setLoadingRepo(true);
      const res = await projectService.getGithubRepoInfo(githubOwner, githubRepo);
      if (res.success) {
        toast.success('Successfully loaded GitHub repository details!');
        
        const repoDetails = res.data;
        // Phase 3E: Show languages as Tech Stack badges
        const importedLanguages = repoDetails.languages ? Object.keys(repoDetails.languages) : (repoDetails.language ? [repoDetails.language] : []);
        
        // Phase 3F: Automatically suggest Project Members from contributors
        const mappedContributors = (repoDetails.contributors || []).map(c => ({
          githubUsername: c.login,
          displayName: c.login,
          githubAvatar: c.avatar_url,
          githubUrl: c.html_url,
          role: 'Viewer'
        }));

        onChange({
          name: repoDetails.name || '',
          description: repoDetails.description || '',
          visibility: repoDetails.visibility || 'private',
          githubUrl: repoDetails.htmlUrl || '',
          deploymentUrl: repoDetails.homepage || '', // Phase 3I: deploy link
          techStack: importedLanguages.length > 0 ? importedLanguages : ['JavaScript'],
          category: mapLanguageToCategory(repoDetails.language || importedLanguages[0]),
          githubStats: {
            stars: repoDetails.stats?.stars || 0,
            forks: repoDetails.stats?.forks || 0,
            openIssues: repoDetails.stats?.openIssues || 0,
            watchers: repoDetails.stats?.watchers || 0,
            defaultBranch: repoDetails.stats?.defaultBranch || 'main',
            lastUpdated: repoDetails.stats?.lastUpdated
          },
          githubRelease: repoDetails.latestRelease || null, // Phase 3H: Releases
          suggestedContributors: mappedContributors
        });
        setImportSource('manual'); // Switch back so they can see and edit the fields
      } else {
        toast.error(res.message || 'Failed to fetch repository details.');
      }
    } catch (err) {
      console.error('Error fetching github details:', err);
      toast.error(err.response?.data?.message || 'Failed to retrieve repository details from GitHub.');
    } finally {
      setLoadingRepo(false);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">

      {/* ── Form Fields — left 2 columns ───────────────────────────────────── */}
      <div className="space-y-5 lg:col-span-2">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold text-[var(--dn-text-primary)]">Project Identity</h3>
        </div>

        {/* Source Toggle */}
        <div className="flex rounded-[var(--dn-radius-md)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)] p-1">
          <button
            type="button"
            onClick={() => setImportSource('manual')}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-[var(--dn-radius-sm)] py-1.5 text-xs font-semibold transition-all ${
              importSource === 'manual'
                ? 'bg-[var(--dn-bg-elevated)] text-[var(--dn-text-primary)]'
                : 'text-[var(--dn-text-secondary)] hover:text-[var(--dn-text-primary)]'
            }`}
          >
            Create Manually
          </button>
          <button
            type="button"
            onClick={() => setImportSource('github')}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-[var(--dn-radius-sm)] py-1.5 text-xs font-semibold transition-all ${
              importSource === 'github'
                ? 'bg-[var(--dn-bg-elevated)] text-[var(--dn-text-primary)]'
                : 'text-[var(--dn-text-secondary)] hover:text-[var(--dn-text-primary)]'
            }`}
          >
            <Github size={13} /> Import from GitHub
          </button>
        </div>

        {importSource === 'github' ? (
          <div className="space-y-4 rounded-[var(--dn-radius-lg)] border border-[var(--dn-brand-primary)]/25 bg-[var(--dn-brand-primary-subtle)] p-4">
            <h4 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--dn-brand-primary-text)]">
              GitHub Import Details
            </h4>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-[var(--dn-text-muted)]">
                  Owner / Organization
                </label>
                <input
                  type="text"
                  placeholder="e.g. facebook"
                  value={githubOwner}
                  onChange={(e) => setGithubOwner(e.target.value)}
                  className="h-10 w-full rounded-[var(--dn-radius-md)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)] px-3 text-sm text-[var(--dn-text-primary)] placeholder:text-[var(--dn-text-muted)] outline-none transition focus:border-[var(--dn-brand-primary)]"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-[var(--dn-text-muted)]">
                  Repository Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. react"
                  value={githubRepo}
                  onChange={(e) => setGithubRepo(e.target.value)}
                  className="h-10 w-full rounded-[var(--dn-radius-md)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)] px-3 text-sm text-[var(--dn-text-primary)] placeholder:text-[var(--dn-text-muted)] outline-none transition focus:border-[var(--dn-brand-primary)]"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={handleFetchGithubInfo}
              disabled={loadingRepo}
              className="flex h-10 w-full items-center justify-center gap-2 rounded-[var(--dn-radius-md)] bg-[var(--dn-brand-primary-btn)] text-xs font-semibold text-[var(--dn-text-on-brand)] transition hover:bg-[var(--dn-brand-primary-hover)] disabled:opacity-50"
            >
              {loadingRepo ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <Github size={14} />
              )}
              Load Repository Details
            </button>
          </div>
        ) : (
          <>
            {/* Project Name */}
            <div>
              <label htmlFor="projectName" className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-[var(--dn-text-muted)]">
                Project Name <span className="text-[var(--dn-status-error)]">*</span>
              </label>
              <input
                id="projectName"
                type="text"
                required
                placeholder="e.g. Spacecraft Analytics Dash"
                value={projectData.name}
                onChange={(e) => onChange({ name: e.target.value })}
                className="h-10 w-full rounded-[var(--dn-radius-md)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)] px-3 text-sm text-[var(--dn-text-primary)] placeholder:text-[var(--dn-text-muted)] outline-none transition focus:border-[var(--dn-brand-primary)]"
              />
            </div>

            {/* Description — 4 rows gives comfortable writing space */}
            <div>
              <label htmlFor="projectDesc" className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-[var(--dn-text-muted)]">
                Description <span className="text-[var(--dn-status-error)]">*</span>
              </label>
              <textarea
                id="projectDesc"
                rows={4}
                required
                placeholder="Briefly describe the purpose of this project..."
                value={projectData.description}
                onChange={(e) => onChange({ description: e.target.value })}
                className="w-full resize-none rounded-[var(--dn-radius-md)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)] px-3 py-2.5 text-sm text-[var(--dn-text-primary)] placeholder:text-[var(--dn-text-muted)] outline-none transition focus:border-[var(--dn-brand-primary)]"
              />
            </div>

            {/* Category & Visibility — 2-column row */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="projectCategory" className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-[var(--dn-text-muted)]">
                  Project Category <span className="text-[var(--dn-status-error)]">*</span>
                </label>
                <select
                  id="projectCategory"
                  value={projectData.category}
                  onChange={(e) => onChange({ category: e.target.value })}
                  className="h-10 w-full rounded-[var(--dn-radius-md)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)] px-3 text-xs font-medium text-[var(--dn-text-primary)] outline-none transition focus:border-[var(--dn-brand-primary)]"
                >
                  <option value="">Select Category</option>
                  <option value="Backend">Backend</option>
                  <option value="Frontend">Frontend</option>
                  <option value="Fullstack">Fullstack</option>
                  <option value="Mobile">Mobile</option>
                  <option value="Machine Learning">Machine Learning</option>
                  <option value="DevOps">DevOps</option>
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-[var(--dn-text-muted)]">
                  Project Visibility
                </label>
                <div className="flex h-10 overflow-hidden rounded-[var(--dn-radius-md)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)]">
                  <button
                    type="button"
                    onClick={() => onChange({ visibility: 'public' })}
                    className={`flex flex-1 items-center justify-center gap-1.5 text-xs font-semibold transition-colors ${
                      projectData.visibility === 'public'
                        ? 'bg-[var(--dn-brand-primary-btn)] text-[var(--dn-text-on-brand)]'
                        : 'text-[var(--dn-text-secondary)] hover:bg-[var(--dn-bg-elevated)] hover:text-[var(--dn-text-primary)]'
                    }`}
                  >
                    <Globe size={13} /> Public
                  </button>
                  <button
                    type="button"
                    onClick={() => onChange({ visibility: 'private' })}
                    className={`flex flex-1 items-center justify-center gap-1.5 text-xs font-semibold transition-colors ${
                      projectData.visibility === 'private'
                        ? 'bg-[var(--dn-brand-primary-btn)] text-[var(--dn-text-on-brand)]'
                        : 'text-[var(--dn-text-secondary)] hover:bg-[var(--dn-bg-elevated)] hover:text-[var(--dn-text-primary)]'
                    }`}
                  >
                    <Lock size={13} /> Private
                  </button>
                </div>
              </div>
            </div>

            {/* Favourite toggle */}
            <div>
              <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-[var(--dn-text-muted)]">
                Favourite
              </label>
              <button
                type="button"
                onClick={() => onChange({ isFavorite: !projectData.isFavorite })}
                className={`flex h-10 w-full items-center justify-center gap-2 rounded-[var(--dn-radius-md)] border text-xs font-semibold transition sm:w-1/2 ${
                  projectData.isFavorite
                    ? 'border-[var(--dn-brand-primary)]/40 bg-[var(--dn-brand-primary-subtle)] text-[var(--dn-brand-primary-text)]'
                    : 'border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)] text-[var(--dn-text-secondary)] hover:bg-[var(--dn-bg-elevated)] hover:text-[var(--dn-text-primary)]'
                }`}
              >
                <Heart size={14} className={projectData.isFavorite ? 'fill-current' : ''} />
                {projectData.isFavorite ? 'Marked as Favourite' : 'Add to Favourites'}
              </button>
            </div>
          </>
        )}
      </div>

      {/* ── Pro Tip Sidebar — right column ─────────────────────────────────── */}
      <div className="flex flex-col gap-4 rounded-[var(--dn-radius-lg)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] p-5 lg:col-span-1">
        {/* Header */}
        <div className="flex items-start gap-2.5">
          <ShieldCheck size={18} className="mt-0.5 shrink-0 text-[var(--dn-brand-primary-text)]" />
          <div>
            <h4 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--dn-text-primary)]">Guidance</h4>
            <p className="mt-1 text-xs leading-relaxed text-[var(--dn-text-secondary)]">
              A clear description saves hours of onboarding time for collaborators.
            </p>
          </div>
        </div>

        {/* Setup Checklist */}
        <div className="border-t border-[var(--dn-border-subtle)] pt-4">
          <h5 className="mb-3 font-mono text-[10px] font-semibold uppercase tracking-widest text-[var(--dn-text-muted)]">
            Setup Checklist
          </h5>
          <ul className="space-y-2.5">
            {setupChecklist.map((tip) => (
              <li key={tip} className="flex items-start gap-2 text-xs leading-relaxed text-[var(--dn-text-secondary)]">
                <CheckCircle2 size={13} className="mt-0.5 shrink-0 text-[var(--dn-brand-primary-text)]" />
                {tip}
              </li>
            ))}
          </ul>
        </div>
      </div>

    </div>
  );
}
