import { useState, useEffect } from 'react';
import { ExternalLink, Loader2, Plus, Trash2, UserPlus, X } from 'lucide-react';
import { projectService } from '../../services/api/projectService';
import toast from 'react-hot-toast';

function MemberRow({ member, onRoleChange, onRemove, isProjectOwner, primaryOwnerId }) {
  const memberUserId = member.user?._id ? String(member.user._id) : member.user ? String(member.user) : '';
  const isPrimaryOwner =
    member.role === 'Owner' || (primaryOwnerId && memberUserId && memberUserId === String(primaryOwnerId));

  const nameToUse = member.displayName || member.user?.name || member.githubUsername || 'Contributor';
  const initials = nameToUse
    .split(' ')
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const avatarUrl = member.githubAvatar || member.user?.avatar;

  const roleBadgeClass =
    member.role === 'Owner'
      ? 'border-[var(--dn-brand-primary)]/35 bg-[var(--dn-brand-primary-subtle)] text-[var(--dn-brand-primary-text)]'
      : member.role === 'Editor'
      ? 'border-[var(--dn-status-success-border)] bg-[var(--dn-status-success-bg)] text-[var(--dn-status-success)]'
      : 'border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] text-[var(--dn-text-secondary)]';

  return (
    <div className="flex items-center justify-between gap-3 border-b border-[var(--dn-border-subtle)] py-2.5 last:border-0">
      <div className="flex min-w-0 items-center gap-2.5">
        {avatarUrl ? (
          <img
            src={avatarUrl}
            alt={nameToUse}
            className="h-8 w-8 shrink-0 rounded-full border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] object-cover"
          />
        ) : (
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--dn-border-default)] bg-[var(--dn-bg-elevated)] font-mono text-[11px] font-semibold text-[var(--dn-brand-primary-text)]">
            {initials}
          </div>
        )}
        <div className="min-w-0">
          <p className="flex items-center gap-1.5 truncate text-xs font-semibold text-[var(--dn-text-primary)]">
            <span className="truncate">{nameToUse}</span>
            {member.githubUrl && (
              <a
                href={member.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Open GitHub profile for ${member.githubUsername || nameToUse}`}
                className="shrink-0 text-[var(--dn-text-muted)] transition-colors hover:text-[var(--dn-brand-primary-text)]"
              >
                <ExternalLink size={10} />
              </a>
            )}
          </p>
          <p className="truncate font-mono text-[10px] text-[var(--dn-text-muted)]">
            {member.githubUsername ? `@${member.githubUsername}` : member.user?.email || 'Member'}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        {isProjectOwner && !isPrimaryOwner ? (
          <>
            <select
              value={member.role}
              onChange={(e) => onRoleChange(member._id, e.target.value)}
              aria-label={`Change role for ${nameToUse}`}
              className="cursor-pointer rounded-[var(--dn-radius-sm)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-elevated)] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[var(--dn-text-primary)] outline-none focus:border-[var(--dn-brand-primary)]"
            >
              <option value="Editor">Editor</option>
              <option value="Viewer">Viewer</option>
            </select>
            <button
              type="button"
              onClick={() => onRemove(member._id)}
              className="rounded-[var(--dn-radius-sm)] p-1 text-[var(--dn-text-muted)] transition-colors hover:bg-[var(--dn-status-danger-bg)] hover:text-[var(--dn-status-danger)]"
              title="Remove member"
              aria-label={`Remove ${nameToUse}`}
            >
              <Trash2 size={12} />
            </button>
          </>
        ) : (
          <span className={`rounded-[var(--dn-radius-sm)] border px-2 py-0.5 font-mono text-[10px] font-semibold ${roleBadgeClass}`}>
            {member.role}
          </span>
        )}
      </div>
    </div>
  );
}

export default function TeamMembersCard({
  projectId,
  members = [],
  primaryOwnerId,
  isProjectOwner = false,
  onInvite,
  onRemove,
  onRoleChange,
  onOpenModal,
}) {
  const [showInviteArea, setShowInviteArea] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [selectedRole, setSelectedRole] = useState('Viewer');
  const [invitingUsername, setInvitingUsername] = useState('');

  useEffect(() => {
    if (!searchQuery || searchQuery.trim().length < 2) {
      setSearchResults([]);
      return undefined;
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

  const handleAddMember = async (username) => {
    try {
      setInvitingUsername(username);
      const res = await projectService.inviteTeamMember(projectId, username, selectedRole);
      if (res.success) {
        toast.success(`Added @${username} to the team`);
        onInvite?.(res.data);
        setSearchQuery('');
        setSearchResults([]);
        setShowInviteArea(false);
      } else {
        toast.error(res.message || 'Failed to add team member');
      }
    } catch (err) {
      console.error('Error inviting team member:', err);
      toast.error(err.response?.data?.message || 'Failed to add team member');
    } finally {
      setInvitingUsername('');
    }
  };

  const visibleAvatars = members.slice(0, 5);
  const avatarOverflow = Math.max(0, members.length - 5);

  return (
    <section
      aria-labelledby="workspace-team-heading"
      className="rounded-[var(--dn-radius-xl)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] p-5 shadow-[var(--dn-shadow-xs)]"
    >
      <div className="mb-3.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h3 id="workspace-team-heading" className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--dn-text-muted)]">
            Project Team ({members.length})
          </h3>
        </div>

        <div className="flex items-center gap-1.5">
          {onOpenModal && (
            <button
              type="button"
              onClick={onOpenModal}
              className="rounded-[var(--dn-radius-sm)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] px-2 py-0.5 font-mono text-[10px] font-medium text-[var(--dn-text-secondary)] transition-colors hover:border-[var(--dn-border-strong)] hover:text-[var(--dn-text-primary)]"
            >
              Manage
            </button>
          )}
          {isProjectOwner && (
            <button
              type="button"
              onClick={() => setShowInviteArea((prev) => !prev)}
              className="flex items-center gap-1 rounded-[var(--dn-radius-sm)] border border-[var(--dn-brand-primary)]/35 bg-[var(--dn-brand-primary-subtle)] px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--dn-brand-primary-text)] transition-colors hover:bg-[var(--dn-brand-primary)]/20"
            >
              {showInviteArea ? (
                <>
                  <X size={10} /> Close
                </>
              ) : (
                <>
                  <Plus size={10} /> Add
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {visibleAvatars.length > 0 && (
        <div className="mb-3 flex items-center gap-2 border-b border-[var(--dn-border-subtle)] pb-3">
          <div className="flex -space-x-1.5" aria-label="Team member avatars">
            {visibleAvatars.map((m) => {
              const label = m.displayName || m.user?.name || m.githubUsername || 'Member';
              const src = m.githubAvatar || m.user?.avatar;
              return src ? (
                <img
                  key={m._id || m.githubUsername || label}
                  src={src}
                  alt={label}
                  title={label}
                  className="h-6 w-6 rounded-full border border-[var(--dn-bg-surface)] bg-[var(--dn-bg-elevated)] object-cover"
                />
              ) : (
                <span
                  key={m._id || m.githubUsername || label}
                  title={label}
                  className="flex h-6 w-6 items-center justify-center rounded-full border border-[var(--dn-bg-surface)] bg-[var(--dn-bg-elevated)] font-mono text-[9px] font-semibold text-[var(--dn-text-secondary)]"
                >
                  {label.slice(0, 2).toUpperCase()}
                </span>
              );
            })}
            {avatarOverflow > 0 && (
              <span className="flex h-6 min-w-6 items-center justify-center rounded-full border border-[var(--dn-bg-surface)] bg-[var(--dn-bg-muted)] px-1 font-mono text-[9px] font-semibold text-[var(--dn-text-secondary)]">
                +{avatarOverflow}
              </span>
            )}
          </div>
          <span className="font-mono text-[10px] text-[var(--dn-text-muted)]">
            Authorized collaborators
          </span>
        </div>
      )}

      {showInviteArea && (
        <div className="mb-4 rounded-[var(--dn-radius-lg)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] p-3">
          <div className="mb-2.5 flex items-center gap-2">
            <div className="relative flex-1">
              <input
                type="text"
                placeholder="Search GitHub username..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-8 w-full rounded-[var(--dn-radius-sm)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)] px-2.5 pr-7 text-xs text-[var(--dn-text-primary)] placeholder:text-[var(--dn-text-muted)] outline-none focus:border-[var(--dn-brand-primary)]"
              />
              {searching && (
                <Loader2 size={12} className="absolute right-2 top-2 animate-spin text-[var(--dn-text-muted)]" />
              )}
            </div>
            <select
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
              className="h-8 cursor-pointer rounded-[var(--dn-radius-sm)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)] px-2 text-xs font-medium text-[var(--dn-text-primary)] outline-none focus:border-[var(--dn-brand-primary)]"
            >
              <option value="Viewer">Viewer</option>
              <option value="Editor">Editor</option>
            </select>
          </div>

          {searchResults.length > 0 && (
            <div className="flex max-h-40 flex-col divide-y divide-[var(--dn-border-subtle)] overflow-y-auto rounded-[var(--dn-radius-sm)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)]">
              {searchResults.slice(0, 5).map((ghUser) => (
                <div key={ghUser.id} className="flex items-center justify-between p-2 hover:bg-[var(--dn-bg-elevated)]">
                  <div className="flex min-w-0 items-center gap-2">
                    <img
                      src={ghUser.avatar_url}
                      alt={ghUser.login}
                      className="h-6 w-6 rounded-full border border-[var(--dn-border-subtle)] object-cover"
                    />
                    <p className="truncate font-mono text-[11px] font-medium text-[var(--dn-text-primary)]">
                      @{ghUser.login}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleAddMember(ghUser.login)}
                    disabled={invitingUsername === ghUser.login}
                    className="flex items-center gap-1 rounded-[var(--dn-radius-sm)] border border-[var(--dn-brand-primary)]/35 bg-[var(--dn-brand-primary-subtle)] px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--dn-brand-primary-text)] transition-colors hover:bg-[var(--dn-brand-primary)]/20 disabled:opacity-50"
                  >
                    {invitingUsername === ghUser.login ? (
                      <Loader2 size={10} className="animate-spin" />
                    ) : (
                      <UserPlus size={10} />
                    )}
                    Add
                  </button>
                </div>
              ))}
            </div>
          )}

          {searchQuery && !searching && searchResults.length === 0 && (
            <p className="py-1 text-center text-[11px] text-[var(--dn-text-muted)]">
              No matching GitHub users found
            </p>
          )}
        </div>
      )}

      {members.length === 0 ? (
        <p className="py-3 text-center text-xs text-[var(--dn-text-muted)]">
          No team members added yet.
        </p>
      ) : (
        <div className="flex flex-col">
          {members.map((member) => (
            <MemberRow
              key={member._id || member.githubUsername}
              member={member}
              onRoleChange={onRoleChange}
              onRemove={onRemove}
              isProjectOwner={isProjectOwner}
              primaryOwnerId={primaryOwnerId}
            />
          ))}
        </div>
      )}
    </section>
  );
}
