import { useState, useEffect } from 'react';
import { Calendar, Clock, BellRing, Search, Trash2, Loader2, Plus, Check } from 'lucide-react';
import { projectService } from '../../../services/api/projectService';
import toast from 'react-hot-toast';

export default function TimelineStep({ projectData, onChange }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [selectedRole, setSelectedRole] = useState('Viewer');

  // Debounced search on GitHub
  useEffect(() => {
    if (!searchQuery || searchQuery.trim().length < 2) {
      setSearchResults([]);
      return;
    }

    const searchTimer = setTimeout(async () => {
      try {
        setSearching(true);
        const res = await projectService.searchGithubUsers(searchQuery);
        if (res.success) {
          setSearchResults(res.items || []);
        }
      } catch (err) {
        console.error('Github search error:', err);
      } finally {
        setSearching(false);
      }
    }, 450);

    return () => clearTimeout(searchTimer);
  }, [searchQuery]);

  const handleAddMember = (user) => {
    // Check if already added
    const alreadyAdded = (projectData.teamMembers || []).some(
      (m) => m.githubUsername.toLowerCase() === user.login.toLowerCase()
    );
    if (alreadyAdded) {
      toast.error('User already added to team list');
      return;
    }

    const newMember = {
      githubUsername: user.login,
      displayName: user.login,
      githubAvatar: user.avatar_url,
      githubUrl: user.html_url,
      role: selectedRole
    };

    onChange({ teamMembers: [...(projectData.teamMembers || []), newMember] });
    setSearchQuery('');
    setSearchResults([]);
    toast.success(`Added @${user.login} as ${selectedRole}`);
  };

  const handleRemoveMember = (username) => {
    const updated = (projectData.teamMembers || []).filter(
      (m) => m.githubUsername.toLowerCase() !== username.toLowerCase()
    );
    onChange({ teamMembers: updated });
    toast.success(`Removed @${username}`);
  };

  const handleRoleChange = (username, role) => {
    const updated = (projectData.teamMembers || []).map((m) => {
      if (m.githubUsername.toLowerCase() === username.toLowerCase()) {
        return { ...m, role };
      }
      return m;
    });
    onChange({ teamMembers: updated });
  };

  const handleStatusChange = (e) => {
    onChange({ status: e.target.value });
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      {/* Form Fields */}
      <div className="space-y-5 lg:col-span-2">
        <h3 className="text-base font-semibold text-[var(--dn-text-primary)]">Timeline &amp; Schedule</h3>

        {/* Status Dropdown */}
        <div>
          <label htmlFor="projStatus" className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-[var(--dn-text-muted)]">
            Project Status
          </label>
          <select
            id="projStatus"
            value={projectData.status || 'Todo'}
            onChange={handleStatusChange}
            className="h-10 w-full rounded-[var(--dn-radius-md)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)] px-3 text-xs font-medium text-[var(--dn-text-primary)] outline-none transition focus:border-[var(--dn-brand-primary)]"
          >
            <option value="Todo">Todo</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
            <option value="In Review">In Review</option>
          </select>
        </div>

        {/* Start Date & Deadline Date fields */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="startDate" className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-[var(--dn-text-muted)]">
              Start Date
            </label>
            <div className="relative">
              <input
                id="startDate"
                type="date"
                value={projectData.startDate}
                onChange={(e) => onChange({ startDate: e.target.value })}
                className="h-10 w-full rounded-[var(--dn-radius-md)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)] px-3 text-xs font-medium text-[var(--dn-text-primary)] outline-none transition focus:border-[var(--dn-brand-primary)]"
              />
              <Calendar size={14} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[var(--dn-text-muted)]" />
            </div>
          </div>

          <div>
            <label htmlFor="deadline" className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-[var(--dn-text-muted)]">
              Deadline <span className="text-[var(--dn-status-error)]">*</span>
            </label>
            <div className="relative">
              <input
                id="deadline"
                type="date"
                required
                value={projectData.deadline}
                onChange={(e) => onChange({ deadline: e.target.value })}
                className="h-10 w-full rounded-[var(--dn-radius-md)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)] px-3 text-xs font-medium text-[var(--dn-text-primary)] outline-none transition focus:border-[var(--dn-brand-primary)]"
              />
              <Calendar size={14} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[var(--dn-text-muted)]" />
            </div>
          </div>
        </div>

        {/* Reminders Toggle & Config */}
        <div className="rounded-[var(--dn-radius-lg)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] p-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <BellRing size={16} className="text-[var(--dn-brand-primary-text)]" />
              <div className="flex flex-col">
                <span className="text-xs font-semibold text-[var(--dn-text-primary)]">Reminders Schedule</span>
                <span className="text-[11px] text-[var(--dn-text-muted)]">Notify team members before deadlines approach</span>
              </div>
            </div>
            {/* Toggle Switch */}
            <button
              type="button"
              role="switch"
              aria-checked={Boolean(projectData.reminderToggle)}
              onClick={() => onChange({ reminderToggle: !projectData.reminderToggle })}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out outline-none ${
                projectData.reminderToggle ? 'bg-[var(--dn-brand-primary-btn)]' : 'bg-[var(--dn-bg-elevated)] border border-[var(--dn-border-default)]'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                  projectData.reminderToggle ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {projectData.reminderToggle && (
            <div className="mt-3.5 flex items-center gap-3 border-t border-[var(--dn-border-subtle)] pt-3">
              <span className="text-xs font-medium text-[var(--dn-text-secondary)]">Send reminder notifications:</span>
              <select
                value={projectData.reminderDaysBefore}
                onChange={(e) => onChange({ reminderDaysBefore: parseInt(e.target.value, 10) })}
                className="h-8 rounded-[var(--dn-radius-md)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-elevated)] px-2.5 text-xs font-semibold text-[var(--dn-text-primary)] outline-none focus:border-[var(--dn-brand-primary)]"
              >
                <option value={1}>1 day before</option>
                <option value={3}>3 days before</option>
                <option value={5}>5 days before</option>
                <option value={7}>7 days before</option>
              </select>
            </div>
          )}
        </div>

        {/* Team Members Assignment (Real GitHub Search & Add) */}
        <div className="space-y-3">
          <label className="mb-1 block text-[11px] font-medium uppercase tracking-wider text-[var(--dn-text-muted)]">
            Assign Team Members (Optional)
          </label>

          {/* GitHub Search box */}
          <div className="flex gap-2">
            <div className="relative flex-1">
              <input
                type="text"
                placeholder="Search GitHub username to add..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-10 w-full rounded-[var(--dn-radius-md)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)] pl-9 pr-10 text-sm text-[var(--dn-text-primary)] placeholder:text-[var(--dn-text-muted)] outline-none transition focus:border-[var(--dn-brand-primary)]"
              />
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--dn-text-muted)]" />
              {searching && (
                <Loader2 size={15} className="absolute right-3 top-1/2 -translate-y-1/2 animate-spin text-[var(--dn-text-muted)]" />
              )}
            </div>

            <select
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
              className="h-10 cursor-pointer rounded-[var(--dn-radius-md)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)] px-3 text-xs font-semibold text-[var(--dn-text-primary)] outline-none transition focus:border-[var(--dn-brand-primary)]"
            >
              <option value="Viewer">Viewer</option>
              <option value="Editor">Editor</option>
            </select>
          </div>

          {/* Github Search Results Dropdown/Box */}
          {searchResults.length > 0 && (
            <div className="max-h-48 space-y-0.5 overflow-y-auto rounded-[var(--dn-radius-md)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-elevated)] p-1 shadow-xl">
              {searchResults.slice(0, 5).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleAddMember(item)}
                  className="flex w-full items-center justify-between rounded-[var(--dn-radius-sm)] px-3 py-2 text-left text-xs font-medium text-[var(--dn-text-primary)] transition hover:bg-[var(--dn-bg-surface)]"
                >
                  <div className="flex items-center gap-2">
                    <img
                      src={item.avatar_url}
                      alt={item.login}
                      className="h-6 w-6 rounded-full border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)]"
                    />
                    <span>{item.login}</span>
                  </div>
                  <span className="rounded bg-[var(--dn-brand-primary-subtle)] px-2 py-0.5 text-[10px] font-semibold text-[var(--dn-brand-primary-text)]">
                    Add
                  </span>
                </button>
              ))}
            </div>
          )}

          {/* Phase 3F: Suggested GitHub Contributors */}
          {projectData.suggestedContributors && projectData.suggestedContributors.length > 0 && (
            <div className="space-y-2 rounded-[var(--dn-radius-lg)] border border-[var(--dn-brand-primary)]/25 bg-[var(--dn-brand-primary-subtle)] p-3.5">
              <span className="block font-mono text-[10px] font-semibold uppercase tracking-widest text-[var(--dn-brand-primary-text)]">
                Suggested from GitHub Contributors
              </span>
              <div className="flex flex-wrap gap-2">
                {projectData.suggestedContributors.slice(0, 10).map((contrib) => {
                  const isAdded = (projectData.teamMembers || []).some(
                    (m) => m.githubUsername.toLowerCase() === contrib.githubUsername.toLowerCase()
                  );
                  return (
                    <button
                      key={contrib.githubUsername}
                      type="button"
                      disabled={isAdded}
                      onClick={() => {
                        const newMember = {
                          githubUsername: contrib.githubUsername,
                          displayName: contrib.githubUsername,
                          githubAvatar: contrib.githubAvatar,
                          githubUrl: contrib.githubUrl,
                          role: 'Viewer'
                        };
                        onChange({ teamMembers: [...(projectData.teamMembers || []), newMember] });
                        toast.success(`Added @${contrib.githubUsername} to team`);
                      }}
                      className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition ${
                        isAdded
                          ? 'cursor-not-allowed border-emerald-500/30 bg-emerald-500/15 text-emerald-400 opacity-90'
                          : 'border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)] text-[var(--dn-text-primary)] hover:border-[var(--dn-border-strong)] hover:bg-[var(--dn-bg-elevated)]'
                      }`}
                    >
                      <img
                        src={contrib.githubAvatar}
                        alt={contrib.githubUsername}
                        className="h-4 w-4 rounded-full border border-[var(--dn-border-subtle)]"
                      />
                      <span>{contrib.githubUsername}</span>
                      {!isAdded && <Plus size={11} className="text-[var(--dn-text-muted)]" />}
                      {isAdded && <Check size={11} className="text-emerald-400" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Currently Added Team Members List */}
          <div className="space-y-2 pt-1">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-[var(--dn-text-muted)]">
              Added Team Members ({(projectData.teamMembers || []).length})
            </span>
            {(!projectData.teamMembers || projectData.teamMembers.length === 0) ? (
              <p className="rounded-[var(--dn-radius-md)] border border-dashed border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)] p-4 text-center text-xs text-[var(--dn-text-muted)]">
                No team members added yet. Search a GitHub user above to invite them.
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {projectData.teamMembers.map((member) => (
                  <div
                    key={member.githubUsername}
                    className="flex items-center justify-between rounded-[var(--dn-radius-md)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] p-2.5"
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <img
                        src={member.githubAvatar}
                        alt={member.githubUsername}
                        className="h-7 w-7 rounded-full border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)]"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold leading-snug text-[var(--dn-text-primary)]">
                          {member.githubUsername}
                        </p>
                        <select
                          value={member.role}
                          onChange={(e) => handleRoleChange(member.githubUsername, e.target.value)}
                          className="mt-0.5 cursor-pointer rounded border border-transparent bg-[var(--dn-brand-primary-subtle)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--dn-brand-primary-text)] focus:border-[var(--dn-brand-primary)] focus:outline-none"
                        >
                          <option value="Viewer">Viewer</option>
                          <option value="Editor">Editor</option>
                        </select>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveMember(member.githubUsername)}
                      className="rounded p-1 text-[var(--dn-text-muted)] transition hover:bg-red-500/10 hover:text-[var(--dn-status-error)]"
                      title="Remove member"
                      aria-label={`Remove ${member.githubUsername}`}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Pro Tip Sidebar */}
      <div className="flex h-fit flex-col gap-4 rounded-[var(--dn-radius-lg)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] p-5 lg:col-span-1">
        <div className="flex items-start gap-2.5">
          <Clock size={18} className="mt-0.5 shrink-0 text-[var(--dn-brand-primary-text)]" />
          <div>
            <h4 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--dn-text-primary)]">Timeline Note</h4>
            <p className="mt-1 text-xs leading-relaxed text-[var(--dn-text-secondary)]">
              Clear deadlines help keep task priorities aligned across your project team.
            </p>
          </div>
        </div>

        <div className="mt-2 space-y-2 border-t border-[var(--dn-border-subtle)] pt-3">
          <h5 className="font-mono text-[10px] font-semibold uppercase tracking-widest text-[var(--dn-text-muted)]">Collaborator Roles</h5>
          <p className="text-[11px] leading-relaxed text-[var(--dn-text-secondary)]">
            Assign <span className="font-medium text-[var(--dn-text-primary)]">Editor</span> to allow updates, or <span className="font-medium text-[var(--dn-text-primary)]">Viewer</span> for read-only access.
          </p>
        </div>
      </div>
    </div>
  );
}
