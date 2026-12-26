const { describe, it, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');

// Configure isolated test environment BEFORE loading app/models
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = process.env.TEST_JWT_SECRET || 'devnote-isolated-notes-test-secret';
const testMongoUri = process.env.TEST_MONGODB_URI || 'mongodb://127.0.0.1:27018/devnote_notes_test';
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
const Note = require('../models/Note');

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

describe('DevNote Phase 6B Notes Backend Security & API Regression Suite', () => {
  let ownerUser;
  let editorUser;
  let viewerUser;
  let outsiderUser;

  let ownerToken;
  let editorToken;
  let viewerToken;
  let outsiderToken;

  let ownerProject;
  let secondProject;
  let outsiderProject;

  let ownerNote;
  let secondProjectNote;
  let outsiderNote;

  before(async () => {
    await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
      family: 4,
    });

    assert.equal(mongoose.connection.host, '127.0.0.1');
    assert.equal(mongoose.connection.port, 27018);
    assert.equal(mongoose.connection.name, 'devnote_notes_test');

    server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    baseUrl = `http://127.0.0.1:${server.address().port}`;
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
    await Promise.all([
      User.deleteMany({}),
      Project.deleteMany({}),
      TeamMember.deleteMany({}),
      Note.deleteMany({}),
    ]);

    [ownerUser, editorUser, viewerUser, outsiderUser] = await Promise.all([
      User.create({ name: 'Owner', email: 'owner.notes@test.com', password: 'Password123!', provider: 'local' }),
      User.create({ name: 'Editor', email: 'editor.notes@test.com', password: 'Password123!', provider: 'local' }),
      User.create({ name: 'Viewer', email: 'viewer.notes@test.com', password: 'Password123!', provider: 'local' }),
      User.create({ name: 'Outsider', email: 'outsider.notes@test.com', password: 'Password123!', provider: 'local' }),
    ]);

    ownerToken = signToken(ownerUser._id);
    editorToken = signToken(editorUser._id);
    viewerToken = signToken(viewerUser._id);
    outsiderToken = signToken(outsiderUser._id);

    const futureDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    ownerProject = await Project.create({
      name: 'Alpha Notes Workspace',
      description: 'Primary project',
      category: 'Backend',
      visibility: 'private',
      techStack: ['Node.js', 'MongoDB'],
      deadline: futureDate,
      owner: ownerUser._id,
    });

    secondProject = await Project.create({
      name: 'Beta Shared Project',
      description: 'Second project shared with owner as Viewer',
      category: 'Frontend',
      visibility: 'private',
      techStack: ['React'],
      deadline: futureDate,
      owner: editorUser._id,
    });

    outsiderProject = await Project.create({
      name: 'Secret Outsider Vault',
      description: 'Private outsider project',
      category: 'Backend',
      visibility: 'private',
      techStack: ['Python'],
      deadline: futureDate,
      owner: outsiderUser._id,
    });

    await TeamMember.create([
      { project: ownerProject._id, user: ownerUser._id, githubUsername: 'owner-gh', role: 'Owner' },
      { project: ownerProject._id, user: editorUser._id, githubUsername: 'editor-gh', role: 'Editor' },
      { project: ownerProject._id, user: viewerUser._id, githubUsername: 'viewer-gh', role: 'Viewer' },
      { project: secondProject._id, user: editorUser._id, githubUsername: 'editor-gh', role: 'Owner' },
      { project: secondProject._id, user: ownerUser._id, githubUsername: 'owner-gh', role: 'Viewer' },
      { project: outsiderProject._id, user: outsiderUser._id, githubUsername: 'outsider-gh', role: 'Owner' },
    ]);

    ownerNote = await Note.create({
      project: ownerProject._id,
      title: 'Auth Design Doc',
      content: '# Architecture\nInitial draft',
      tags: ['auth', 'architecture'],
      isPinned: true,
      owner: ownerUser._id,
      createdBy: ownerUser._id,
      updatedBy: ownerUser._id,
    });

    secondProjectNote = await Note.create({
      project: secondProject._id,
      title: 'Beta Release Checklist',
      content: '- [x] Build',
      tags: ['release'],
      isPinned: false,
      owner: editorUser._id,
      createdBy: editorUser._id,
      updatedBy: editorUser._id,
    });

    outsiderNote = await Note.create({
      project: outsiderProject._id,
      title: 'Outsider Secret Note',
      content: 'Private secret body',
      tags: ['private'],
      isPinned: false,
      owner: outsiderUser._id,
      createdBy: outsiderUser._id,
      updatedBy: outsiderUser._id,
    });
  });

  it('rejects unauthenticated requests across global and project-scoped endpoints with 401', async () => {
    const r1 = await apiRequest('/api/notes');
    const r2 = await apiRequest(`/api/projects/${ownerProject._id}/notes`);
    const r3 = await apiRequest('/api/notes', { method: 'POST', body: { project: ownerProject._id, title: 'x' } });
    assert.equal(r1.status, 401);
    assert.equal(r2.status, 401);
    assert.equal(r3.status, 401);
  });

  it('allows Owner and Editor full CRUD and pin lifecycle across project-scoped and global routes', async () => {
    // Editor creates note via project-scoped endpoint
    const createdProj = await apiRequest(`/api/projects/${ownerProject._id}/notes`, {
      method: 'POST',
      token: editorToken,
      body: {
        title: '  Deploy Guide  ',
        content: '## Steps\n1. Run tests',
        tags: [' ops ', 'Ops', 'ci'],
      },
    });
    assert.equal(createdProj.status, 201);
    assert.equal(createdProj.body.data.title, 'Deploy Guide');
    assert.deepEqual(createdProj.body.data.tags, ['ops', 'ci']);
    assert.equal(String(createdProj.body.data.createdBy._id), String(editorUser._id));

    const newNoteId = createdProj.body.data._id;

    // Owner updates via global PATCH /api/notes/:noteId
    const patched = await apiRequest(`/api/notes/${newNoteId}`, {
      method: 'PATCH',
      token: ownerToken,
      body: { content: '## Steps\n1. Updated by owner', isArchived: true },
    });
    assert.equal(patched.status, 200);
    assert.equal(patched.body.data.isArchived, true);
    assert.equal(String(patched.body.data.updatedBy._id), String(ownerUser._id));

    // Editor pins via dedicated global /pin endpoint
    const pinned = await apiRequest(`/api/notes/${newNoteId}/pin`, {
      method: 'PATCH',
      token: editorToken,
      body: { isPinned: true },
    });
    assert.equal(pinned.status, 200);
    assert.equal(pinned.body.data.isPinned, true);

    // Owner unpins via project-scoped toggle without explicit body
    const toggled = await apiRequest(`/api/projects/${ownerProject._id}/notes/${newNoteId}/pin`, {
      method: 'PATCH',
      token: ownerToken,
    });
    assert.equal(toggled.status, 200);
    assert.equal(toggled.body.data.isPinned, false);

    // Editor creates via global POST /api/notes and Owner deletes it
    const globalCreated = await apiRequest('/api/notes', {
      method: 'POST',
      token: editorToken,
      body: { project: ownerProject._id.toString(), title: 'Global Note', content: 'Markdown' },
    });
    assert.equal(globalCreated.status, 201);
    assert.equal(globalCreated.body.data.project.name, 'Alpha Notes Workspace');

    const delRes = await apiRequest(`/api/notes/${globalCreated.body.data._id}`, {
      method: 'DELETE',
      token: ownerToken,
    });
    assert.equal(delRes.status, 200);

    const verifyMissing = await apiRequest(`/api/notes/${globalCreated.body.data._id}`, {
      token: ownerToken,
    });
    assert.equal(verifyMissing.status, 404);
  });

  it('enforces Viewer read-only access (200 on GET, 403 on write/pin/delete)', async () => {
    const listGlobal = await apiRequest('/api/notes', { token: viewerToken });
    assert.equal(listGlobal.status, 200);
    assert.equal(listGlobal.body.data.length, 1);
    assert.equal(listGlobal.body.data[0].canEdit, false);

    const listProj = await apiRequest(`/api/projects/${ownerProject._id}/notes`, { token: viewerToken });
    assert.equal(listProj.status, 200);
    assert.equal(listProj.body.data[0].canEdit, false);

    const single = await apiRequest(`/api/notes/${ownerNote._id}`, { token: viewerToken });
    assert.equal(single.status, 200);
    assert.equal(single.body.data.canEdit, false);

    const singleScoped = await apiRequest(`/api/projects/${ownerProject._id}/notes/${ownerNote._id}`, {
      token: viewerToken,
    });
    assert.equal(singleScoped.status, 200);

    const createProj = await apiRequest(`/api/projects/${ownerProject._id}/notes`, {
      method: 'POST',
      token: viewerToken,
      body: { title: 'Blocked' },
    });
    const createGlobal = await apiRequest('/api/notes', {
      method: 'POST',
      token: viewerToken,
      body: { project: ownerProject._id.toString(), title: 'Blocked' },
    });
    const patchProj = await apiRequest(`/api/projects/${ownerProject._id}/notes/${ownerNote._id}`, {
      method: 'PATCH',
      token: viewerToken,
      body: { title: 'Tampered' },
    });
    const patchGlobal = await apiRequest(`/api/notes/${ownerNote._id}`, {
      method: 'PATCH',
      token: viewerToken,
      body: { title: 'Tampered' },
    });
    const pinGlobal = await apiRequest(`/api/notes/${ownerNote._id}/pin`, {
      method: 'PATCH',
      token: viewerToken,
      body: { isPinned: false },
    });
    const delProj = await apiRequest(`/api/projects/${ownerProject._id}/notes/${ownerNote._id}`, {
      method: 'DELETE',
      token: viewerToken,
    });
    const delGlobal = await apiRequest(`/api/notes/${ownerNote._id}`, {
      method: 'DELETE',
      token: viewerToken,
    });

    for (const res of [createProj, createGlobal, patchProj, patchGlobal, pinGlobal, delProj, delGlobal]) {
      assert.equal(res.status, 403);
    }
  });

  it('rejects non-members from all project-scoped and global note operations', async () => {
    const endpoints = [
      { path: `/api/projects/${ownerProject._id}/notes`, method: 'GET' },
      { path: `/api/projects/${ownerProject._id}/notes`, method: 'POST', body: { title: 'No' } },
      { path: `/api/projects/${ownerProject._id}/notes/${ownerNote._id}`, method: 'GET' },
      { path: `/api/projects/${ownerProject._id}/notes/${ownerNote._id}`, method: 'PATCH', body: { title: 'No' } },
      { path: `/api/projects/${ownerProject._id}/notes/${ownerNote._id}/pin`, method: 'PATCH', body: { isPinned: false } },
      { path: `/api/projects/${ownerProject._id}/notes/${ownerNote._id}`, method: 'DELETE' },
      { path: `/api/notes?projectId=${ownerProject._id}`, method: 'GET' },
      { path: '/api/notes', method: 'POST', body: { project: ownerProject._id.toString(), title: 'No' } },
      { path: `/api/notes/${ownerNote._id}`, method: 'GET' },
      { path: `/api/notes/${ownerNote._id}`, method: 'PATCH', body: { title: 'No' } },
      { path: `/api/notes/${ownerNote._id}/pin`, method: 'PATCH', body: { isPinned: false } },
      { path: `/api/notes/${ownerNote._id}`, method: 'DELETE' },
    ];

    for (const ep of endpoints) {
      const res = await apiRequest(ep.path, { method: ep.method, token: outsiderToken, body: ep.body });
      assert.equal(res.status, 403, `Expected 403 for outsider on ${ep.method} ${ep.path}, got ${res.status}`);
    }
  });

  it('returns 400 for invalid MongoDB ObjectIds', async () => {
    const badIds = [
      await apiRequest('/api/notes/not-an-id', { token: ownerToken }),
      await apiRequest('/api/notes/not-an-id', { method: 'PATCH', token: ownerToken, body: { title: 'x' } }),
      await apiRequest('/api/notes/not-an-id/pin', { method: 'PATCH', token: ownerToken }),
      await apiRequest('/api/notes/not-an-id', { method: 'DELETE', token: ownerToken }),
      await apiRequest('/api/notes?projectId=invalid-id', { token: ownerToken }),
      await apiRequest('/api/projects/bad-proj-id/notes', { token: ownerToken }),
      await apiRequest(`/api/projects/${ownerProject._id}/notes/bad-note-id`, { token: ownerToken }),
      await apiRequest(`/api/projects/${ownerProject._id}/notes/bad-note-id`, {
        method: 'PATCH',
        token: ownerToken,
        body: { title: 'x' },
      }),
    ];
    for (const res of badIds) {
      assert.equal(res.status, 400);
    }
  });

  it('blocks cross-project note ID manipulation under an unrelated authorized project URL', async () => {
    // editorUser is Editor on ownerProject AND Owner on secondProject.
    // Trying to access/modify secondProjectNote through ownerProject's URL must fail with 404.
    const rGet = await apiRequest(`/api/projects/${ownerProject._id}/notes/${secondProjectNote._id}`, {
      token: editorToken,
    });
    const rPatch = await apiRequest(`/api/projects/${ownerProject._id}/notes/${secondProjectNote._id}`, {
      method: 'PATCH',
      token: editorToken,
      body: { title: 'Cross-project overwrite' },
    });
    const rPin = await apiRequest(`/api/projects/${ownerProject._id}/notes/${secondProjectNote._id}/pin`, {
      method: 'PATCH',
      token: editorToken,
      body: { isPinned: true },
    });
    const rDel = await apiRequest(`/api/projects/${ownerProject._id}/notes/${secondProjectNote._id}`, {
      method: 'DELETE',
      token: editorToken,
    });

    assert.equal(rGet.status, 404);
    assert.equal(rPatch.status, 404);
    assert.equal(rPin.status, 404);
    assert.equal(rDel.status, 404);

    const untouched = await Note.findById(secondProjectNote._id);
    assert.equal(untouched.title, 'Beta Release Checklist');
  });

  it('supports legacy Note documents without createdBy and preserves owner during updates', async () => {
    const inserted = await Note.collection.insertOne({
      project: ownerProject._id,
      title: 'Legacy Pre-6B Note',
      content: 'Old markdown',
      isPinned: false,
      isArchived: false,
      tags: ['legacy'],
      owner: ownerUser._id,
      createdAt: new Date('2025-01-01T00:00:00Z'),
      updatedAt: new Date('2025-01-01T00:00:00Z'),
    });

    const readRes = await apiRequest(`/api/notes/${inserted.insertedId}`, { token: ownerToken });
    assert.equal(readRes.status, 200);
    assert.equal(String(readRes.body.data.createdBy), String(ownerUser._id));

    const updateRes = await apiRequest(`/api/projects/${ownerProject._id}/notes/${inserted.insertedId}`, {
      method: 'PATCH',
      token: editorToken,
      body: { title: 'Legacy Note Updated' },
    });
    assert.equal(updateRes.status, 200);
    assert.equal(String(updateRes.body.data.owner), String(ownerUser._id));
    assert.equal(String(updateRes.body.data.updatedBy._id), String(editorUser._id));
  });

  it('prevents mass assignment of protected fields and rejects malformed tags or field types', async () => {
    const spoofRes = await apiRequest(`/api/notes/${ownerNote._id}`, {
      method: 'PATCH',
      token: ownerToken,
      body: {
        title: 'Safe Title',
        owner: outsiderUser._id.toString(),
        project: outsiderProject._id.toString(),
        createdBy: outsiderUser._id.toString(),
        unknownProperty: 'ignored',
      },
    });
    assert.equal(spoofRes.status, 200);
    assert.equal(spoofRes.body.data.title, 'Safe Title');
    assert.equal(String(spoofRes.body.data.owner), String(ownerUser._id));
    assert.equal(String(spoofRes.body.data.project._id), String(ownerProject._id));
    assert.equal(String(spoofRes.body.data.createdBy._id), String(ownerUser._id));

    const malformedPayloads = [
      { tags: 'not-an-array' },
      { tags: [123, 'ok'] },
      { tags: ['x'.repeat(33)] },
      { tags: Array.from({ length: 16 }, (_, i) => `t${i}`) },
      { isPinned: 'yes' },
      { isArchived: 'no' },
      { title: { nested: true } },
      { content: ['invalid'] },
      { title: 'a'.repeat(201) },
    ];

    for (const payload of malformedPayloads) {
      const res = await apiRequest(`/api/notes/${ownerNote._id}`, {
        method: 'PATCH',
        token: ownerToken,
        body: payload,
      });
      assert.equal(res.status, 400, `Expected 400 for payload ${JSON.stringify(payload)}, got ${res.status}`);
    }
  });

  it('scopes global GET /api/notes listing strictly to authorized projects and filters accurately', async () => {
    // ownerUser has Owner access on ownerProject & Viewer access on secondProject, zero access on outsiderProject
    const allForOwner = await apiRequest('/api/notes', { token: ownerToken });
    assert.equal(allForOwner.status, 200);
    const ids = allForOwner.body.data.map((n) => n._id);
    assert.ok(ids.includes(ownerNote._id.toString()));
    assert.ok(ids.includes(secondProjectNote._id.toString()));
    assert.ok(!ids.includes(outsiderNote._id.toString()));

    const noteA = allForOwner.body.data.find((n) => n._id === ownerNote._id.toString());
    const noteB = allForOwner.body.data.find((n) => n._id === secondProjectNote._id.toString());
    assert.equal(noteA.canEdit, true);
    assert.equal(noteB.canEdit, false);

    // Search + tag + pinned filters
    const pinnedOnly = await apiRequest('/api/notes?pinned=true&tag=AUTH&search=Architecture', {
      token: ownerToken,
    });
    assert.equal(pinnedOnly.status, 200);
    assert.equal(pinnedOnly.body.data.length, 1);
    assert.equal(pinnedOnly.body.data[0]._id, ownerNote._id.toString());

    // Filtering by an unauthorized projectId must return 403
    const unauthProjFilter = await apiRequest(`/api/notes?projectId=${outsiderProject._id}`, {
      token: ownerToken,
    });
    assert.equal(unauthProjFilter.status, 403);
  });
});
