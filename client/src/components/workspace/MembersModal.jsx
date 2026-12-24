import { useState, useRef, useEffect, useCallback } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { X, Search, MoreVertical, Loader2, Copy, Check, Users } from 'lucide-react';
import toast from 'react-hot-toast';
import { projectService } from '../../services/api/projectService';
import { dropdownVariants, modalBackdropVariants, modalPanelVariants } from '../motion';

export default function MembersModal({ isOpen, onClose, projectId, canManageMembers = false }) {
  const [members, setMembers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [inviteLink, setInviteLink] = useState('');
  const [isCopied, setIsCopied] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState('All Members');

  const fetchMembersAndInvites = useCallback(async () => {
    if (!projectId) return;
    setIsLoading(true);
    try {
      const teamRes = await projectService.getTeam(projectId);
      const activeMembers = (teamRes.data || []).map((m) => ({
        id: m._id,
        name: m.displayName || m.user?.name || m.githubUsername || 'Unknown User',
        email: m.user?.email || (m.githubUsername ? `@${m.githubUsername}` : 'Member'),
        role: m.role,
        status: 'Active',
        avatar: m.githubAvatar || m.user?.avatar || null,
        isInvite: false,
      }));

      setMembers(activeMembers);

      // Invite links are Owner-only. Editors & Viewers never request or receive invite tokens.
      if (canManageMembers) {
        try {
          const linkRes = await projectService.getInviteLink(projectId);
          if (linkRes.success) {
            setInviteLink(linkRes.inviteLink);
          } else {
            setInviteLink('Unable to load invite link');
          }
        } catch (linkError) {
          console.error('Failed to fetch invite link:', linkError);
          setInviteLink('Unable to load invite link');
        }
      }
    } catch (error) {
      console.error('Failed to fetch members/invite link:', error);
      toast.error('Failed to load team data');
      setInviteLink('Unable to load invite link');
    } finally {
      setIsLoading(false);
    }
  }, [projectId, canManageMembers]);

  useEffect(() => {
    if (isOpen) {
      fetchMembersAndInvites();
    }
  }, [isOpen, fetchMembersAndInvites]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const filteredMembers = members.filter((member) => {
    const matchesSearch =
      member.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      member.email.toLowerCase().includes(searchQuery.toLowerCase());

    if (filter !== 'All Members' && member.role !== filter) return false;
    return matchesSearch;
  });

  const handleCopyLink = async () => {
    if (!inviteLink) return;
    try {
      await navigator.clipboard.writeText(inviteLink);
      setIsCopied(true);
      toast.success('Invite link copied.');
      setTimeout(() => setIsCopied(false), 2000);
    } catch {
      toast.error('Failed to copy link');
    }
  };

  const handleRemoveMember = async (id, role, isInvite) => {
    if (role === 'Owner') {
      toast.error('Owner cannot be removed.');
      return;
    }

    try {
      const response = await projectService.removeTeamMember(projectId, id);
      if (!response.success) throw new Error(response.message || 'Failed to remove member');
      setMembers((current) => current.filter((member) => member.id !== id));
      toast.success(isInvite ? 'Invitation revoked' : 'Member removed');
    } catch (error) {
      toast.error(error.response?.data?.message || error.message || 'Failed to remove member');
    }
  };

  const handleEditRole = async (id, newRole, role) => {
    if (role === 'Owner') {
      toast.error('Owner role cannot be changed.');
      return;
    }

    try {
      const response = await projectService.updateTeamMemberRole(projectId, id, newRole);
      if (!response.success) throw new Error(response.message || 'Failed to update role');
      setMembers((current) =>
        current.map((member) =>
          member.id === id ? { ...member, role: response.data?.role || newRole } : member
        )
      );
      toast.success('Role updated');
    } catch (error) {
      toast.error(error.response?.data?.message || error.message || 'Failed to update role');
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="members-modal-backdrop"
            variants={modalBackdropVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            role="dialog"
            aria-modal="true"
            aria-label="Team Members"
            onClick={(e) => {
              if (e.target === e.currentTarget) onClose();
            }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--dn-bg-overlay)] p-4 backdrop-blur-sm"
          >
            <motion.div
              key="members-modal-panel"
              variants={modalPanelVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              className="relative flex max-h-[90vh] w-full max-w-[680px] flex-col overflow-hidden rounded-[var(--dn-radius-xl)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)] text-[var(--dn-text-primary)] shadow-[var(--dn-shadow-md)]"
            >
              {/* Header */}
              <div className="flex shrink-0 items-start justify-between border-b border-[var(--dn-border-subtle)] px-6 py-4">
                <div>
                  <h2 className="text-base font-semibold text-[var(--dn-text-primary)]">Team Members</h2>
                  <p className="mt-0.5 text-xs text-[var(--dn-text-secondary)]">
                    Authorized workspace collaborators and permission roles.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close members modal"
                  className="rounded-[var(--dn-radius-md)] p-1.5 text-[var(--dn-text-muted)] transition-colors hover:bg-[var(--dn-bg-elevated)] hover:text-[var(--dn-text-primary)]"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="flex-1 space-y-6 overflow-y-auto p-6">
                {/* Search and Filter */}
                <div className="flex flex-col gap-3 sm:flex-row">
                  <div className="relative flex-1">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-[var(--dn-text-muted)]">
                      <Search size={14} />
                    </div>
                    <input
                      type="text"
                      placeholder="Search members..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="h-9 w-full rounded-[var(--dn-radius-md)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-elevated)] pl-9 pr-3 text-xs text-[var(--dn-text-primary)] placeholder:text-[var(--dn-text-muted)] outline-none focus:border-[var(--dn-brand-primary)]"
                    />
                  </div>
                  <select
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                    className="h-9 w-full rounded-[var(--dn-radius-md)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-elevated)] px-3 text-xs font-medium text-[var(--dn-text-primary)] outline-none focus:border-[var(--dn-brand-primary)] sm:w-36"
                  >
                    <option value="All Members">All Members</option>
                    <option value="Owner">Owner</option>
                    <option value="Editor">Editor</option>
                    <option value="Viewer">Viewer</option>
                  </select>
                </div>

                {/* Members List */}
                <div className="relative min-h-[140px] overflow-hidden rounded-[var(--dn-radius-lg)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)]">
                  {isLoading && (
                    <div className="absolute inset-0 z-10 flex items-center justify-center bg-[var(--dn-bg-surface)]/70 backdrop-blur-sm">
                      <Loader2 className="animate-spin text-[var(--dn-brand-primary)]" size={22} />
                    </div>
                  )}

                  {filteredMembers.length > 0 ? (
                    <div className="divide-y divide-[var(--dn-border-subtle)]">
                      {filteredMembers.map((member) => (
                        <div key={member.id} className="flex items-center justify-between gap-3 p-3.5 transition-colors hover:bg-[var(--dn-bg-surface)]/60">
                          <div className="flex min-w-0 items-center gap-3">
                            {member.avatar ? (
                              <img src={member.avatar} alt={member.name} className="h-9 w-9 shrink-0 rounded-full border border-[var(--dn-border-subtle)] object-cover" />
                            ) : (
                              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)] font-mono text-xs font-semibold text-[var(--dn-brand-primary-text)]">
                                {member.name.slice(0, 2).toUpperCase()}
                              </span>
                            )}
                            <div className="min-w-0">
                              <p className="truncate text-xs font-semibold text-[var(--dn-text-primary)]">{member.name}</p>
                              <p className="truncate font-mono text-[11px] text-[var(--dn-text-muted)]">{member.email}</p>
                            </div>
                          </div>

                          <div className="flex shrink-0 items-center gap-2">
                            <span
                              className={`inline-flex items-center rounded-[var(--dn-radius-sm)] border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider ${
                                member.role === 'Owner'
                                  ? 'border-[var(--dn-brand-primary)]/35 bg-[var(--dn-brand-primary-subtle)] text-[var(--dn-brand-primary-text)]'
                                  : member.role === 'Editor'
                                  ? 'border-[var(--dn-status-success-border)] bg-[var(--dn-status-success-bg)] text-[var(--dn-status-success)]'
                                  : 'border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] text-[var(--dn-text-secondary)]'
                              }`}
                            >
                              {member.role}
                            </span>

                            {canManageMembers && (
                              <MemberActionMenu
                                member={member}
                                onRemove={() => handleRemoveMember(member.id, member.role, member.isInvite)}
                                onEditRole={(newRole) => handleEditRole(member.id, newRole, member.role)}
                              />
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center p-8 text-center">
                      <Users size={24} className="mb-2 text-[var(--dn-text-muted)]" />
                      <h3 className="text-xs font-semibold text-[var(--dn-text-primary)]">No Members Found</h3>
                      <p className="mt-1 text-xs text-[var(--dn-text-muted)]">Try adjusting your search or role filter.</p>
                    </div>
                  )}
                </div>

                {/* Owner-Only Invite Link */}
                {canManageMembers && (
                  <section className="rounded-[var(--dn-radius-lg)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] p-4">
                    <h3 className="mb-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--dn-text-primary)]">
                      Workspace Invite Link
                    </h3>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        readOnly
                        value={inviteLink || 'Generating link...'}
                        className="h-9 flex-1 rounded-[var(--dn-radius-md)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)] px-3 font-mono text-xs text-[var(--dn-text-secondary)] outline-none"
                      />
                      <button
                        type="button"
                        onClick={handleCopyLink}
                        disabled={!inviteLink || inviteLink === 'Unable to load invite link'}
                        className="inline-flex h-9 items-center justify-center gap-1.5 rounded-[var(--dn-radius-md)] bg-[var(--dn-brand-primary-btn)] px-3.5 text-xs font-semibold text-[var(--dn-brand-primary-fg)] transition-colors hover:bg-[var(--dn-brand-primary-hover)] disabled:opacity-50"
                      >
                        {isCopied ? <Check size={14} /> : <Copy size={14} />}
                        <span>{isCopied ? 'Copied' : 'Copy Link'}</span>
                      </button>
                    </div>
                    <p className="mt-2 text-[11px] text-[var(--dn-text-muted)]">
                      Only project Owners can view or share workspace invite links.
                    </p>
                  </section>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}

function MemberActionMenu({ member, onRemove, onEditRole }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const handle = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    const handleEscape = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handle);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handle);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative inline-block text-left">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={`Manage ${member.name}`}
        className="flex h-7 w-7 items-center justify-center rounded-[var(--dn-radius-sm)] text-[var(--dn-text-muted)] transition-colors hover:bg-[var(--dn-bg-surface)] hover:text-[var(--dn-text-primary)]"
      >
        <MoreVertical size={14} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            variants={dropdownVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            className="absolute right-0 top-8 z-50 w-36 rounded-[var(--dn-radius-md)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)] p-1 shadow-[var(--dn-shadow-md)]"
          >
            {member.role !== 'Owner' && (
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  onEditRole(member.role === 'Viewer' ? 'Editor' : 'Viewer');
                }}
                className="flex w-full items-center rounded-[var(--dn-radius-sm)] px-2.5 py-1.5 text-xs font-medium text-[var(--dn-text-primary)] transition-colors hover:bg-[var(--dn-bg-elevated)]"
              >
                {member.role === 'Viewer' ? 'Make Editor' : 'Make Viewer'}
              </button>
            )}

            <button
              type="button"
              disabled={member.role === 'Owner'}
              onClick={() => {
                setOpen(false);
                onRemove();
              }}
              className={`flex w-full items-center rounded-[var(--dn-radius-sm)] px-2.5 py-1.5 text-xs font-medium transition-colors ${
                member.role === 'Owner'
                  ? 'cursor-not-allowed text-[var(--dn-text-muted)] opacity-50'
                  : 'text-[var(--dn-status-danger)] hover:bg-[var(--dn-status-danger-bg)]'
              }`}
            >
              {member.isInvite ? 'Revoke Invite' : 'Remove Member'}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
