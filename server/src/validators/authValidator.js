const ALLOWED_PROFILE_FIELDS = ['name', 'username', 'bio', 'github'];

const USERNAME_REGEX = /^[a-z0-9_-]{3,30}$/;
const GITHUB_HANDLE_REGEX = /^[a-zA-Z0-9](?:[a-zA-Z0-9]|-(?=[a-zA-Z0-9])){0,38}$/;

const MAX_NAME_LENGTH = 100;
const MAX_BIO_LENGTH = 500;
const MAX_GITHUB_LENGTH = 200;

const isPlainObject = (val) =>
  Boolean(val) && typeof val === 'object' && !Array.isArray(val);

/**
 * Normalize optional username:
 * trims & lowercases non-empty strings; maps null/undefined/empty string to undefined
 * so sparse unique indexes never store duplicate empty strings.
 */
function normalizeUsername(raw) {
  if (raw === undefined || raw === null) return undefined;
  const trimmed = String(raw).trim().toLowerCase();
  return trimmed === '' ? undefined : trimmed;
}

/**
 * Validate and normalize an optional GitHub username or profile URL.
 * Returns { valid: true, value } or { valid: false, message }.
 */
function validateAndNormalizeGithub(raw) {
  if (typeof raw !== 'string') {
    return { valid: false, message: 'GitHub profile must be a string' };
  }

  const trimmed = raw.trim();
  if (!trimmed) {
    return { valid: true, value: '' };
  }

  if (trimmed.length > MAX_GITHUB_LENGTH) {
    return {
      valid: false,
      message: `GitHub profile cannot exceed ${MAX_GITHUB_LENGTH} characters`,
    };
  }

  if (GITHUB_HANDLE_REGEX.test(trimmed)) {
    return { valid: true, value: trimmed };
  }

  const withScheme = /^(?:www\.)?github\.com\//i.test(trimmed)
    ? `https://${trimmed}`
    : trimmed;

  let parsed;
  try {
    parsed = new URL(withScheme);
  } catch {
    return {
      valid: false,
      message: 'Please provide a valid GitHub username or https://github.com/username URL',
    };
  }

  const host = parsed.hostname.toLowerCase();
  if (
    (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') ||
    (host !== 'github.com' && host !== 'www.github.com') ||
    parsed.search ||
    parsed.hash
  ) {
    return {
      valid: false,
      message: 'Please provide a valid GitHub username or https://github.com/username URL',
    };
  }

  const segments = parsed.pathname.split('/').filter(Boolean);
  if (segments.length !== 1 || !GITHUB_HANDLE_REGEX.test(segments[0])) {
    return {
      valid: false,
      message: 'Please provide a valid GitHub username or https://github.com/username URL',
    };
  }

  return { valid: true, value: `https://github.com/${segments[0]}` };
}

/**
 * Validate and normalize PATCH /api/auth/me payload using strict field allowlisting.
 */
function validateProfileUpdatePayload(body) {
  if (!isPlainObject(body)) {
    return { valid: false, message: 'Invalid request body' };
  }

  const keys = Object.keys(body);
  if (keys.length === 0) {
    return { valid: false, message: 'At least one profile field must be provided' };
  }

  const disallowed = keys.filter((key) => !ALLOWED_PROFILE_FIELDS.includes(key));
  if (disallowed.length > 0) {
    return {
      valid: false,
      message: `Unsupported or protected fields are not allowed: ${disallowed.join(', ')}`,
    };
  }

  const updates = {};

  if (Object.prototype.hasOwnProperty.call(body, 'name')) {
    if (typeof body.name !== 'string') {
      return { valid: false, message: 'Name must be a string' };
    }
    const trimmedName = body.name.trim();
    if (!trimmedName) {
      return { valid: false, message: 'Name is required' };
    }
    if (trimmedName.length > MAX_NAME_LENGTH) {
      return {
        valid: false,
        message: `Name cannot exceed ${MAX_NAME_LENGTH} characters`,
      };
    }
    updates.name = trimmedName;
  }

  if (Object.prototype.hasOwnProperty.call(body, 'username')) {
    if (typeof body.username !== 'string') {
      return { valid: false, message: 'Username must be a string' };
    }
    const normalized = normalizeUsername(body.username);
    if (normalized !== undefined && !USERNAME_REGEX.test(normalized)) {
      return {
        valid: false,
        message:
          'Username must be 3-30 characters and contain only letters, numbers, underscores, or hyphens',
      };
    }
    updates.username = normalized;
  }

  if (Object.prototype.hasOwnProperty.call(body, 'bio')) {
    if (typeof body.bio !== 'string') {
      return { valid: false, message: 'Bio must be a string' };
    }
    const trimmedBio = body.bio.trim();
    if (trimmedBio.length > MAX_BIO_LENGTH) {
      return {
        valid: false,
        message: `Bio cannot exceed ${MAX_BIO_LENGTH} characters`,
      };
    }
    updates.bio = trimmedBio;
  }

  if (Object.prototype.hasOwnProperty.call(body, 'github')) {
    const githubResult = validateAndNormalizeGithub(body.github);
    if (!githubResult.valid) {
      return { valid: false, message: githubResult.message };
    }
    updates.github = githubResult.value;
  }

  return { valid: true, updates };
}

module.exports = {
  ALLOWED_PROFILE_FIELDS,
  USERNAME_REGEX,
  GITHUB_HANDLE_REGEX,
  MAX_NAME_LENGTH,
  MAX_BIO_LENGTH,
  MAX_GITHUB_LENGTH,
  normalizeUsername,
  validateAndNormalizeGithub,
  validateProfileUpdatePayload,
};
