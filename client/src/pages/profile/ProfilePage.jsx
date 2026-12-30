import { Link } from 'react-router-dom';
import { Lock, Settings, User as UserIcon } from 'lucide-react';
import { Github } from '../../components/common/BrandIcons';
import { useAuth } from '../../context/AuthContext';
import { getNeutralInitialsAvatarUrl, getUserAvatarSrc } from '../../utils/avatar';

export default function ProfilePage() {
  const { user, loading } = useAuth();

  if (loading && !user) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        <div
          role="status"
          aria-label="Loading profile"
          className="h-44 w-full animate-pulse rounded-[var(--dn-radius-xl)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)]"
        />
      </div>
    );
  }

  const displayName = user?.name || '';
  const displayEmail = user?.email || '';
  const fallbackAvatar = getNeutralInitialsAvatarUrl(displayName, displayEmail);
  const avatarSrc = getUserAvatarSrc(user);
  const githubValue = user?.github || '';
  const safeGithubHref = githubValue
    ? githubValue.startsWith('http://') || githubValue.startsWith('https://')
      ? githubValue
      : `https://github.com/${githubValue}`
    : null;

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--dn-text-primary)]">
            Profile
          </h1>
          <p className="mt-1 text-sm text-[var(--dn-text-secondary)]">
            Manage your developer profile and public workspace details.
          </p>
        </div>
        <Link
          to="/settings"
          className="inline-flex items-center gap-2 self-start rounded-[var(--dn-radius-md)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)] px-3.5 py-2 text-xs font-semibold text-[var(--dn-text-primary)] transition-colors hover:bg-[var(--dn-bg-elevated)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
        >
          <Settings size={14} aria-hidden="true" />
          <span>Edit in Settings</span>
        </Link>
      </div>

      <div className="rounded-[var(--dn-radius-xl)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] p-6 shadow-[var(--dn-shadow-xs)]">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="h-20 w-20 shrink-0 overflow-hidden rounded-full border border-[var(--dn-border-default)] bg-[var(--dn-bg-elevated)]">
            <img
              src={avatarSrc}
              alt={displayName ? `${displayName} avatar` : 'User avatar'}
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = fallbackAvatar;
              }}
              className="h-full w-full object-cover"
            />
          </div>

          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="truncate text-lg font-semibold text-[var(--dn-text-primary)]">
                {displayName || 'Account User'}
              </h2>
              {user?.username && (
                <span className="rounded-[var(--dn-radius-sm)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] px-2 py-0.5 font-mono text-xs text-[var(--dn-text-secondary)]">
                  @{user.username}
                </span>
              )}
            </div>
            <p className="flex items-center gap-1.5 text-sm text-[var(--dn-text-secondary)]">
              <Lock size={12} className="shrink-0 text-[var(--dn-text-muted)]" aria-hidden="true" />
              <span className="truncate">{displayEmail}</span>
            </p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 border-t border-[var(--dn-border-subtle)] pt-5 sm:grid-cols-2">
          <div>
            <p className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[var(--dn-text-muted)]">
              <UserIcon size={11} aria-hidden="true" />
              <span>Bio</span>
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-[var(--dn-text-secondary)]">
              {user?.bio ? user.bio : 'No bio added yet.'}
            </p>
          </div>

          <div>
            <p className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[var(--dn-text-muted)]">
              <Github size={11} aria-hidden="true" />
              <span>GitHub Profile</span>
            </p>
            <div className="mt-1.5 text-sm">
              {safeGithubHref ? (
                <a
                  href={safeGithubHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-[var(--dn-brand-primary-text)] underline-offset-4 hover:underline"
                >
                  {githubValue}
                </a>
              ) : (
                <span className="text-[var(--dn-text-muted)]">Not linked</span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
