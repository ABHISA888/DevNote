import { useState, useRef, useEffect } from 'react';
import {
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Globe,
  Layers,
  Lock,
  MoreHorizontal,
  Pencil,
  Pin,
  Star,
  Trash2,
  Users,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { Github } from '../common/BrandIcons';
import { dropdownVariants } from '../motion';

function getSafeColor(hex) {
  return typeof hex === 'string' && /^#[0-9a-f]{3,8}$/i.test(hex.trim())
    ? hex.trim()
    : '#8B5CF6';
}

function getStatusBadgeClass(status) {
  switch (status) {
    case 'Completed':
      return 'border-[var(--dn-status-success-border)] bg-[var(--dn-status-success-bg)] text-[var(--dn-status-success)]';
    case 'In Progress':
    case 'ACTIVE':
      return 'border-[var(--dn-brand-primary)]/35 bg-[var(--dn-brand-primary-subtle)] text-[var(--dn-brand-primary-text)]';
    case 'In Review':
      return 'border-[var(--dn-status-warning-border)] bg-[var(--dn-status-warning-bg)] text-[var(--dn-status-warning)]';
    default:
      return 'border-[var(--dn-border-default)] bg-[var(--dn-bg-elevated)] text-[var(--dn-text-secondary)]';
  }
}

function getPriorityBadgeClass(priority) {
  switch (priority) {
    case 'Critical':
    case 'High':
      return 'border-[var(--dn-status-warning-border)] bg-[var(--dn-status-warning-bg)] text-[var(--dn-status-warning)]';
    case 'Low':
      return 'border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] text-[var(--dn-text-muted)]';
    default:
      return 'border-[var(--dn-border-default)] bg-[var(--dn-bg-elevated)] text-[var(--dn-text-secondary)]';
  }
}

function formatExternalUrl(url) {
  if (!url) return null;
  return url.startsWith('http://') || url.startsWith('https://') ? url : `https://${url}`;
}

export default function ProjectHeader({
  initials = 'DP',
  name = '',
  status = 'Todo',
  description = '',
  category = '',
  priority = 'Medium',
  visibility = 'private',
  themeColor,
  techStack = [],
  githubUrl,
  deploymentUrl,
  members = [],
  isFavorite = false,
  isPinned = false,
  onFavoriteToggle,
  onPinToggle,
  onOpenMembers,
  onOpenEditProject,
  onOpenDeleteProject,
  canEdit = false,
  canManageMembers = false,
}) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [descExpanded, setDescExpanded] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    if (!dropdownOpen) return undefined;
    const handleOutsideClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        setDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [dropdownOpen]);

  const safeColor = getSafeColor(themeColor);
  const normalizedVisibility = String(visibility || 'private').toLowerCase();
  const hasLongDescription = typeof description === 'string' && description.length > 175;
  const visibleStack = Array.isArray(techStack) ? techStack.slice(0, 5) : [];
  const stackOverflow = Array.isArray(techStack) ? Math.max(0, techStack.length - 5) : 0;

  const visibleMembers = Array.isArray(members) ? members.slice(0, 4) : [];
  const membersOverflow = Array.isArray(members) ? Math.max(0, members.length - 4) : 0;

  const safeGithubUrl = formatExternalUrl(githubUrl);
  const safeDeployUrl = formatExternalUrl(deploymentUrl);

  return (
    <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        {/* Left: Project Identity & Metadata */}
        <div className="flex min-w-0 items-start gap-4">
          <div
            aria-hidden="true"
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[var(--dn-radius-lg)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-elevated)] font-mono text-sm font-semibold tracking-wider text-[var(--dn-text-primary)]"
            style={{ boxShadow: `inset 0 2.5px 0 0 ${safeColor}` }}
          >
            {initials}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="truncate text-xl font-semibold tracking-[-0.025em] text-[var(--dn-text-primary)] sm:text-2xl">
                {name}
              </h1>

              {status && (
                <span className={`inline-flex items-center rounded-[var(--dn-radius-sm)] border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider ${getStatusBadgeClass(status)}`}>
                  {status}
                </span>
              )}

              {category && (
                <span className="inline-flex items-center rounded-[var(--dn-radius-sm)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] px-2 py-0.5 font-mono text-[10px] font-medium text-[var(--dn-text-secondary)]">
                  {category}
                </span>
              )}

              {priority && (
                <span className={`inline-flex items-center rounded-[var(--dn-radius-sm)] border px-2 py-0.5 font-mono text-[10px] font-medium ${getPriorityBadgeClass(priority)}`}>
                  {priority}
                </span>
              )}

              <span className="inline-flex items-center gap-1 rounded-[var(--dn-radius-sm)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] px-2 py-0.5 font-mono text-[10px] capitalize text-[var(--dn-text-muted)]">
                {normalizedVisibility === 'public' ? <Globe size={10} /> : <Lock size={10} />}
                {normalizedVisibility}
              </span>
            </div>

            {description && (
              <div className="mt-2 max-w-3xl">
                <p
                  className={`text-sm leading-relaxed text-[var(--dn-text-secondary)] ${
                    hasLongDescription && !descExpanded ? 'line-clamp-2' : ''
                  }`}
                >
                  {description}
                </p>
                {hasLongDescription && (
                  <button
                    type="button"
                    onClick={() => setDescExpanded((prev) => !prev)}
                    className="mt-1 inline-flex items-center gap-1 font-mono text-[11px] font-medium text-[var(--dn-brand-primary-text)] hover:underline"
                  >
                    {descExpanded ? (
                      <>
                        Show less <ChevronUp size={12} />
                      </>
                    ) : (
                      <>
                        Read full description <ChevronDown size={12} />
                      </>
                    )}
                  </button>
                )}
              </div>
            )}

            {/* Tech Stack & External Links */}
            {(visibleStack.length > 0 || safeGithubUrl || safeDeployUrl) && (
              <div className="mt-3 flex flex-wrap items-center gap-2">
                {visibleStack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-[var(--dn-radius-sm)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] px-2 py-0.5 font-mono text-[10px] font-medium text-[var(--dn-text-secondary)]"
                  >
                    {tech}
                  </span>
                ))}
                {stackOverflow > 0 && (
                  <span className="rounded-[var(--dn-radius-sm)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--dn-text-muted)]">
                    +{stackOverflow}
                  </span>
                )}

                {safeGithubUrl && (
                  <a
                    href={safeGithubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-[var(--dn-radius-sm)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)] px-2 py-0.5 font-mono text-[10px] font-medium text-[var(--dn-text-primary)] transition-colors hover:border-[var(--dn-brand-primary)] hover:text-[var(--dn-brand-primary-text)]"
                  >
                    <Github size={11} />
                    <span>GitHub</span>
                    <ExternalLink size={9} />
                  </a>
                )}

                {safeDeployUrl && (
                  <a
                    href={safeDeployUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-[var(--dn-radius-sm)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)] px-2 py-0.5 font-mono text-[10px] font-medium text-[var(--dn-text-primary)] transition-colors hover:border-[var(--dn-brand-primary)] hover:text-[var(--dn-brand-primary-text)]"
                  >
                    <Layers size={11} />
                    <span>Live</span>
                    <ExternalLink size={9} />
                  </a>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right: Collaborator Strip & Actions */}
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {/* Members & Avatar Stack */}
          <button
            type="button"
            onClick={onOpenMembers}
            className="flex h-8 items-center gap-2 rounded-[var(--dn-radius-md)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)] px-2.5 text-xs font-medium text-[var(--dn-text-primary)] transition-colors hover:border-[var(--dn-border-strong)] hover:bg-[var(--dn-bg-elevated)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
          >
            {visibleMembers.length > 0 ? (
              <div className="flex -space-x-1.5">
                {visibleMembers.map((member) => {
                  const label = member.displayName || member.githubUsername || member.user?.name || 'Member';
                  const avatarUrl = member.githubAvatar || member.user?.avatar;
                  const memberKey = member._id || member.githubUsername || label;
                  return avatarUrl ? (
                    <img
                      key={memberKey}
                      src={avatarUrl}
                      alt={label}
                      title={label}
                      className="h-5 w-5 rounded-full border border-[var(--dn-bg-surface)] bg-[var(--dn-bg-elevated)] object-cover"
                    />
                  ) : (
                    <span
                      key={memberKey}
                      title={label}
                      className="flex h-5 w-5 items-center justify-center rounded-full border border-[var(--dn-bg-surface)] bg-[var(--dn-bg-elevated)] font-mono text-[9px] font-semibold text-[var(--dn-text-secondary)]"
                    >
                      {label.slice(0, 2).toUpperCase()}
                    </span>
                  );
                })}
                {membersOverflow > 0 && (
                  <span className="flex h-5 min-w-5 items-center justify-center rounded-full border border-[var(--dn-bg-surface)] bg-[var(--dn-bg-muted)] px-1 font-mono text-[9px] font-semibold text-[var(--dn-text-secondary)]">
                    +{membersOverflow}
                  </span>
                )}
              </div>
            ) : (
              <Users size={13} className="text-[var(--dn-text-muted)]" />
            )}
            <span>{members.length > 0 ? `Team (${members.length})` : 'Members'}</span>
          </button>

          {/* Pin Toggle (Owner / Editor) */}
          {canEdit && onPinToggle && (
            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              onClick={onPinToggle}
              aria-pressed={isPinned}
              aria-label={isPinned ? 'Unpin project' : 'Pin project'}
              title={isPinned ? 'Unpin project' : 'Pin project'}
              className={`flex h-8 w-8 items-center justify-center rounded-[var(--dn-radius-md)] border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)] ${
                isPinned
                  ? 'border-[var(--dn-brand-primary)]/40 bg-[var(--dn-brand-primary-subtle)] text-[var(--dn-brand-primary-text)]'
                  : 'border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)] text-[var(--dn-text-muted)] hover:border-[var(--dn-border-strong)] hover:text-[var(--dn-text-primary)]'
              }`}
            >
              <Pin size={14} className={isPinned ? 'fill-current' : ''} />
            </motion.button>
          )}

          {/* Favorite Toggle (Owner / Editor) */}
          {canEdit && onFavoriteToggle && (
            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              onClick={onFavoriteToggle}
              aria-pressed={isFavorite}
              aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
              title={isFavorite ? 'Unfavorite project' : 'Favorite project'}
              className={`flex h-8 w-8 items-center justify-center rounded-[var(--dn-radius-md)] border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)] ${
                isFavorite
                  ? 'border-[var(--dn-brand-primary)]/40 bg-[var(--dn-brand-primary-subtle)] text-[var(--dn-brand-primary-text)]'
                  : 'border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)] text-[var(--dn-text-muted)] hover:border-[var(--dn-border-strong)] hover:text-[var(--dn-text-primary)]'
              }`}
            >
              <Star size={14} className={isFavorite ? 'fill-current' : ''} />
            </motion.button>
          )}

          {/* Overflow Actions Menu */}
          {(canEdit || canManageMembers) && (
            <div className="relative inline-block text-left" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setDropdownOpen((prev) => !prev)}
                aria-label="Project workspace actions"
                aria-haspopup="menu"
                aria-expanded={dropdownOpen}
                className="flex h-8 w-8 items-center justify-center rounded-[var(--dn-radius-md)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)] text-[var(--dn-text-secondary)] transition-colors hover:border-[var(--dn-border-strong)] hover:text-[var(--dn-text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
              >
                <MoreHorizontal size={15} />
              </button>

              <AnimatePresence>
                {dropdownOpen && (
                  <motion.div
                    variants={dropdownVariants}
                    initial="initial"
                    animate="animate"
                    exit="exit"
                    role="menu"
                    className="absolute right-0 z-50 mt-1.5 w-48 origin-top-right overflow-hidden rounded-[var(--dn-radius-lg)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-elevated)] p-1 shadow-[var(--dn-shadow-md)]"
                  >
                    {canManageMembers && (
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setDropdownOpen(false);
                          onOpenMembers?.();
                        }}
                        className="flex w-full items-center gap-2.5 rounded-[var(--dn-radius-sm)] px-3 py-2 text-xs font-medium text-[var(--dn-text-primary)] transition-colors hover:bg-[var(--dn-bg-surface)]"
                      >
                        <Users size={13} className="text-[var(--dn-text-muted)]" />
                        Invite &amp; Roles
                      </button>
                    )}

                    {canEdit && (
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setDropdownOpen(false);
                          onOpenEditProject?.();
                        }}
                        className="flex w-full items-center gap-2.5 rounded-[var(--dn-radius-sm)] px-3 py-2 text-xs font-medium text-[var(--dn-text-primary)] transition-colors hover:bg-[var(--dn-bg-surface)]"
                      >
                        <Pencil size={13} className="text-[var(--dn-text-muted)]" />
                        Edit Project Details
                      </button>
                    )}

                    {canManageMembers && (
                      <>
                        <div className="my-1 border-t border-[var(--dn-border-subtle)]" />
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setDropdownOpen(false);
                            onOpenDeleteProject?.();
                          }}
                          className="flex w-full items-center gap-2.5 rounded-[var(--dn-radius-sm)] px-3 py-2 text-xs font-medium text-[var(--dn-status-danger)] transition-colors hover:bg-[var(--dn-status-danger-bg)]"
                        >
                          <Trash2 size={13} />
                          Delete Project
                        </button>
                      </>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
