const crypto = require('crypto');

const ALGORITHM = 'aes-256-gcm';
const IV_LENGTH = 12;
const AUTH_TAG_LENGTH = 16;
const KEY_LENGTH = 32;
const CURRENT_ENCRYPTION_VERSION = 1;

class EnvEncryptionConfigError extends Error {
  constructor(message = 'Secret encryption is not properly configured on the server.') {
    super(message);
    this.name = 'EnvEncryptionConfigError';
    this.statusCode = 503;
  }
}

class EnvDecryptionError extends Error {
  constructor(message = 'Failed to decrypt secret value.') {
    super(message);
    this.name = 'EnvDecryptionError';
    this.statusCode = 500;
  }
}

/**
 * Parses and validates ENV_ENCRYPTION_KEY as a 32-byte key encoded in
 * either 64-character hex or canonical base64. Fails closed on missing,
 * malformed, all-zero, or JWT-reused keys.
 */
function getValidatedEncryptionKey() {
  const raw = process.env.ENV_ENCRYPTION_KEY;
  if (typeof raw !== 'string' || raw.trim() === '') {
    throw new EnvEncryptionConfigError();
  }

  const trimmed = raw.trim();

  if (process.env.JWT_SECRET && trimmed === process.env.JWT_SECRET.trim()) {
    throw new EnvEncryptionConfigError(
      'Invalid encryption configuration: ENV_ENCRYPTION_KEY must not reuse JWT_SECRET.'
    );
  }

  let keyBuffer = null;

  if (/^[0-9a-fA-F]{64}$/.test(trimmed)) {
    keyBuffer = Buffer.from(trimmed, 'hex');
  } else if (/^[A-Za-z0-9+/]{43}=$/.test(trimmed)) {
    const decoded = Buffer.from(trimmed, 'base64');
    if (decoded.length === KEY_LENGTH && decoded.toString('base64') === trimmed) {
      keyBuffer = decoded;
    }
  }

  if (!keyBuffer || keyBuffer.length !== KEY_LENGTH || keyBuffer.every((byte) => byte === 0)) {
    throw new EnvEncryptionConfigError(
      'Invalid encryption configuration: ENV_ENCRYPTION_KEY must be a 32-byte key encoded as 64 hex chars or 44 base64 chars.'
    );
  }

  return keyBuffer;
}

/**
 * Builds Additional Authenticated Data (AAD) binding ciphertext to its
 * immutable project and EnvVar record identities.
 */
function buildAad(projectId, envVarId, version = CURRENT_ENCRYPTION_VERSION) {
  if (!projectId || !envVarId) {
    throw new EnvDecryptionError('Missing record identity context for authenticated encryption.');
  }
  return Buffer.from(`devnote:envvar:v${version}:${projectId.toString()}:${envVarId.toString()}`, 'utf8');
}

/**
 * Encrypts a secret value with AES-256-GCM using a fresh 12-byte random IV
 * and 16-byte authentication tag bound to (projectId, envVarId).
 */
function encryptSecretValue(plaintext, { projectId, envVarId }) {
  if (typeof plaintext !== 'string' || plaintext.length === 0) {
    throw new Error('Secret plaintext must be a non-empty string.');
  }

  const key = getValidatedEncryptionKey();
  const iv = crypto.randomBytes(IV_LENGTH);
  const aad = buildAad(projectId, envVarId, CURRENT_ENCRYPTION_VERSION);

  const cipher = crypto.createCipheriv(ALGORITHM, key, iv, {
    authTagLength: AUTH_TAG_LENGTH,
  });
  cipher.setAAD(aad);

  const ciphertext = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  const authTag = cipher.getAuthTag();

  if (authTag.length !== AUTH_TAG_LENGTH) {
    throw new Error('Unexpected authentication tag length.');
  }

  return {
    encryptedValue: ciphertext.toString('base64'),
    iv: iv.toString('base64'),
    authTag: authTag.toString('base64'),
    encryptionVersion: CURRENT_ENCRYPTION_VERSION,
  };
}

/**
 * Decrypts and authenticates an encrypted secret value.
 */
function decryptSecretValue(
  { encryptedValue, iv, authTag, encryptionVersion },
  { projectId, envVarId }
) {
  const key = getValidatedEncryptionKey();

  if (
    encryptionVersion !== CURRENT_ENCRYPTION_VERSION ||
    typeof encryptedValue !== 'string' ||
    typeof iv !== 'string' ||
    typeof authTag !== 'string' ||
    !encryptedValue ||
    !iv ||
    !authTag
  ) {
    throw new EnvDecryptionError();
  }

  try {
    const ivBuf = Buffer.from(iv, 'base64');
    const authTagBuf = Buffer.from(authTag, 'base64');
    const ciphertextBuf = Buffer.from(encryptedValue, 'base64');

    if (ivBuf.length !== IV_LENGTH || authTagBuf.length !== AUTH_TAG_LENGTH || ciphertextBuf.length === 0) {
      throw new EnvDecryptionError();
    }

    const aad = buildAad(projectId, envVarId, encryptionVersion);
    const decipher = crypto.createDecipheriv(ALGORITHM, key, ivBuf, {
      authTagLength: AUTH_TAG_LENGTH,
    });
    decipher.setAAD(aad);
    decipher.setAuthTag(authTagBuf);

    const decrypted = Buffer.concat([decipher.update(ciphertextBuf), decipher.final()]);
    return decrypted.toString('utf8');
  } catch (err) {
    if (err instanceof EnvEncryptionConfigError) {
      throw err;
    }
    throw new EnvDecryptionError();
  }
}

module.exports = {
  ALGORITHM,
  IV_LENGTH,
  AUTH_TAG_LENGTH,
  KEY_LENGTH,
  CURRENT_ENCRYPTION_VERSION,
  EnvEncryptionConfigError,
  EnvDecryptionError,
  getValidatedEncryptionKey,
  encryptSecretValue,
  decryptSecretValue,
};
