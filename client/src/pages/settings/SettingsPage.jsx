import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import {
  AlertCircle,
  Check,
  Info,
  Loader2,
  Lock,
  LogOut,
  Monitor,
  Moon,
  Sun,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { getNeutralInitialsAvatarUrl, getUserAvatarSrc } from '../../utils/avatar';

const USERNAME_REGEX = /^[a-z0-9_-]{3,30}$/;
const GITHUB_HANDLE_REGEX = /^[a-zA-Z0-9](?:[a-zA-Z0-9]|-(?=[a-zA-Z0-9])){0,38}$/;
const MAX_NAME_LENGTH = 100;
const MAX_BIO_LENGTH = 500;

function mapUserToForm(user) {
  return {
    name: user?.name || '',
    username: user?.username || '',
    bio: user?.bio || '',
    github: user?.github || '',
  };
}

function validateGithubInput(raw) {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return null;
  if (trimmed.length > 200) {
    return 'GitHub profile cannot exceed 200 characters.';
  }
  if (GITHUB_HANDLE_REGEX.test(trimmed)) return null;

  const withScheme = /^(?:www\.)?github\.com\//i.test(trimmed)
    ? `https://${trimmed}`
    : trimmed;
  try {
    const parsed = new URL(withScheme);
    const host = parsed.hostname.toLowerCase();
    const segments = parsed.pathname.split('/').filter(Boolean);
    if (
      (parsed.protocol === 'https:' || parsed.protocol === 'http:') &&
      (host === 'github.com' || host === 'www.github.com') &&
      !parsed.search &&
      !parsed.hash &&
      segments.length === 1 &&
      GITHUB_HANDLE_REGEX.test(segments[0])
    ) {
      return null;
    }
  } catch {
    // Fall through to error message
  }
  return 'Enter a valid GitHub username or https://github.com/username URL.';
}

function validateForm(form) {
  const errors = {};
  const trimmedName = form.name.trim();
  if (!trimmedName) {
    errors.name = 'Full name is required.';
  } else if (trimmedName.length > MAX_NAME_LENGTH) {
    errors.name = `Full name cannot exceed ${MAX_NAME_LENGTH} characters.`;
  }

  const trimmedUsername = form.username.trim().toLowerCase();
  if (trimmedUsername && !USERNAME_REGEX.test(trimmedUsername)) {
    errors.username =
      'Username must be 3-30 characters using letters, numbers, underscores, or hyphens.';
  }

  if (form.bio.trim().length > MAX_BIO_LENGTH) {
    errors.bio = `Bio cannot exceed ${MAX_BIO_LENGTH} characters.`;
  }

  const githubErr = validateGithubInput(form.github);
  if (githubErr) {
    errors.github = githubErr;
  }

  return errors;
}

export default function SettingsPage() {
  const navigate = useNavigate();
  const { user, loading: authLoading, getCurrentUser, updateProfile, logout } = useAuth();
  const { theme, resolvedTheme, setTheme } = useTheme();

  const [activeTab, setActiveTab] = useState('profile');
  const [profileForm, setProfileForm] = useState(() => mapUserToForm(user));
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [saveSuccessMessage, setSaveSuccessMessage] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isLoadingProfile, setIsLoadingProfile] = useState(!user);

  const [isLogoutDialogOpen, setIsLogoutDialogOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const isDirtyRef = useRef(false);
  const hasFetchedOnMountRef = useRef(false);

  // Sync form from AuthContext user when not actively dirty
  useEffect(() => {
    if (user && !isDirtyRef.current) {
      setProfileForm(mapUserToForm(user));
    }
  }, [user]);

  // Refresh current user from GET /api/auth/me when Settings mounts so persisted data is always fresh
  useEffect(() => {
    if (hasFetchedOnMountRef.current) return;
    hasFetchedOnMountRef.current = true;

    let active = true;
    const hydrate = async () => {
      try {
        const freshUser = await getCurrentUser();
        if (active && freshUser && !isDirtyRef.current) {
          setProfileForm(mapUserToForm(freshUser));
        }
      } finally {
        if (active) setIsLoadingProfile(false);
      }
    };

    void hydrate();
    return () => {
      active = false;
    };
  }, [getCurrentUser]);

  // Close logout dialog on Escape
  useEffect(() => {
    if (!isLogoutDialogOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !isLoggingOut) {
        setIsLogoutDialogOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isLogoutDialogOpen, isLoggingOut]);

  const handleProfileChange = (e) => {
    const { name, value } = e.target;
    isDirtyRef.current = true;
    setProfileForm((prev) => ({ ...prev, [name]: value }));
    setSubmitError('');
    setSaveSuccessMessage('');
    if (fieldErrors[name]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (isSaving) return;

    const errors = validateForm(profileForm);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setSubmitError('Please resolve the highlighted validation errors before saving.');
      return;
    }

    setFieldErrors({});
    setSubmitError('');
    setSaveSuccessMessage('');
    setIsSaving(true);

    const payload = {
      name: profileForm.name.trim(),
      username: profileForm.username.trim().toLowerCase(),
      bio: profileForm.bio.trim(),
      github: profileForm.github.trim(),
    };

    try {
      const result = await updateProfile(payload);
      if (result?.success && result.user) {
        isDirtyRef.current = false;
        setProfileForm(mapUserToForm(result.user));
        setSaveSuccessMessage('Profile changes saved.');
        toast.success('Profile updated successfully');
      } else {
        const msg = result?.message || 'Unable to update profile.';
        setSubmitError(msg);
        toast.error(msg);
      }
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        'Network error while updating profile. Your edits are still here—please retry.';
      setSubmitError(msg);
      toast.error(msg);
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
      await logout();
      setIsLogoutDialogOpen(false);
      navigate('/login');
    } finally {
      setIsLoggingOut(false);
    }
  };

  const displayName = user?.name || '';
  const displayEmail = user?.email || '';
  const fallbackAvatar = getNeutralInitialsAvatarUrl(displayName || profileForm.name, displayEmail);
  const avatarSrc = getUserAvatarSrc(user);
  const hasRealOAuthAvatar = Boolean(user?.avatar && user?.provider === 'google');

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-full bg-[var(--dn-bg-canvas)] pb-12 text-[var(--dn-text-primary)]">
        <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="mb-6">
            <h1 className="text-2xl font-bold tracking-tight text-[var(--dn-text-primary)]">
              Settings
            </h1>
            <p className="mt-1 text-sm text-[var(--dn-text-secondary)]">
              Manage your developer profile and appearance preferences.
            </p>
          </div>

          {/* Tab Navigation */}
          <div className="mb-8 border-b border-[var(--dn-border-subtle)]">
            <nav className="-mb-px flex space-x-8" role="tablist" aria-label="Settings sections">
              {[
                { id: 'profile', label: 'Profile' },
                { id: 'appearance', label: 'Appearance' },
              ].map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    id={`settings-tab-${tab.id}`}
                    aria-selected={isActive}
                    aria-controls={`settings-panel-${tab.id}`}
                    onClick={() => setActiveTab(tab.id)}
                    className={`relative whitespace-nowrap px-1 py-4 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)] ${
                      isActive
                        ? 'text-[var(--dn-brand-primary-text)]'
                        : 'text-[var(--dn-text-muted)] hover:text-[var(--dn-text-primary)]'
                    }`}
                  >
                    {tab.label}
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="absolute bottom-0 left-0 h-0.5 w-full rounded-t-full bg-[var(--dn-brand-primary)]"
                      />
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Tab Content */}
          <div className="space-y-8">
            {/* PROFILE TAB */}
            {activeTab === 'profile' && (
              <section
                id="settings-panel-profile"
                role="tabpanel"
                aria-labelledby="settings-tab-profile"
                className="overflow-hidden rounded-[var(--dn-radius-xl)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] shadow-[var(--dn-shadow-xs)]"
              >
                {authLoading || (isLoadingProfile && !user) ? (
                  <div
                    role="status"
                    aria-label="Loading profile settings"
                    className="grid grid-cols-1 gap-6 p-8 md:grid-cols-3"
                  >
                    <div className="h-56 animate-pulse rounded-[var(--dn-radius-lg)] bg-[var(--dn-bg-elevated)]" />
                    <div className="h-56 animate-pulse rounded-[var(--dn-radius-lg)] bg-[var(--dn-bg-elevated)] md:col-span-2" />
                  </div>
                ) : (
                  <div className="flex flex-col md:flex-row">
                    {/* Left Side: Profile Summary */}
                    <div className="flex flex-col items-center justify-center border-b border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)]/40 p-8 text-center md:w-1/3 md:border-b-0 md:border-r">
                      <div className="relative mb-5 h-32 w-32">
                        <div className="h-full w-full overflow-hidden rounded-full border border-[var(--dn-border-default)] bg-[var(--dn-bg-elevated)] shadow-[var(--dn-shadow-xs)]">
                          <img
                            src={avatarSrc}
                            alt={displayName ? `${displayName} profile avatar` : 'Profile avatar'}
                            onError={(e) => {
                              e.currentTarget.onerror = null;
                              e.currentTarget.src = fallbackAvatar;
                            }}
                            className="h-full w-full object-cover"
                          />
                        </div>
                      </div>

                      <h2 className="max-w-full truncate text-lg font-semibold text-[var(--dn-text-primary)]">
                        {displayName || 'Developer Account'}
                      </h2>
                      {user?.username && (
                        <p className="mt-1 font-mono text-xs text-[var(--dn-brand-primary-text)]">
                          @{user.username}
                        </p>
                      )}
                      <p className="mt-1 max-w-full truncate text-xs text-[var(--dn-text-secondary)]">
                        {displayEmail}
                      </p>

                      <div className="mt-4 flex items-start gap-1.5 rounded-[var(--dn-radius-md)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] px-3 py-2 text-left text-[11px] leading-relaxed text-[var(--dn-text-muted)]">
                        <Info size={13} className="mt-0.5 shrink-0" aria-hidden="true" />
                        <span>
                          {hasRealOAuthAvatar
                            ? 'Profile photo is synced from your Google account.'
                            : 'Neutral initials avatar generated from your display name.'}
                        </span>
                      </div>
                    </div>

                    {/* Right Side: Editable Profile Form */}
                    <div className="p-6 sm:p-8 md:w-2/3">
                      <form onSubmit={handleSaveProfile} noValidate className="flex flex-col gap-5">
                        {submitError && (
                          <div
                            role="alert"
                            className="flex items-start gap-2 rounded-[var(--dn-radius-md)] border border-[var(--dn-status-danger-border)] bg-[var(--dn-status-danger-bg)] px-3.5 py-2.5 text-xs text-[var(--dn-status-danger)]"
                          >
                            <AlertCircle size={15} className="mt-0.5 shrink-0" aria-hidden="true" />
                            <span>{submitError}</span>
                          </div>
                        )}

                        {saveSuccessMessage && !submitError && (
                          <div
                            role="status"
                            className="flex items-center gap-2 rounded-[var(--dn-radius-md)] border border-[var(--dn-status-success-border)] bg-[var(--dn-status-success-bg)] px-3.5 py-2.5 text-xs font-medium text-[var(--dn-status-success)]"
                          >
                            <Check size={14} aria-hidden="true" />
                            <span>{saveSuccessMessage}</span>
                          </div>
                        )}

                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                          <div className="space-y-1.5">
                            <label
                              htmlFor="settings-full-name"
                              className="block text-xs font-semibold text-[var(--dn-text-primary)]"
                            >
                              Full Name <span className="text-[var(--dn-status-danger)]">*</span>
                            </label>
                            <input
                              id="settings-full-name"
                              type="text"
                              name="name"
                              value={profileForm.name}
                              onChange={handleProfileChange}
                              maxLength={MAX_NAME_LENGTH}
                              aria-invalid={Boolean(fieldErrors.name)}
                              aria-describedby={fieldErrors.name ? 'settings-name-error' : undefined}
                              placeholder="Your full name"
                              className="w-full rounded-[var(--dn-radius-md)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-canvas)] px-3.5 py-2.5 text-sm text-[var(--dn-text-primary)] placeholder:text-[var(--dn-text-muted)] transition-colors focus:border-[var(--dn-border-focus)] focus:outline-none focus:ring-2 focus:ring-[var(--dn-brand-primary)]/20"
                            />
                            {fieldErrors.name && (
                              <p id="settings-name-error" className="text-xs text-[var(--dn-status-danger)]">
                                {fieldErrors.name}
                              </p>
                            )}
                          </div>

                          <div className="space-y-1.5">
                            <label
                              htmlFor="settings-username"
                              className="block text-xs font-semibold text-[var(--dn-text-primary)]"
                            >
                              Username
                            </label>
                            <input
                              id="settings-username"
                              type="text"
                              name="username"
                              value={profileForm.username}
                              onChange={handleProfileChange}
                              maxLength={30}
                              aria-invalid={Boolean(fieldErrors.username)}
                              aria-describedby={
                                fieldErrors.username ? 'settings-username-error' : 'settings-username-hint'
                              }
                              placeholder="e.g. dev_handle"
                              className="w-full rounded-[var(--dn-radius-md)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-canvas)] px-3.5 py-2.5 font-mono text-sm text-[var(--dn-text-primary)] placeholder:text-[var(--dn-text-muted)] transition-colors focus:border-[var(--dn-border-focus)] focus:outline-none focus:ring-2 focus:ring-[var(--dn-brand-primary)]/20"
                            />
                            {fieldErrors.username ? (
                              <p
                                id="settings-username-error"
                                className="text-xs text-[var(--dn-status-danger)]"
                              >
                                {fieldErrors.username}
                              </p>
                            ) : (
                              <p
                                id="settings-username-hint"
                                className="text-[11px] text-[var(--dn-text-muted)]"
                              >
                                3-30 lowercase letters, numbers, underscores, or hyphens.
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <label
                            htmlFor="settings-email"
                            className="flex items-center gap-1.5 text-xs font-semibold text-[var(--dn-text-primary)]"
                          >
                            <span>Email</span>
                            <span className="inline-flex items-center gap-1 rounded-[var(--dn-radius-sm)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[var(--dn-text-muted)]">
                              <Lock size={9} aria-hidden="true" />
                              Read-only
                            </span>
                          </label>
                          <input
                            id="settings-email"
                            type="email"
                            name="email"
                            value={displayEmail}
                            readOnly
                            aria-readonly="true"
                            aria-describedby="settings-email-hint"
                            className="w-full cursor-not-allowed rounded-[var(--dn-radius-md)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)]/70 px-3.5 py-2.5 text-sm text-[var(--dn-text-secondary)] focus:outline-none"
                          />
                          <p id="settings-email-hint" className="text-[11px] text-[var(--dn-text-muted)]">
                            Email changes are locked until email verification is supported.
                          </p>
                        </div>

                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between">
                            <label
                              htmlFor="settings-bio"
                              className="block text-xs font-semibold text-[var(--dn-text-primary)]"
                            >
                              Bio
                            </label>
                            <span className="font-mono text-[11px] text-[var(--dn-text-muted)]">
                              {profileForm.bio.trim().length}/{MAX_BIO_LENGTH}
                            </span>
                          </div>
                          <textarea
                            id="settings-bio"
                            name="bio"
                            rows={3}
                            value={profileForm.bio}
                            onChange={handleProfileChange}
                            maxLength={MAX_BIO_LENGTH}
                            aria-invalid={Boolean(fieldErrors.bio)}
                            aria-describedby={fieldErrors.bio ? 'settings-bio-error' : undefined}
                            placeholder="Share a short summary about what you build..."
                            className="w-full resize-none rounded-[var(--dn-radius-md)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-canvas)] px-3.5 py-2.5 text-sm text-[var(--dn-text-primary)] placeholder:text-[var(--dn-text-muted)] transition-colors focus:border-[var(--dn-border-focus)] focus:outline-none focus:ring-2 focus:ring-[var(--dn-brand-primary)]/20"
                          />
                          {fieldErrors.bio && (
                            <p id="settings-bio-error" className="text-xs text-[var(--dn-status-danger)]">
                              {fieldErrors.bio}
                            </p>
                          )}
                        </div>

                        <div className="space-y-1.5">
                          <label
                            htmlFor="settings-github"
                            className="block text-xs font-semibold text-[var(--dn-text-primary)]"
                          >
                            GitHub Profile
                          </label>
                          <input
                            id="settings-github"
                            type="text"
                            name="github"
                            value={profileForm.github}
                            onChange={handleProfileChange}
                            maxLength={200}
                            aria-invalid={Boolean(fieldErrors.github)}
                            aria-describedby={
                              fieldErrors.github ? 'settings-github-error' : 'settings-github-hint'
                            }
                            placeholder="https://github.com/username or username"
                            className="w-full rounded-[var(--dn-radius-md)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-canvas)] px-3.5 py-2.5 font-mono text-sm text-[var(--dn-text-primary)] placeholder:text-[var(--dn-text-muted)] transition-colors focus:border-[var(--dn-border-focus)] focus:outline-none focus:ring-2 focus:ring-[var(--dn-brand-primary)]/20"
                          />
                          {fieldErrors.github ? (
                            <p id="settings-github-error" className="text-xs text-[var(--dn-status-danger)]">
                              {fieldErrors.github}
                            </p>
                          ) : (
                            <p id="settings-github-hint" className="text-[11px] text-[var(--dn-text-muted)]">
                              Optional GitHub handle or full https://github.com/username link.
                            </p>
                          )}
                        </div>

                        <div className="mt-2 flex justify-end">
                          <button
                            type="submit"
                            disabled={isSaving}
                            className="inline-flex items-center gap-2 rounded-[var(--dn-radius-md)] bg-[var(--dn-brand-primary-btn)] px-5 py-2.5 text-sm font-semibold text-[var(--dn-brand-primary-fg)] transition-colors hover:bg-[var(--dn-brand-primary-hover)] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
                          >
                            {isSaving && <Loader2 size={15} className="animate-spin" aria-hidden="true" />}
                            <span>{isSaving ? 'Saving...' : 'Save Changes'}</span>
                          </button>
                        </div>
                      </form>
                    </div>
                  </div>
                )}
              </section>
            )}

            {/* APPEARANCE TAB */}
            {activeTab === 'appearance' && (
              <section
                id="settings-panel-appearance"
                role="tabpanel"
                aria-labelledby="settings-tab-appearance"
                className="space-y-8"
              >
                <div className="rounded-[var(--dn-radius-xl)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] p-6 shadow-[var(--dn-shadow-xs)] sm:p-8">
                  <div className="mb-6">
                    <h2 className="text-lg font-semibold text-[var(--dn-text-primary)]">
                      Appearance
                    </h2>
                    <p className="mt-1 text-sm text-[var(--dn-text-secondary)]">
                      Choose how DevNote renders across your workspace. Preferences apply immediately.
                    </p>
                  </div>

                  <div
                    role="radiogroup"
                    aria-label="Theme preference"
                    className="grid max-w-4xl grid-cols-1 gap-5 sm:grid-cols-3"
                  >
                    {/* Light Mode */}
                    <button
                      type="button"
                      role="radio"
                      aria-checked={theme === 'light'}
                      onClick={() => setTheme('light')}
                      className={`group flex flex-col rounded-[var(--dn-radius-xl)] border-2 p-2 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)] ${
                        theme === 'light'
                          ? 'border-[var(--dn-brand-primary)] bg-[var(--dn-brand-primary-subtle)]'
                          : 'border-[var(--dn-border-subtle)] bg-transparent hover:border-[var(--dn-border-default)]'
                      }`}
                    >
                      <div className="relative flex h-36 w-full flex-col gap-2.5 overflow-hidden rounded-[var(--dn-radius-lg)] border border-[#e8e9f0] bg-[#f5f6fa] p-3.5">
                        <div className="flex items-center gap-1.5">
                          <span className="h-2 w-2 rounded-full bg-red-400" />
                          <span className="h-2 w-2 rounded-full bg-yellow-400" />
                          <span className="h-2 w-2 rounded-full bg-green-400" />
                        </div>
                        <div className="h-2.5 w-1/3 rounded-full bg-[#e8e9f0]" />
                        <div className="h-10 w-full rounded-[var(--dn-radius-md)] border border-[#e8e9f0] bg-white" />
                        <div className="flex gap-2">
                          <div className="h-6 w-1/2 rounded-[var(--dn-radius-md)] border border-[#e8e9f0] bg-white" />
                          <div className="h-6 w-1/2 rounded-[var(--dn-radius-md)] border border-[#e8e9f0] bg-white" />
                        </div>
                        {theme === 'light' && (
                          <span className="absolute bottom-2.5 right-2.5 flex h-6 w-6 items-center justify-center rounded-full bg-[#6741d9] text-white">
                            <Check size={14} strokeWidth={3} aria-hidden="true" />
                          </span>
                        )}
                      </div>
                      <div className="flex items-center justify-center gap-2 py-3 text-sm font-semibold text-[var(--dn-text-primary)]">
                        <Sun
                          size={16}
                          className={
                            theme === 'light'
                              ? 'text-[var(--dn-brand-primary-text)]'
                              : 'text-[var(--dn-text-muted)]'
                          }
                          aria-hidden="true"
                        />
                        <span>Light</span>
                      </div>
                    </button>

                    {/* Dark Mode */}
                    <button
                      type="button"
                      role="radio"
                      aria-checked={theme === 'dark'}
                      onClick={() => setTheme('dark')}
                      className={`group flex flex-col rounded-[var(--dn-radius-xl)] border-2 p-2 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)] ${
                        theme === 'dark'
                          ? 'border-[var(--dn-brand-primary)] bg-[var(--dn-brand-primary-subtle)]'
                          : 'border-[var(--dn-border-subtle)] bg-transparent hover:border-[var(--dn-border-default)]'
                      }`}
                    >
                      <div className="relative flex h-36 w-full flex-col gap-2.5 overflow-hidden rounded-[var(--dn-radius-lg)] border border-[#292b36] bg-[#08090d] p-3.5">
                        <div className="flex items-center gap-1.5">
                          <span className="h-2 w-2 rounded-full bg-red-500" />
                          <span className="h-2 w-2 rounded-full bg-yellow-500" />
                          <span className="h-2 w-2 rounded-full bg-green-500" />
                        </div>
                        <div className="h-2.5 w-1/3 rounded-full bg-[#292b36]" />
                        <div className="h-10 w-full rounded-[var(--dn-radius-md)] border border-[#292b36] bg-[#13141c]" />
                        <div className="flex gap-2">
                          <div className="h-6 w-1/2 rounded-[var(--dn-radius-md)] border border-[#292b36] bg-[#13141c]" />
                          <div className="h-6 w-1/2 rounded-[var(--dn-radius-md)] border border-[#292b36] bg-[#13141c]" />
                        </div>
                        {theme === 'dark' && (
                          <span className="absolute bottom-2.5 right-2.5 flex h-6 w-6 items-center justify-center rounded-full bg-[#8b5cf6] text-white">
                            <Check size={14} strokeWidth={3} aria-hidden="true" />
                          </span>
                        )}
                      </div>
                      <div className="flex items-center justify-center gap-2 py-3 text-sm font-semibold text-[var(--dn-text-primary)]">
                        <Moon
                          size={16}
                          className={
                            theme === 'dark'
                              ? 'text-[var(--dn-brand-primary-text)]'
                              : 'text-[var(--dn-text-muted)]'
                          }
                          aria-hidden="true"
                        />
                        <span>Dark</span>
                      </div>
                    </button>

                    {/* System Mode */}
                    <button
                      type="button"
                      role="radio"
                      aria-checked={theme === 'system'}
                      onClick={() => setTheme('system')}
                      className={`group flex flex-col rounded-[var(--dn-radius-xl)] border-2 p-2 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)] ${
                        theme === 'system'
                          ? 'border-[var(--dn-brand-primary)] bg-[var(--dn-brand-primary-subtle)]'
                          : 'border-[var(--dn-border-subtle)] bg-transparent hover:border-[var(--dn-border-default)]'
                      }`}
                    >
                      <div className="relative flex h-36 w-full overflow-hidden rounded-[var(--dn-radius-lg)] border border-[var(--dn-border-default)]">
                        <div className="flex w-1/2 flex-col gap-2 bg-[#f5f6fa] p-3">
                          <div className="h-2.5 w-2/3 rounded-full bg-[#e8e9f0]" />
                          <div className="h-10 w-full rounded-[var(--dn-radius-md)] border border-[#e8e9f0] bg-white" />
                          <div className="h-6 w-full rounded-[var(--dn-radius-md)] border border-[#e8e9f0] bg-white" />
                        </div>
                        <div className="flex w-1/2 flex-col gap-2 bg-[#08090d] p-3">
                          <div className="h-2.5 w-2/3 rounded-full bg-[#292b36]" />
                          <div className="h-10 w-full rounded-[var(--dn-radius-md)] border border-[#292b36] bg-[#13141c]" />
                          <div className="h-6 w-full rounded-[var(--dn-radius-md)] border border-[#292b36] bg-[#13141c]" />
                        </div>
                        {theme === 'system' && (
                          <span className="absolute bottom-2.5 right-2.5 flex h-6 w-6 items-center justify-center rounded-full bg-[var(--dn-brand-primary-btn)] text-white">
                            <Check size={14} strokeWidth={3} aria-hidden="true" />
                          </span>
                        )}
                      </div>
                      <div className="flex items-center justify-center gap-2 py-3 text-sm font-semibold text-[var(--dn-text-primary)]">
                        <Monitor
                          size={16}
                          className={
                            theme === 'system'
                              ? 'text-[var(--dn-brand-primary-text)]'
                              : 'text-[var(--dn-text-muted)]'
                          }
                          aria-hidden="true"
                        />
                        <span>
                          System ({resolvedTheme === 'dark' ? 'Dark' : 'Light'})
                        </span>
                      </div>
                    </button>
                  </div>
                </div>

                {/* Danger Zone Section */}
                <div className="rounded-[var(--dn-radius-xl)] border border-[var(--dn-status-danger-border)] bg-[var(--dn-bg-surface)] p-6 shadow-[var(--dn-shadow-xs)] sm:p-8">
                  <h2 className="text-lg font-semibold text-[var(--dn-status-danger)]">Danger Zone</h2>

                  <div className="mt-5 flex flex-col justify-between gap-5 border-t border-[var(--dn-border-subtle)] pt-5 sm:flex-row sm:items-center">
                    <div>
                      <h3 className="text-sm font-semibold text-[var(--dn-text-primary)]">
                        Logout from DevNote
                      </h3>
                      <p className="mt-1 text-xs text-[var(--dn-text-secondary)]">
                        End your current session on this browser. You will need to log back in to access your workspace.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsLogoutDialogOpen(true)}
                      className="shrink-0 rounded-[var(--dn-radius-md)] border border-[var(--dn-status-danger-border)] bg-[var(--dn-status-danger-bg)] px-6 py-2.5 text-sm font-semibold text-[var(--dn-status-danger)] transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-status-danger)]"
                    >
                      Logout
                    </button>
                  </div>
                </div>
              </section>
            )}
          </div>
        </div>

        {/* Logout Confirmation Dialog */}
        {isLogoutDialogOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="settings-logout-title"
            onClick={(e) => {
              if (e.target === e.currentTarget && !isLoggingOut) setIsLogoutDialogOpen(false);
            }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--dn-bg-overlay)] p-4 backdrop-blur-sm"
          >
            <div className="w-full max-w-sm rounded-[var(--dn-radius-xl)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)] p-6 shadow-[var(--dn-shadow-md)]">
              <div className="flex flex-col items-center text-center">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-[var(--dn-status-danger-border)] bg-[var(--dn-status-danger-bg)] text-[var(--dn-status-danger)]">
                  <LogOut size={22} aria-hidden="true" />
                </div>
                <h3
                  id="settings-logout-title"
                  className="mb-1.5 text-lg font-semibold text-[var(--dn-text-primary)]"
                >
                  Logout
                </h3>
                <p className="mb-6 text-sm text-[var(--dn-text-secondary)]">
                  Are you sure you want to end your DevNote session?
                </p>

                <div className="flex w-full flex-col gap-2.5">
                  <button
                    type="button"
                    disabled={isLoggingOut}
                    onClick={handleLogout}
                    className="w-full rounded-[var(--dn-radius-md)] bg-[var(--dn-status-danger)] py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-status-danger)]"
                  >
                    {isLoggingOut ? 'Logging out...' : 'Logout'}
                  </button>
                  <button
                    type="button"
                    disabled={isLoggingOut}
                    onClick={() => setIsLogoutDialogOpen(false)}
                    className="w-full rounded-[var(--dn-radius-md)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-elevated)] py-2.5 text-sm font-semibold text-[var(--dn-text-primary)] transition-colors hover:bg-[var(--dn-bg-subtle)] disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </MotionConfig>
  );
}
