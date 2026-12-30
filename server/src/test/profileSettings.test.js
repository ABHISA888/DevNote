const { describe, it, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');

// Configure isolated test environment BEFORE loading app/models
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = process.env.TEST_JWT_SECRET || 'devnote-isolated-profile-test-secret';
const testMongoUri = process.env.TEST_MONGODB_URI || 'mongodb://127.0.0.1:27018/devnote_profile_settings_test';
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
  return { status: res.status, body: json };
};

describe('DevNote Profile Settings API Regression Suite', () => {
  let primaryUser;
  let secondaryUser;
  let primaryToken;
  let secondaryToken;

  before(async () => {
    await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
      family: 4,
    });

    assert.equal(mongoose.connection.host, '127.0.0.1');
    assert.equal(mongoose.connection.port, 27018);
    assert.equal(mongoose.connection.name, 'devnote_profile_settings_test');

    await User.syncIndexes();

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
    await User.deleteMany({});

    primaryUser = await User.create({
      name: 'Primary Developer',
      email: 'primary@devnote.com',
      password: 'Password123!',
      avatar: 'https://example.com/primary-avatar.png',
      provider: 'local',
      role: 'user',
    });

    secondaryUser = await User.create({
      name: 'Secondary Developer',
      email: 'secondary@devnote.com',
      password: 'Password123!',
      username: 'second_dev',
      provider: 'local',
      role: 'user',
    });

    primaryToken = signToken(primaryUser._id);
    secondaryToken = signToken(secondaryUser._id);
  });

  it('1. Unauthenticated PATCH /api/auth/me returns 401', async () => {
    const res = await apiRequest('/api/auth/me', {
      method: 'PATCH',
      body: { name: 'Hacker' },
    });
    assert.equal(res.status, 401);
    assert.equal(res.body.success, false);
  });

  it('2. Authenticated user can update their own name', async () => {
    const res = await apiRequest('/api/auth/me', {
      method: 'PATCH',
      token: primaryToken,
      body: { name: '  Abhinivesh Lead  ' },
    });

    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.user.name, 'Abhinivesh Lead');
    assert.equal(res.body.user.password, undefined);
  });

  it('3. Username is trimmed and lowercased cleanly', async () => {
    const res = await apiRequest('/api/auth/me', {
      method: 'PATCH',
      token: primaryToken,
      body: { username: '  Abhi_Dev-99  ' },
    });

    assert.equal(res.status, 200);
    assert.equal(res.body.user.username, 'abhi_dev-99');
  });

  it('4. Bio and GitHub profile URL / username are validated, normalized, and saved', async () => {
    const resUrl = await apiRequest('/api/auth/me', {
      method: 'PATCH',
      token: primaryToken,
      body: {
        bio: '  Building backend and UI tools.  ',
        github: '  github.com/octocat/  ',
      },
    });

    assert.equal(resUrl.status, 200);
    assert.equal(resUrl.body.user.bio, 'Building backend and UI tools.');
    assert.equal(resUrl.body.user.github, 'https://github.com/octocat');

    const resHandle = await apiRequest('/api/auth/me', {
      method: 'PATCH',
      token: primaryToken,
      body: {
        github: 'torvalds',
      },
    });
    assert.equal(resHandle.status, 200);
    assert.equal(resHandle.body.user.github, 'torvalds');
  });

  it('5. Updated profile persists when fetched again via GET /api/auth/me', async () => {
    await apiRequest('/api/auth/me', {
      method: 'PATCH',
      token: primaryToken,
      body: {
        name: 'Persisted Name',
        username: 'persisted_user',
        bio: 'Persisted bio text',
        github: 'https://github.com/persisted-user',
      },
    });

    const getRes = await apiRequest('/api/auth/me', {
      method: 'GET',
      token: primaryToken,
    });

    assert.equal(getRes.status, 200);
    assert.equal(getRes.body.success, true);
    assert.equal(getRes.body.user.name, 'Persisted Name');
    assert.equal(getRes.body.user.username, 'persisted_user');
    assert.equal(getRes.body.user.bio, 'Persisted bio text');
    assert.equal(getRes.body.user.github, 'https://github.com/persisted-user');
    assert.equal(getRes.body.user.password, undefined);
  });

  it('6. Duplicate usernames return 409 Conflict (case-insensitive)', async () => {
    const res = await apiRequest('/api/auth/me', {
      method: 'PATCH',
      token: primaryToken,
      body: { username: 'SECOND_DEV' },
    });

    assert.equal(res.status, 409);
    assert.equal(res.body.success, false);
    assert.match(res.body.message, /taken/i);
  });

  it('7. Empty usernames across multiple users do not conflict on sparse unique index', async () => {
    // Give both users empty/cleared usernames cleanly
    const res1 = await apiRequest('/api/auth/me', {
      method: 'PATCH',
      token: primaryToken,
      body: { username: '   ' },
    });
    assert.equal(res1.status, 200);
    assert.equal(res1.body.user.username, undefined);

    const res2 = await apiRequest('/api/auth/me', {
      method: 'PATCH',
      token: secondaryToken,
      body: { username: '' },
    });
    assert.equal(res2.status, 200);
    assert.equal(res2.body.user.username, undefined);

    const thirdUser = await User.create({
      name: 'Third User',
      email: 'third@devnote.com',
      password: 'Password123!',
      username: '',
    });
    assert.equal(thirdUser.username, undefined);
  });

  it('8. Invalid username is rejected with 400', async () => {
    const invalidUsernames = ['ab', 'a'.repeat(31), 'has space', 'bad@handle!', 12345];
    for (const bad of invalidUsernames) {
      const res = await apiRequest('/api/auth/me', {
        method: 'PATCH',
        token: primaryToken,
        body: { username: bad },
      });
      assert.equal(res.status, 400, `Expected 400 for username: ${String(bad)}`);
    }
  });

  it('9. Invalid GitHub profile or over-limit bio is rejected with 400', async () => {
    const badGithubs = [
      'https://gitlab.com/octocat',
      'https://evilgithub.com/octocat',
      'javascript:alert(1)',
      'https://github.com/org/repo',
      'https://github.com/octocat?tab=repositories',
      '-invalid-start',
      'bad space handle',
      123,
    ];
    for (const bad of badGithubs) {
      const res = await apiRequest('/api/auth/me', {
        method: 'PATCH',
        token: primaryToken,
        body: { github: bad },
      });
      assert.equal(res.status, 400, `Expected 400 for github: ${String(bad)}`);
    }

    const longBioRes = await apiRequest('/api/auth/me', {
      method: 'PATCH',
      token: primaryToken,
      body: { bio: 'x'.repeat(501) },
    });
    assert.equal(longBioRes.status, 400);
  });

  it('10. Empty or non-string name is rejected with 400', async () => {
    for (const badName of ['', '   ', null, 42, { $ne: '' }]) {
      const res = await apiRequest('/api/auth/me', {
        method: 'PATCH',
        token: primaryToken,
        body: { name: badName },
      });
      assert.equal(res.status, 400);
    }
  });

  it('11. Protected and unknown fields (email, password, role, provider, googleId, avatar) are rejected cleanly', async () => {
    const protectedPayloads = [
      { email: 'hijack@devnote.com' },
      { password: 'NewPassword123!' },
      { role: 'admin' },
      { provider: 'google' },
      { googleId: 'google-12345' },
      { avatar: 'https://evil.com/avatar.png' },
      { unknownField: 'surprise' },
    ];

    for (const payload of protectedPayloads) {
      const res = await apiRequest('/api/auth/me', {
        method: 'PATCH',
        token: primaryToken,
        body: { name: 'Attempt', ...payload },
      });
      assert.equal(res.status, 400, `Expected 400 when payload includes ${Object.keys(payload).join(',')}`);
    }

    const untouched = await User.findById(primaryUser._id).select('+password');
    assert.equal(untouched.email, 'primary@devnote.com');
    assert.equal(untouched.role, 'user');
    assert.equal(untouched.provider, 'local');
    assert.equal(untouched.googleId, undefined);
    assert.equal(untouched.avatar, 'https://example.com/primary-avatar.png');
    assert.equal(untouched.name, 'Primary Developer');
  });

  it('12. Another user cannot be modified by supplying _id, id, or userId in the body', async () => {
    for (const idField of ['_id', 'id', 'userId']) {
      const res = await apiRequest('/api/auth/me', {
        method: 'PATCH',
        token: primaryToken,
        body: {
          name: 'Attempt Overwrite',
          [idField]: secondaryUser._id.toString(),
        },
      });
      assert.equal(res.status, 400);
    }

    const freshSecondary = await User.findById(secondaryUser._id);
    assert.equal(freshSecondary.name, 'Secondary Developer');
    assert.equal(freshSecondary.username, 'second_dev');
  });

  it('13. Existing GET /api/auth/me compatibility and empty body rejection', async () => {
    const emptyRes = await apiRequest('/api/auth/me', {
      method: 'PATCH',
      token: primaryToken,
      body: {},
    });
    assert.equal(emptyRes.status, 400);

    const getRes = await apiRequest('/api/auth/me', {
      method: 'GET',
      token: primaryToken,
    });
    assert.equal(getRes.status, 200);
    assert.equal(getRes.body.success, true);
    assert.equal(getRes.body.user.email, 'primary@devnote.com');
    assert.equal(getRes.body.user.name, 'Primary Developer');
    assert.equal(getRes.body.user.password, undefined);
  });
});
