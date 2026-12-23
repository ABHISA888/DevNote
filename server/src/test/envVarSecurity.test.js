const { describe, it, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('crypto');
const http = require('node:http');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');

// Configure isolated test environment BEFORE loading app/models
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = process.env.TEST_JWT_SECRET || 'devnote-isolated-env-test-jwt-secret';
const VALID_TEST_KEY = crypto.randomBytes(32).toString('hex');
process.env.ENV_ENCRYPTION_KEY = VALID_TEST_KEY;

const testMongoUri = process.env.TEST_MONGODB_URI || 'mongodb://127.0.0.1:27018/devnote_env_security_test';
const parsedMongoUrl = new URL(testMongoUri);
assert.equal(parsedMongoUrl.protocol, 'mongodb:', 'Test DB must use local mongodb:// protocol, never Atlas SRV');
assert.ok(
  parsedMongoUrl.hostname === '127.0.0.1' || parsedMongoUrl.hostname === 'localhost',
  `Refusing to run tests against non-local host: ${parsedMongoUrl.hostname}`
);
assert.ok(!testMongoUri.includes('mongodb.net'), 'Refusing to run tests against MongoDB Atlas');
process.env.MONGODB_URI = testMongoUri;

const app = require('../app');
const User = require('../models/User');
const Project = require('../models/Project');
const TeamMember = require('../models/TeamMember');
const EnvVar = require('../models/EnvVar');
const EnvAuditLog = require('../models/EnvAuditLog');
const {
  encryptSecretValue,
  decryptSecretValue,
  EnvEncryptionConfigError,
  EnvDecryptionError,
} = require('../utils/envCrypto');
const { migrateEnvSecrets } = require('../scripts/migrateEnvSecrets');

let server;
let baseUrl;

const signToken = (userId) =>
  jwt.sign({ id: userId.toString() }, process.env.JWT_SECRET, { expiresIn: '1h' });

const apiRequest = async (path, { method = 'GET', token, body } = {}) => {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const text = await res.text();
  let json;
  try {
    json = JSON.parse(text);
  } catch {
    json = { raw: text };
  }
  return { status: res.status, headers: res.headers, body: json };
};

describe('DevNote Environment Variable Security Suite', () => {
  let ownerUser;
  let editorUser;
  let viewerUser;
  let outsiderUser;

  let ownerToken;
  let editorToken;
  let viewerToken;
  let outsiderToken;

  let ownerProject;
  let outsiderProject;

  before(async () => {
    await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
      family: 4,
    });
    assert.ok(
      mongoose.connection.host === '127.0.0.1' || mongoose.connection.host === 'localhost',
      'Connected host must be local'
    );
    assert.equal(mongoose.connection.name, 'devnote_env_security_test');

    server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const address = server.address();
    baseUrl = `http://127.0.0.1:${address.port}`;
  });

  after(async () => {
    if (mongoose.connection.readyState === 1) {
      assert.ok(
        mongoose.connection.host === '127.0.0.1' || mongoose.connection.host === 'localhost',
        'Refusing to drop non-local database'
      );
      await mongoose.connection.dropDatabase();
      await mongoose.disconnect();
    }
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
  });

  beforeEach(async () => {
    process.env.ENV_ENCRYPTION_KEY = VALID_TEST_KEY;

    await Promise.all([
      User.deleteMany({}),
      Project.deleteMany({}),
      TeamMember.deleteMany({}),
      EnvVar.deleteMany({}),
      EnvAuditLog.deleteMany({}),
    ]);

    ownerUser = await User.create({
      name: 'Owner User',
      email: 'env-owner@test.com',
      password: 'Password123!',
      provider: 'local',
    });
    editorUser = await User.create({
      name: 'Editor User',
      email: 'env-editor@test.com',
      password: 'Password123!',
      provider: 'local',
    });
    viewerUser = await User.create({
      name: 'Viewer User',
      email: 'env-viewer@test.com',
      password: 'Password123!',
      provider: 'local',
    });
    outsiderUser = await User.create({
      name: 'Outsider User',
      email: 'env-outsider@test.com',
      password: 'Password123!',
      provider: 'local',
    });

    ownerToken = signToken(ownerUser._id);
    editorToken = signToken(editorUser._id);
    viewerToken = signToken(viewerUser._id);
    outsiderToken = signToken(outsiderUser._id);

    const futureDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    ownerProject = await Project.create({
      name: 'Vault Test Project',
      description: 'Project for testing AES-256-GCM env var security.',
      category: 'Backend',
      visibility: 'private',
      techStack: ['Node.js'],
      deadline: futureDate,
      owner: ownerUser._id,
    });

    outsiderProject = await Project.create({
      name: 'Outsider Vault Project',
      description: 'Separate project owned by outsider.',
      category: 'Backend',
      visibility: 'private',
      techStack: ['Node.js'],
      deadline: futureDate,
      owner: outsiderUser._id,
    });

    await TeamMember.create([
      { project: ownerProject._id, user: ownerUser._id, githubUsername: 'owner-gh', role: 'Owner' },
      { project: ownerProject._id, user: editorUser._id, githubUsername: 'editor-gh', role: 'Editor' },
      { project: ownerProject._id, user: viewerUser._id, githubUsername: 'viewer-gh', role: 'Viewer' },
    ]);
  });

  it('1-4. AES-256-GCM round-trip, unique IV/ciphertext per call, and auth-tag/AAD tamper rejection', () => {
    const projectId = ownerProject._id;
    const envVarId = new mongoose.Types.ObjectId();
    const plaintext = 'fake_secret_api_token_12345';

    const first = encryptSecretValue(plaintext, { projectId, envVarId });
    const second = encryptSecretValue(plaintext, { projectId, envVarId });

    assert.equal(first.encryptionVersion, 1);
    assert.equal(Buffer.from(first.iv, 'base64').length, 12);
    assert.equal(Buffer.from(first.authTag, 'base64').length, 16);
    assert.notEqual(first.iv, second.iv);
    assert.notEqual(first.encryptedValue, second.encryptedValue);

    assert.equal(decryptSecretValue(first, { projectId, envVarId }), plaintext);
    assert.equal(decryptSecretValue(second, { projectId, envVarId }), plaintext);

    // Tampered ciphertext fails authentication
    const tamperedBuf = Buffer.from(first.encryptedValue, 'base64');
    tamperedBuf[0] ^= 0xff;
    assert.throws(
      () =>
        decryptSecretValue(
          { ...first, encryptedValue: tamperedBuf.toString('base64') },
          { projectId, envVarId }
        ),
      EnvDecryptionError
    );

    // Tampered authTag fails authentication
    const tamperedTag = Buffer.from(first.authTag, 'base64');
    tamperedTag[0] ^= 0xff;
    assert.throws(
      () =>
        decryptSecretValue(
          { ...first, authTag: tamperedTag.toString('base64') },
          { projectId, envVarId }
        ),
      EnvDecryptionError
    );

    // Wrong project/record identity (AAD mismatch) fails authentication
    assert.throws(
      () => decryptSecretValue(first, { projectId: outsiderProject._id, envVarId }),
      EnvDecryptionError
    );
    assert.throws(
      () => decryptSecretValue(first, { projectId, envVarId: new mongoose.Types.ObjectId() }),
      EnvDecryptionError
    );
  });

  it('5. Fails closed when ENV_ENCRYPTION_KEY is missing, malformed, or reuses JWT_SECRET', async () => {
    // Missing key
    delete process.env.ENV_ENCRYPTION_KEY;
    assert.throws(
      () =>
        encryptSecretValue('secret-value', {
          projectId: ownerProject._id,
          envVarId: new mongoose.Types.ObjectId(),
        }),
      EnvEncryptionConfigError
    );

    const missingCreateRes = await apiRequest(`/api/projects/${ownerProject._id}/envvars`, {
      method: 'POST',
      token: ownerToken,
      body: {
        key: 'FAIL_CLOSED_SECRET',
        value: 'should-not-save',
        environment: 'Production',
        isSecret: true,
      },
    });
    assert.equal(missingCreateRes.status, 503);
    assert.equal(await EnvVar.countDocuments({ key: 'FAIL_CLOSED_SECRET' }), 0);

    // Key reusing JWT_SECRET
    process.env.ENV_ENCRYPTION_KEY = process.env.JWT_SECRET;
    const reusedKeyRes = await apiRequest(`/api/projects/${ownerProject._id}/envvars`, {
      method: 'POST',
      token: ownerToken,
      body: {
        key: 'REUSED_KEY_SECRET',
        value: 'should-not-save',
        environment: 'Production',
        isSecret: true,
      },
    });
    assert.equal(reusedKeyRes.status, 503);

    // Malformed short key
    process.env.ENV_ENCRYPTION_KEY = 'too-short-key';
    const shortKeyRes = await apiRequest(`/api/projects/${ownerProject._id}/envvars`, {
      method: 'POST',
      token: ownerToken,
      body: {
        key: 'SHORT_KEY_SECRET',
        value: 'should-not-save',
        environment: 'Production',
        isSecret: true,
      },
    });
    assert.equal(shortKeyRes.status, 503);

    // Non-secret CRUD still functions without ENV_ENCRYPTION_KEY
    delete process.env.ENV_ENCRYPTION_KEY;
    const nonSecretRes = await apiRequest(`/api/projects/${ownerProject._id}/envvars`, {
      method: 'POST',
      token: editorToken,
      body: {
        key: 'PUBLIC_APP_NAME',
        value: 'DevNote',
        environment: 'Development',
        isSecret: false,
      },
    });
    assert.equal(nonSecretRes.status, 201);
    assert.equal(nonSecretRes.body.data.value, 'DevNote');
  });

  it('1, 6, 10. Stores secrets encrypted only, never exposes plaintext/crypto fields on list/create/update, and Owner reveal works with no-store & audit log', async () => {
    const secretPlaintext = 'fake_db_password_987654';

    const createRes = await apiRequest(`/api/projects/${ownerProject._id}/envvars`, {
      method: 'POST',
      token: ownerToken,
      body: {
        key: 'DATABASE_SECRET',
        value: secretPlaintext,
        description: 'Primary DB credential',
        environment: 'Production',
        isSecret: true,
      },
    });
    assert.equal(createRes.status, 201);
    const created = createRes.body.data;
    assert.equal(created.key, 'DATABASE_SECRET');
    assert.equal(created.isSecret, true);
    assert.equal(created.isEncrypted, true);
    assert.equal(created.value, null);
    assert.equal(created.encryptedValue, undefined);
    assert.equal(created.iv, undefined);
    assert.equal(created.authTag, undefined);
    assert.equal(created.encryptionVersion, undefined);

    // Verify raw MongoDB document does NOT contain plaintext `value`
    const rawDoc = await EnvVar.collection.findOne({ _id: new mongoose.Types.ObjectId(created._id) });
    assert.equal(Object.prototype.hasOwnProperty.call(rawDoc, 'value'), false);
    assert.ok(rawDoc.encryptedValue);
    assert.ok(rawDoc.iv);
    assert.ok(rawDoc.authTag);
    assert.equal(rawDoc.encryptionVersion, 1);
    assert.notEqual(rawDoc.encryptedValue, secretPlaintext);

    // Verify Mongoose toJSON / toObject strips crypto fields
    const mongooseDoc = await EnvVar.findById(created._id).select('+encryptedValue +iv +authTag +encryptionVersion');
    const jsonDoc = mongooseDoc.toJSON();
    assert.equal(jsonDoc.value, undefined);
    assert.equal(jsonDoc.encryptedValue, undefined);
    assert.equal(jsonDoc.iv, undefined);
    assert.equal(jsonDoc.authTag, undefined);
    assert.equal(jsonDoc.encryptionVersion, undefined);

    // GET list never returns plaintext or crypto fields
    const listRes = await apiRequest(`/api/projects/${ownerProject._id}/envvars`, {
      token: ownerToken,
    });
    assert.equal(listRes.status, 200);
    assert.equal(listRes.body.data.length, 1);
    assert.equal(listRes.body.data[0].value, null);
    assert.equal(listRes.body.data[0].encryptedValue, undefined);
    assert.equal(listRes.body.data[0].iv, undefined);
    assert.equal(listRes.body.data[0].authTag, undefined);

    // PATCH update does not echo secret value
    const newSecretPlaintext = 'fake_rotated_db_password_000';
    const updateRes = await apiRequest(`/api/projects/${ownerProject._id}/envvars/${created._id}`, {
      method: 'PATCH',
      token: ownerToken,
      body: { value: newSecretPlaintext, description: 'Rotated' },
    });
    assert.equal(updateRes.status, 200);
    assert.equal(updateRes.body.data.value, null);
    assert.equal(updateRes.body.data.encryptedValue, undefined);

    // Explicit Owner reveal returns decrypted plaintext with Cache-Control: no-store
    const revealRes = await apiRequest(`/api/projects/${ownerProject._id}/envvars/${created._id}/reveal`, {
      method: 'POST',
      token: ownerToken,
    });
    assert.equal(revealRes.status, 200);
    assert.equal(revealRes.headers.get('cache-control'), 'no-store');
    assert.equal(revealRes.body.data.value, newSecretPlaintext);

    // Verify metadata-only audit log recorded without plaintext
    const auditLogs = await EnvAuditLog.find({ envVar: created._id }).sort({ createdAt: 1 });
    assert.ok(auditLogs.some((log) => log.action === 'SECRET_REVEAL' && log.outcome === 'success'));
    for (const log of auditLogs) {
      const serialized = JSON.stringify(log.toObject());
      assert.ok(!serialized.includes(secretPlaintext));
      assert.ok(!serialized.includes(newSecretPlaintext));
    }

    // Reveal fails closed if encryption key becomes invalid
    process.env.ENV_ENCRYPTION_KEY = 'invalid-key';
    const badKeyReveal = await apiRequest(`/api/projects/${ownerProject._id}/envvars/${created._id}/reveal`, {
      method: 'POST',
      token: ownerToken,
    });
    assert.equal(badKeyReveal.status, 503);
    assert.equal(badKeyReveal.headers.get('cache-control'), 'no-store');
  });

  it('7, 8, 9, 14. Enforces Owner/Editor/Viewer/Non-member authorization and non-secret CRUD', async () => {
    // Owner creates a secret and a non-secret
    const secretCreate = await apiRequest(`/api/projects/${ownerProject._id}/envvars`, {
      method: 'POST',
      token: ownerToken,
      body: {
        key: 'OWNER_SECRET',
        value: 'fake_owner_only_secret',
        environment: 'Production',
        isSecret: true,
      },
    });
    assert.equal(secretCreate.status, 201);
    const secretId = secretCreate.body.data._id;

    // Editor can CRUD non-secret variables
    const editorNonSecret = await apiRequest(`/api/projects/${ownerProject._id}/envvars`, {
      method: 'POST',
      token: editorToken,
      body: {
        key: 'API_BASE_URL',
        value: 'https://api.example.test',
        environment: 'Development',
        isSecret: false,
      },
    });
    assert.equal(editorNonSecret.status, 201);
    const nonSecretId = editorNonSecret.body.data._id;

    // Editor can read list (gets non-secret value, masked secret value)
    const editorList = await apiRequest(`/api/projects/${ownerProject._id}/envvars`, {
      token: editorToken,
    });
    assert.equal(editorList.status, 200);
    const editorSecretRow = editorList.body.data.find((v) => v._id === secretId);
    const editorNonSecretRow = editorList.body.data.find((v) => v._id === nonSecretId);
    assert.equal(editorSecretRow.value, null);
    assert.equal(editorNonSecretRow.value, 'https://api.example.test');

    // Editor can update non-secret value
    const editorUpdateNonSecret = await apiRequest(
      `/api/projects/${ownerProject._id}/envvars/${nonSecretId}`,
      {
        method: 'PATCH',
        token: editorToken,
        body: { value: 'https://api-v2.example.test' },
      }
    );
    assert.equal(editorUpdateNonSecret.status, 200);
    assert.equal(editorUpdateNonSecret.body.data.value, 'https://api-v2.example.test');

    // Editor CANNOT create, reveal, modify, or delete secret variables, nor change classification
    assert.equal(
      (
        await apiRequest(`/api/projects/${ownerProject._id}/envvars`, {
          method: 'POST',
          token: editorToken,
          body: { key: 'ED_SEC', value: 'x', environment: 'Production', isSecret: true },
        })
      ).status,
      403
    );
    assert.equal(
      (
        await apiRequest(`/api/projects/${ownerProject._id}/envvars/${secretId}/reveal`, {
          method: 'POST',
          token: editorToken,
        })
      ).status,
      403
    );
    assert.equal(
      (
        await apiRequest(`/api/projects/${ownerProject._id}/envvars/${secretId}`, {
          method: 'PATCH',
          token: editorToken,
          body: { description: 'tampered' },
        })
      ).status,
      403
    );
    assert.equal(
      (
        await apiRequest(`/api/projects/${ownerProject._id}/envvars/${secretId}`, {
          method: 'PATCH',
          token: editorToken,
          body: { isSecret: false },
        })
      ).status,
      403
    );
    assert.equal(
      (
        await apiRequest(`/api/projects/${ownerProject._id}/envvars/${nonSecretId}`, {
          method: 'PATCH',
          token: editorToken,
          body: { isSecret: true },
        })
      ).status,
      403
    );
    assert.equal(
      (
        await apiRequest(`/api/projects/${ownerProject._id}/envvars/${secretId}`, {
          method: 'DELETE',
          token: editorToken,
        })
      ).status,
      403
    );

    // Viewer can read non-secret values & masked secret metadata, but cannot modify or reveal anything
    const viewerList = await apiRequest(`/api/projects/${ownerProject._id}/envvars`, {
      token: viewerToken,
    });
    assert.equal(viewerList.status, 200);
    assert.equal(viewerList.body.data.find((v) => v._id === secretId).value, null);
    assert.equal(
      viewerList.body.data.find((v) => v._id === nonSecretId).value,
      'https://api-v2.example.test'
    );
    assert.equal(
      (
        await apiRequest(`/api/projects/${ownerProject._id}/envvars/${secretId}/reveal`, {
          method: 'POST',
          token: viewerToken,
        })
      ).status,
      403
    );
    assert.equal(
      (
        await apiRequest(`/api/projects/${ownerProject._id}/envvars`, {
          method: 'POST',
          token: viewerToken,
          body: { key: 'V_KEY', value: 'v', environment: 'Development', isSecret: false },
        })
      ).status,
      403
    );
    assert.equal(
      (
        await apiRequest(`/api/projects/${ownerProject._id}/envvars/${nonSecretId}`, {
          method: 'PATCH',
          token: viewerToken,
          body: { value: 'v2' },
        })
      ).status,
      403
    );
    assert.equal(
      (
        await apiRequest(`/api/projects/${ownerProject._id}/envvars/${nonSecretId}`, {
          method: 'DELETE',
          token: viewerToken,
        })
      ).status,
      403
    );

    // Unrelated non-member and unauthenticated requests are rejected
    assert.equal(
      (await apiRequest(`/api/projects/${ownerProject._id}/envvars`)).status,
      401
    );
    assert.equal(
      (await apiRequest(`/api/projects/${ownerProject._id}/envvars`, { token: outsiderToken })).status,
      403
    );
    assert.equal(
      (
        await apiRequest(`/api/projects/${ownerProject._id}/envvars/${secretId}/reveal`, {
          method: 'POST',
          token: outsiderToken,
        })
      ).status,
      403
    );

    // Owner CAN convert non-secret -> secret (encrypts and removes plaintext `value`) and delete
    const promoteRes = await apiRequest(
      `/api/projects/${ownerProject._id}/envvars/${nonSecretId}`,
      {
        method: 'PATCH',
        token: ownerToken,
        body: { isSecret: true },
      }
    );
    assert.equal(promoteRes.status, 200);
    assert.equal(promoteRes.body.data.isSecret, true);
    assert.equal(promoteRes.body.data.isEncrypted, true);
    assert.equal(promoteRes.body.data.value, null);

    const rawPromoted = await EnvVar.collection.findOne({ _id: new mongoose.Types.ObjectId(nonSecretId) });
    assert.equal(Object.prototype.hasOwnProperty.call(rawPromoted, 'value'), false);

    const revealPromoted = await apiRequest(
      `/api/projects/${ownerProject._id}/envvars/${nonSecretId}/reveal`,
      { method: 'POST', token: ownerToken }
    );
    assert.equal(revealPromoted.status, 200);
    assert.equal(revealPromoted.body.data.value, 'https://api-v2.example.test');
  });

  it('11. Rejects invalid and mismatched project/variable IDs cleanly', async () => {
    const createRes = await apiRequest(`/api/projects/${ownerProject._id}/envvars`, {
      method: 'POST',
      token: ownerToken,
      body: {
        key: 'OWNED_VAR',
        value: 'val',
        environment: 'Development',
        isSecret: false,
      },
    });
    const ownedVarId = createRes.body.data._id;
    const missingId = new mongoose.Types.ObjectId().toString();

    // Malformed IDs -> 400
    assert.equal(
      (await apiRequest('/api/projects/bad-id/envvars', { token: ownerToken })).status,
      400
    );
    assert.equal(
      (
        await apiRequest(`/api/projects/${ownerProject._id}/envvars/bad-var-id`, {
          method: 'PATCH',
          token: ownerToken,
          body: { value: 'x' },
        })
      ).status,
      400
    );
    assert.equal(
      (
        await apiRequest(`/api/projects/${ownerProject._id}/envvars/bad-var-id`, {
          method: 'DELETE',
          token: ownerToken,
        })
      ).status,
      400
    );
    assert.equal(
      (
        await apiRequest(`/api/projects/${ownerProject._id}/envvars/bad-var-id/reveal`, {
          method: 'POST',
          token: ownerToken,
        })
      ).status,
      400
    );

    // Mismatched project/variable ID (outsider tries to access owner's var under outsiderProject URL) -> 404
    assert.equal(
      (
        await apiRequest(`/api/projects/${outsiderProject._id}/envvars/${ownedVarId}`, {
          method: 'PATCH',
          token: outsiderToken,
          body: { value: 'hijack' },
        })
      ).status,
      404
    );
    assert.equal(
      (
        await apiRequest(`/api/projects/${outsiderProject._id}/envvars/${ownedVarId}`, {
          method: 'DELETE',
          token: outsiderToken,
        })
      ).status,
      404
    );
    assert.equal(
      (
        await apiRequest(`/api/projects/${outsiderProject._id}/envvars/${ownedVarId}/reveal`, {
          method: 'POST',
          token: outsiderToken,
        })
      ).status,
      404
    );
    assert.equal(
      (
        await apiRequest(`/api/projects/${ownerProject._id}/envvars/${missingId}/reveal`, {
          method: 'POST',
          token: ownerToken,
        })
      ).status,
      404
    );
  });

  it('12, 13. Masks legacy plaintext secrets before migration and migrates them idempotently', async () => {
    const legacySecretId = new mongoose.Types.ObjectId();
    const legacySecretPlaintext = 'fake_legacy_stripe_key_123';

    await EnvVar.collection.insertOne({
      _id: legacySecretId,
      project: ownerProject._id,
      key: 'LEGACY_STRIPE_KEY',
      value: legacySecretPlaintext,
      description: 'Pre-encryption secret',
      environment: 'Production',
      isSecret: true,
      createdBy: ownerUser._id,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    await EnvVar.collection.insertOne({
      _id: new mongoose.Types.ObjectId(),
      project: ownerProject._id,
      key: 'PLAIN_LOG_LEVEL',
      value: 'info',
      description: 'Non-secret config',
      environment: 'Development',
      isSecret: false,
      createdBy: ownerUser._id,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    // Before migration: list must NOT expose legacy plaintext; reveal must block (409)
    const preList = await apiRequest(`/api/projects/${ownerProject._id}/envvars`, {
      token: ownerToken,
    });
    assert.equal(preList.status, 200);
    const legacyRow = preList.body.data.find((v) => v._id === legacySecretId.toString());
    assert.equal(legacyRow.value, null);
    assert.equal(legacyRow.needsMigration, true);
    assert.equal(legacyRow.isEncrypted, false);

    const preReveal = await apiRequest(
      `/api/projects/${ownerProject._id}/envvars/${legacySecretId}/reveal`,
      { method: 'POST', token: ownerToken }
    );
    assert.equal(preReveal.status, 409);
    assert.equal(preReveal.body.data, undefined);

    // Dry-run mode makes zero writes
    const dryRunStats = await migrateEnvSecrets({ execute: false });
    assert.equal(dryRunStats.mode, 'dry-run');
    assert.equal(dryRunStats.totalScanned, 2);
    assert.equal(dryRunStats.wouldMigrate, 1);
    assert.equal(dryRunStats.migrated, 0);
    assert.equal(dryRunStats.skippedNonSecret, 1);
    assert.equal(dryRunStats.remainingPlaintextSecrets, 1);

    // Execute migration
    const execStats = await migrateEnvSecrets({ execute: true });
    assert.equal(execStats.mode, 'execute');
    assert.equal(execStats.migrated, 1);
    assert.equal(execStats.skippedNonSecret, 1);
    assert.equal(execStats.failed, 0);
    assert.equal(execStats.remainingPlaintextSecrets, 0);

    // Verify plaintext `value` removed from migrated record
    const migratedRaw = await EnvVar.collection.findOne({ _id: legacySecretId });
    assert.equal(Object.prototype.hasOwnProperty.call(migratedRaw, 'value'), false);
    assert.ok(migratedRaw.encryptedValue);
    assert.ok(migratedRaw.iv);
    assert.ok(migratedRaw.authTag);
    assert.equal(migratedRaw.encryptionVersion, 1);

    // Owner can now reveal the migrated secret cleanly
    const postReveal = await apiRequest(
      `/api/projects/${ownerProject._id}/envvars/${legacySecretId}/reveal`,
      { method: 'POST', token: ownerToken }
    );
    assert.equal(postReveal.status, 200);
    assert.equal(postReveal.body.data.value, legacySecretPlaintext);

    // Re-running migration is idempotent and does NOT double-encrypt
    const secondRunStats = await migrateEnvSecrets({ execute: true });
    assert.equal(secondRunStats.migrated, 0);
    assert.equal(secondRunStats.skippedEncrypted, 1);
    assert.equal(secondRunStats.skippedNonSecret, 1);
    assert.equal(secondRunStats.failed, 0);

    const postSecondRunReveal = await apiRequest(
      `/api/projects/${ownerProject._id}/envvars/${legacySecretId}/reveal`,
      { method: 'POST', token: ownerToken }
    );
    assert.equal(postSecondRunReveal.status, 200);
    assert.equal(postSecondRunReveal.body.data.value, legacySecretPlaintext);
  });

  it('enforces reveal rate limiting (429 after 20 requests/min)', async () => {
    const createRes = await apiRequest(`/api/projects/${ownerProject._id}/envvars`, {
      method: 'POST',
      token: ownerToken,
      body: {
        key: 'RATE_LIMIT_SECRET',
        value: 'fake_rate_limit_val',
        environment: 'Testing',
        isSecret: true,
      },
    });
    const secretId = createRes.body.data._id;

    // Earlier tests already called reveal a few times from 127.0.0.1; loop until 429 is observed
    let saw429 = false;
    for (let i = 0; i < 25; i += 1) {
      const res = await apiRequest(`/api/projects/${ownerProject._id}/envvars/${secretId}/reveal`, {
        method: 'POST',
        token: ownerToken,
      });
      if (res.status === 429) {
        saw429 = true;
        break;
      }
      assert.equal(res.status, 200);
    }
    assert.equal(saw429, true, 'Expected reveal rate limiter to return HTTP 429');
  });
});
