const SAFE_AVATAR_PROTOCOLS = new Set(['http:', 'https:']);

/**
 * Derive 1-2 neutral uppercase initials from a user's display name or email.
 * Never infers gender or personal attributes from names or usernames.
 */
export function getUserInitials(name, email = '') {
  const raw = String(name || '').trim();
  if (raw) {
    const parts = raw.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
    }
    return raw.slice(0, 2).toUpperCase();
  }
  const emailChar = String(email || '').trim()[0];
  return emailChar ? emailChar.toUpperCase() : 'U';
}

/**
 * Generate a deterministic, gender-neutral inline SVG initials avatar URI
 * styled in Midnight Studio violet (#6741D9) so avatars work reliably both
 * online and offline without external cartoon generators.
 */
export function getNeutralInitialsAvatarUrl(name, email = '') {
  const initials = getUserInitials(name, email);
  const safeInitials = initials.replace(/[^A-Z0-9]/g, '') || 'U';
  const svg = [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" role="img" aria-label="User initials avatar">',
    '<rect width="96" height="96" rx="48" fill="#6741D9"/>',
    `<text x="50%" y="52%" dominant-baseline="middle" text-anchor="middle" fill="#FFFFFF" font-family="Inter, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif" font-size="36" font-weight="600" letter-spacing="1">${safeInitials}</text>`,
    '</svg>',
  ].join('');
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

/**
 * Validate an external avatar URL (e.g. Google OAuth photo URL) before rendering.
 */
export function isSafeAvatarUrl(url) {
  if (typeof url !== 'string' || !url.trim()) return false;
  try {
    const parsed = new URL(url.trim());
    return SAFE_AVATAR_PROTOCOLS.has(parsed.protocol);
  } catch {
    return false;
  }
}

/**
 * Return the user's real OAuth profile picture when valid, or the neutral initials SVG.
 */
export function getUserAvatarSrc(user) {
  if (user && isSafeAvatarUrl(user.avatar)) {
    return user.avatar.trim();
  }
  return getNeutralInitialsAvatarUrl(user?.name, user?.email);
}
