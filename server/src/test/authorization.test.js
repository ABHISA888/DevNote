const { describe, it, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');

// Configure isolated test environment BEFORE loading app/models
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = process.env.TEST_JWT_SECRET || 'devnote-isolated-test-secret';
const testMongoUri = process.env.TEST_MONGODB_URI || 'mongodb://127.0.0.1:27018/devnote_auth_test';
const parsedMongoUrl = new URL(testMongoUri);
assert.equal(parsedMongoUrl.protocol, 'mongodb:', 'Test DB must use local mongodb:// protocol, never Atlas SRV');
assert.ok(
  parsedMongoUrl.hostname === '127.0.0.1' || parsedMongoUrl.hostname === 'localhost',
  `Refusing to run tests against non-local host: ${parsedMongoUrl.hostname}`
);
assert.ok(
  !testMongoUri.includes('mongodb.net'),
  'Refusing to run tests against MongoDB Atlas'
);
process.env.MONGODB_URI = testMongoUri;

const app = require('../app');
const User = require('../models/User');
const Project = require('../models/Project');
const Task = require('../models/Task');
const TeamMember = require('../models/TeamMember');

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

describe('DevNote Project & Task Authorization Regression Suite', () => {
  let ownerUser;
  let editorUser;
  let viewerUser;
  let outsiderUser;
  let githubNamedOutsider;

  let ownerToken;
  let editorToken;
  let viewerToken;
  let outsiderToken;
  let githubNamedOutsiderToken;

  let ownerProject;
  let outsiderProject;
  let ownerTask;
  let outsiderTask;

  before(async () => {
    await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
      family: 4,
    });

    assert.equal(mongoose.connection.host, '127.0.0.1');
    assert.equal(mongoose.connection.port, 27018);
    assert.equal(mongoose.connection.name, 'devnote_auth_test');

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
    await Promise.all([
      User.deleteMany({}),
      Project.deleteMany({}),
      Task.deleteMany({}),
      TeamMember.deleteMany({}),
    ]);

    ownerUser = await User.create({
      name: 'Owner User',
      email: 'owner@test.com',
      password: 'Password123!',
      provider: 'local',
    });
    editorUser = await User.create({
      name: 'Editor User',
      email: 'editor@test.com',
      password: 'Password123!',
      provider: 'local',
    });
    viewerUser = await User.create({
      name: 'Viewer User',
      email: 'viewer@test.com',
      password: 'Password123!',
      provider: 'local',
    });
    outsiderUser = await User.create({
      name: 'Outsider User',
      email: 'outsider@test.com',
      password: 'Password123!',
      provider: 'local',
    });
    githubNamedOutsider = await User.create({
      name: 'octocat',
      email: 'octocat@test.com',
      password: 'Password123!',
      provider: 'local',
    });

    ownerToken = signToken(ownerUser._id);
    editorToken = signToken(editorUser._id);
    viewerToken = signToken(viewerUser._id);
    outsiderToken = signToken(outsiderUser._id);
    githubNamedOutsiderToken = signToken(githubNamedOutsider._id);

    const futureDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    ownerProject = await Project.create({
      name: 'Owner Private Workspace',
      description: 'A private project owned by Owner User for testing.',
      category: 'Backend',
      visibility: 'private',
      techStack: ['Node.js', 'MongoDB'],
      deadline: futureDate,
      owner: ownerUser._id,
      inviteToken: 'owner-secret-invite-token-123',
    });

    outsiderProject = await Project.create({
      name: 'Outsider Private Workspace',
      description: 'A separate private project owned by Outsider User.',
      category: 'Frontend',
      visibility: 'private',
      techStack: ['React'],
      deadline: futureDate,
      owner: outsiderUser._id,
      inviteToken: 'outsider-secret-invite-token-456',
    });

    await TeamMember.create([
      {
        project: ownerProject._id,
        user: ownerUser._id,
        githubUsername: 'owner-gh',
        role: 'Owner',
      },
      {
        project: ownerProject._id,
        user: editorUser._id,
        githubUsername: 'editor-gh',
        role: 'Editor',
      },
      {
        project: ownerProject._id,
        user: viewerUser._id,
        githubUsername: 'viewer-gh',
        role: 'Viewer',
      },
    ]);

    ownerTask = await Task.create({
      title: 'Existing Multi-Assignee Task',
      description: 'Task with multiple GitHub assignees',
      status: 'Todo',
      priority: 'High',
      project: ownerProject._id,
      user: ownerUser._id,
      createdBy: ownerUser._id,
      assignees: [
        {
          githubUsername: 'octocat',
          githubAvatar: 'https://avatars.githubusercontent.com/u/583231',
          githubProfile: 'https://github.com/octocat',
        },
        {
          githubUsername: 'hubot',
          githubAvatar: 'https://avatars.githubusercontent.com/u/480938',
          githubProfile: 'https://github.com/hubot',
        },
      ],
    });

    outsiderTask = await Task.create({
      title: 'Outsider Secret Task',
      description: 'Must never be visible to Owner/Editor/Viewer',
      status: 'In Progress',
      priority: 'Critical',
      project: outsiderProject._id,
      user: outsiderUser._id,
      createdBy: outsiderUser._id,
    });
  });

  it('rejects unauthenticated requests and invalid JWT tokens with 401', async () => {
    const endpoints = [
      { method: 'GET', path: '/api/projects' },
      { method: 'POST', path: '/api/projects' },
      { method: 'GET', path: `/api/projects/${ownerProject._id}` },
      { method: 'PUT', path: `/api/projects/${ownerProject._id}` },
      { method: 'DELETE', path: `/api/projects/${ownerProject._id}` },
      { method: 'GET', path: '/api/tasks' },
      { method: 'GET', path: `/api/tasks?projectId=${ownerProject._id}` },
      { method: 'GET', path: `/api/tasks/project/${ownerProject._id}` },
      { method: 'POST', path: '/api/tasks' },
      { method: 'GET', path: `/api/tasks/${ownerTask._id}` },
      { method: 'PUT', path: `/api/tasks/${ownerTask._id}` },
      { method: 'DELETE', path: `/api/tasks/${ownerTask._id}` },
    ];

    for (const ep of endpoints) {
      const noAuth = await apiRequest(ep.path, { method: ep.method });
      assert.equal(noAuth.status, 401, `${ep.method} ${ep.path} should return 401 without token`);

      const badAuth = await apiRequest(ep.path, {
        method: ep.method,
        token: 'invalid.jwt.token',
      });
      assert.equal(badAuth.status, 401, `${ep.method} ${ep.path} should return 401 with bad token`);
    }
  });

  it('allows Owner to manage projects and their tasks, preserving multiple assignees', async () => {
    const createProjRes = await apiRequest('/api/projects', {
      method: 'POST',
      token: ownerToken,
      body: {
        name: 'New Owner Project',
        description: 'Created via authenticated POST /api/projects',
        category: 'Fullstack',
        techStack: ['Express', 'React'],
        deadline: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
        owner: outsiderUser._id, // must be ignored
      },
    });
    assert.equal(createProjRes.status, 201);
    assert.equal(createProjRes.body.data.owner.toString(), ownerUser._id.toString());

    const newProjId = createProjRes.body.data._id;

    const listProjRes = await apiRequest('/api/projects', { token: ownerToken });
    assert.equal(listProjRes.status, 200);
    const listedIds = listProjRes.body.data.map((p) => p._id);
    assert.ok(listedIds.includes(ownerProject._id.toString()));
    assert.ok(listedIds.includes(newProjId));
    assert.ok(!listedIds.includes(outsiderProject._id.toString()));

    const createTaskRes = await apiRequest('/api/tasks', {
      method: 'POST',
      token: ownerToken,
      body: {
        title: 'Owner Multi-Assignee Task',
        project: ownerProject._id.toString(),
        priority: 'High',
        status: 'Todo',
        assignees: [
          { githubUsername: 'alice', githubAvatar: 'https://a/1', githubProfile: 'https://gh/alice' },
          { githubUsername: 'bob', githubAvatar: 'https://a/2', githubProfile: 'https://gh/bob' },
          { githubUsername: 'Alice', githubAvatar: 'https://a/1', githubProfile: 'https://gh/alice' },
        ],
      },
    });
    assert.equal(createTaskRes.status, 201);
    assert.equal(createTaskRes.body.data.assignees.length, 2);
    assert.deepEqual(
      createTaskRes.body.data.assignees.map((a) => a.githubUsername),
      ['alice', 'bob']
    );

    const createdTaskId = createTaskRes.body.data._id;

    // Partial update without assignees preserves previously saved multiple assignees
    const partialUpdateRes = await apiRequest(`/api/tasks/${createdTaskId}`, {
      method: 'PUT',
      token: ownerToken,
      body: { status: 'In Progress', progress: 50 },
    });
    assert.equal(partialUpdateRes.status, 200);
    assert.equal(partialUpdateRes.body.data.status, 'In Progress');
    assert.equal(partialUpdateRes.body.data.progress, 50);
    assert.deepEqual(
      partialUpdateRes.body.data.assignees.map((a) => a.githubUsername),
      ['alice', 'bob']
    );

    const getTaskRes = await apiRequest(`/api/tasks/${createdTaskId}`, { token: ownerToken });
    assert.equal(getTaskRes.status, 200);
    assert.equal(getTaskRes.body.data.assignees.length, 2);

    const deleteTaskRes = await apiRequest(`/api/tasks/${createdTaskId}`, {
      method: 'DELETE',
      token: ownerToken,
    });
    assert.equal(deleteTaskRes.status, 200);

    const inviteRes = await apiRequest(`/api/workspace/project/${ownerProject._id}/invite-link`, {
      token: ownerToken,
    });
    assert.equal(inviteRes.status, 200);
    assert.ok(inviteRes.body.inviteLink.includes('owner-secret-invite-token-123'));

    const deleteProjRes = await apiRequest(`/api/projects/${newProjId}`, {
      method: 'DELETE',
      token: ownerToken,
    });
    assert.equal(deleteProjRes.status, 200);
  });

  it('allows Editor to perform permitted task and project edits, but blocks Owner-only actions and protected field tampering', async () => {
    // Editor can read and update project (but cannot change owner/inviteToken)
    const listProjEditorRes = await apiRequest('/api/projects', { token: editorToken });
    assert.equal(listProjEditorRes.status, 200);
    assert.equal(listProjEditorRes.body.data.length, 1);
    assert.equal(listProjEditorRes.body.data[0].inviteToken, undefined);

    const getProjRes = await apiRequest(`/api/projects/${ownerProject._id}`, { token: editorToken });
    assert.equal(getProjRes.status, 200);
    assert.equal(getProjRes.body.data.inviteToken, undefined);

    const updateProjRes = await apiRequest(`/api/projects/${ownerProject._id}`, {
      method: 'PUT',
      token: editorToken,
      body: {
        name: 'Editor Updated Name',
        owner: editorUser._id.toString(),
        inviteToken: 'tampered-token',
        $set: { owner: editorUser._id.toString() },
      },
    });
    assert.equal(updateProjRes.status, 200);
    assert.equal(updateProjRes.body.data.name, 'Editor Updated Name');

    const dbProject = await Project.findById(ownerProject._id);
    assert.equal(dbProject.owner.toString(), ownerUser._id.toString());
    assert.equal(dbProject.inviteToken, 'owner-secret-invite-token-123');

    // Editor cannot delete project or access invite link
    const delProjRes = await apiRequest(`/api/projects/${ownerProject._id}`, {
      method: 'DELETE',
      token: editorToken,
    });
    assert.equal(delProjRes.status, 403);

    const inviteRes = await apiRequest(`/api/workspace/project/${ownerProject._id}/invite-link`, {
      token: editorToken,
    });
    assert.equal(inviteRes.status, 403);

    // Editor can create, read, update, and delete tasks
    const createRes = await apiRequest('/api/tasks', {
      method: 'POST',
      token: editorToken,
      body: {
        title: 'Editor Created Task',
        project: ownerProject._id.toString(),
        user: outsiderUser._id.toString(), // must be ignored
        createdBy: outsiderUser._id.toString(), // must be ignored
      },
    });
    assert.equal(createRes.status, 201);
    assert.equal(createRes.body.data.user.toString(), editorUser._id.toString());
    assert.equal(createRes.body.data.createdBy.toString(), editorUser._id.toString());

    const taskId = createRes.body.data._id;

    // Editor update attempting to move task to outsiderProject or forge creator fields
    const updateRes = await apiRequest(`/api/tasks/${taskId}`, {
      method: 'PUT',
      token: editorToken,
      body: {
        title: 'Editor Updated Task',
        project: outsiderProject._id.toString(),
        user: outsiderUser._id.toString(),
        createdBy: outsiderUser._id.toString(),
        assignees: [
          { githubUsername: 'dev1', githubAvatar: 'https://a/d1', githubProfile: 'https://gh/d1' },
          { githubUsername: 'dev2', githubAvatar: 'https://a/d2', githubProfile: 'https://gh/d2' },
        ],
      },
    });
    assert.equal(updateRes.status, 200);
    assert.equal(updateRes.body.data.title, 'Editor Updated Task');
    assert.equal(updateRes.body.data.project.toString(), ownerProject._id.toString());
    assert.equal(updateRes.body.data.user.toString(), editorUser._id.toString());
    assert.equal(updateRes.body.data.createdBy.toString(), editorUser._id.toString());
    assert.equal(updateRes.body.data.assignees.length, 2);

    const delTaskRes = await apiRequest(`/api/tasks/${taskId}`, {
      method: 'DELETE',
      token: editorToken,
    });
    assert.equal(delTaskRes.status, 200);
  });

  it('allows Viewer to read permitted project and tasks, but blocks all modifications', async () => {
    const listProjViewerRes = await apiRequest('/api/projects', { token: viewerToken });
    assert.equal(listProjViewerRes.status, 200);
    assert.equal(listProjViewerRes.body.data.length, 1);
    assert.equal(listProjViewerRes.body.data[0].inviteToken, undefined);

    const getProjRes = await apiRequest(`/api/projects/${ownerProject._id}`, { token: viewerToken });
    assert.equal(getProjRes.status, 200);
    assert.equal(getProjRes.body.data.inviteToken, undefined);

    const listTasksRes = await apiRequest('/api/tasks', { token: viewerToken });
    assert.equal(listTasksRes.status, 200);
    assert.equal(listTasksRes.body.data.length, 1);
    assert.equal(listTasksRes.body.data[0]._id, ownerTask._id.toString());
    assert.equal(listTasksRes.body.data[0].assignees.length, 2);

    const filterTasksRes = await apiRequest(`/api/tasks?projectId=${ownerProject._id}`, {
      token: viewerToken,
    });
    assert.equal(filterTasksRes.status, 200);
    assert.equal(filterTasksRes.body.data.length, 1);

    const projTasksRes = await apiRequest(`/api/tasks/project/${ownerProject._id}`, {
      token: viewerToken,
    });
    assert.equal(projTasksRes.status, 200);
    assert.equal(projTasksRes.body.data.length, 1);

    const getTaskRes = await apiRequest(`/api/tasks/${ownerTask._id}`, { token: viewerToken });
    assert.equal(getTaskRes.status, 200);

    // Blocked modifications for Viewer
    const createTaskRes = await apiRequest('/api/tasks', {
      method: 'POST',
      token: viewerToken,
      body: { title: 'Viewer Forbidden Task', project: ownerProject._id.toString() },
    });
    assert.equal(createTaskRes.status, 403);

    const updateTaskRes = await apiRequest(`/api/tasks/${ownerTask._id}`, {
      method: 'PUT',
      token: viewerToken,
      body: { title: 'Viewer Tampered Title' },
    });
    assert.equal(updateTaskRes.status, 403);

    const deleteTaskRes = await apiRequest(`/api/tasks/${ownerTask._id}`, {
      method: 'DELETE',
      token: viewerToken,
    });
    assert.equal(deleteTaskRes.status, 403);

    const updateProjRes = await apiRequest(`/api/projects/${ownerProject._id}`, {
      method: 'PUT',
      token: viewerToken,
      body: { name: 'Viewer Tampered Project' },
    });
    assert.equal(updateProjRes.status, 403);

    const pinProjRes = await apiRequest(`/api/projects/${ownerProject._id}/pin`, {
      method: 'PATCH',
      token: viewerToken,
    });
    assert.equal(pinProjRes.status, 403);

    const favProjRes = await apiRequest(`/api/projects/${ownerProject._id}/favorite`, {
      method: 'PATCH',
      token: viewerToken,
    });
    assert.equal(favProjRes.status, 403);

    const delProjRes = await apiRequest(`/api/projects/${ownerProject._id}`, {
      method: 'DELETE',
      token: viewerToken,
    });
    assert.equal(delProjRes.status, 403);
  });

  it('blocks unrelated users and GitHub-assignee-matched non-members from private projects and tasks', async () => {
    // Outsider listing tasks only sees their own project's task, never ownerProject's
    const outsiderList = await apiRequest('/api/tasks', { token: outsiderToken });
    assert.equal(outsiderList.status, 200);
    assert.deepEqual(
      outsiderList.body.data.map((t) => t._id),
      [outsiderTask._id.toString()]
    );

    // Outsider filtering by ownerProject._id via query param or path param gets 403
    const outsiderFilter = await apiRequest(`/api/tasks?projectId=${ownerProject._id}`, {
      token: outsiderToken,
    });
    assert.equal(outsiderFilter.status, 403);

    const outsiderProjTasks = await apiRequest(`/api/tasks/project/${ownerProject._id}`, {
      token: outsiderToken,
    });
    assert.equal(outsiderProjTasks.status, 403);

    // Direct task access & mutation blocked
    assert.equal((await apiRequest(`/api/tasks/${ownerTask._id}`, { token: outsiderToken })).status, 403);
    assert.equal(
      (
        await apiRequest(`/api/tasks/${ownerTask._id}`, {
          method: 'PUT',
          token: outsiderToken,
          body: { title: 'Hijacked' },
        })
      ).status,
      403
    );
    assert.equal(
      (await apiRequest(`/api/tasks/${ownerTask._id}`, { method: 'DELETE', token: outsiderToken })).status,
      403
    );
    assert.equal(
      (
        await apiRequest('/api/tasks', {
          method: 'POST',
          token: outsiderToken,
          body: { title: 'Injected', project: ownerProject._id.toString() },
        })
      ).status,
      403
    );

    // Project access blocked
    assert.equal((await apiRequest(`/api/projects/${ownerProject._id}`, { token: outsiderToken })).status, 403);
    assert.equal(
      (
        await apiRequest(`/api/projects/${ownerProject._id}`, {
          method: 'PUT',
          token: outsiderToken,
          body: { name: 'Hijacked' },
        })
      ).status,
      403
    );

    // GitHub profile selection ('octocat') is assignment metadata, NOT project membership
    const ghList = await apiRequest('/api/tasks', { token: githubNamedOutsiderToken });
    assert.equal(ghList.status, 200);
    assert.equal(ghList.body.data.length, 0);
    assert.equal(
      (await apiRequest(`/api/tasks?projectId=${ownerProject._id}`, { token: githubNamedOutsiderToken }))
        .status,
      403
    );
    assert.equal(
      (await apiRequest(`/api/tasks/${ownerTask._id}`, { token: githubNamedOutsiderToken })).status,
      403
    );
  });

  it('revokes task access when a user who created a task is removed from project membership', async () => {
    const createRes = await apiRequest('/api/tasks', {
      method: 'POST',
      token: editorToken,
      body: { title: 'Task Created Before Removal', project: ownerProject._id.toString() },
    });
    assert.equal(createRes.status, 201);
    const createdTaskId = createRes.body.data._id;

    // Remove Editor from TeamMember
    await TeamMember.deleteOne({ project: ownerProject._id, user: editorUser._id });

    // Removed user must no longer see the task in GET /api/tasks even though task.user === editorUser._id
    const listAfterRemoval = await apiRequest('/api/tasks', { token: editorToken });
    assert.equal(listAfterRemoval.status, 200);
    assert.equal(listAfterRemoval.body.data.length, 0);

    assert.equal((await apiRequest(`/api/tasks/${createdTaskId}`, { token: editorToken })).status, 403);
    assert.equal(
      (
        await apiRequest(`/api/tasks/${createdTaskId}`, {
          method: 'PUT',
          token: editorToken,
          body: { title: 'Should Fail' },
        })
      ).status,
      403
    );
    assert.equal(
      (await apiRequest(`/api/tasks/${createdTaskId}`, { method: 'DELETE', token: editorToken })).status,
      403
    );
  });

  it('handles malformed and non-existent IDs safely with 400 and 404 without leaking data', async () => {
    const missingId = new mongoose.Types.ObjectId().toString();

    // Malformed projectId query must return 400 and NEVER leak all tasks
    const malformedFilter = await apiRequest('/api/tasks?projectId=not-a-valid-id', {
      token: outsiderToken,
    });
    assert.equal(malformedFilter.status, 400);

    const emptyFilter = await apiRequest('/api/tasks?projectId=', {
      token: outsiderToken,
    });
    assert.equal(emptyFilter.status, 400);

    const missingFilter = await apiRequest(`/api/tasks?projectId=${missingId}`, {
      token: outsiderToken,
    });
    assert.equal(missingFilter.status, 404);

    assert.equal((await apiRequest('/api/tasks/project/bad-id', { token: ownerToken })).status, 400);
    assert.equal((await apiRequest(`/api/tasks/project/${missingId}`, { token: ownerToken })).status, 404);

    assert.equal((await apiRequest('/api/tasks/bad-id', { token: ownerToken })).status, 400);
    assert.equal((await apiRequest(`/api/tasks/${missingId}`, { token: ownerToken })).status, 404);

    assert.equal(
      (await apiRequest('/api/tasks/bad-id', { method: 'PUT', token: ownerToken, body: { title: 'X' } })).status,
      400
    );
    assert.equal(
      (
        await apiRequest(`/api/tasks/${missingId}`, {
          method: 'PUT',
          token: ownerToken,
          body: { title: 'X' },
        })
      ).status,
      404
    );

    assert.equal((await apiRequest('/api/tasks/bad-id', { method: 'DELETE', token: ownerToken })).status, 400);
    assert.equal(
      (await apiRequest(`/api/tasks/${missingId}`, { method: 'DELETE', token: ownerToken })).status,
      404
    );

    assert.equal(
      (
        await apiRequest('/api/tasks', {
          method: 'POST',
          token: ownerToken,
          body: { title: 'Bad Proj', project: 'bad-id' },
        })
      ).status,
      400
    );
    assert.equal(
      (
        await apiRequest('/api/tasks', {
          method: 'POST',
          token: ownerToken,
          body: { title: 'Missing Proj', project: missingId },
        })
      ).status,
      404
    );

    assert.equal((await apiRequest('/api/projects/bad-id', { token: ownerToken })).status, 400);
    assert.equal((await apiRequest(`/api/projects/${missingId}`, { token: ownerToken })).status, 404);
    assert.equal(
      (
        await apiRequest('/api/projects/bad-id', {
          method: 'PUT',
          token: ownerToken,
          body: { name: 'Valid Name' },
        })
      ).status,
      400
    );
    assert.equal((await apiRequest('/api/projects/bad-id', { method: 'DELETE', token: ownerToken })).status, 400);
    assert.equal(
      (
        await apiRequest(`/api/projects/${ownerProject._id}/team/bad-member-id`, {
          method: 'PUT',
          token: ownerToken,
          body: { role: 'Viewer' },
        })
      ).status,
      400
    );
  });

  it('prevents Editors and Viewers from self-promoting or modifying team/project ownership and preserves Owner-only invite workflow', async () => {
    const teamRes = await apiRequest(`/api/projects/${ownerProject._id}/team`, { token: ownerToken });
    assert.equal(teamRes.status, 200);
    const editorMember = teamRes.body.data.find((m) => m.user._id === editorUser._id.toString());
    const viewerMember = teamRes.body.data.find((m) => m.user._id === viewerUser._id.toString());
    const ownerMember = teamRes.body.data.find((m) => m.user._id === ownerUser._id.toString());
    assert.ok(editorMember && viewerMember && ownerMember);

    // Editor cannot promote self or Viewer to Owner, invite, or remove members
    assert.equal(
      (
        await apiRequest(`/api/projects/${ownerProject._id}/team/${editorMember._id}`, {
          method: 'PUT',
          token: editorToken,
          body: { role: 'Owner' },
        })
      ).status,
      403
    );
    assert.equal(
      (
        await apiRequest(`/api/projects/${ownerProject._id}/team/${viewerMember._id}`, {
          method: 'PUT',
          token: editorToken,
          body: { role: 'Owner' },
        })
      ).status,
      403
    );
    assert.equal(
      (
        await apiRequest(`/api/projects/${ownerProject._id}/team`, {
          method: 'POST',
          token: editorToken,
          body: { githubUsername: 'someone', role: 'Owner' },
        })
      ).status,
      403
    );
    assert.equal(
      (
        await apiRequest(`/api/projects/${ownerProject._id}/team/${ownerMember._id}`, {
          method: 'DELETE',
          token: editorToken,
        })
      ).status,
      403
    );

    // Viewer cannot promote self or Editor to Owner, invite, or remove members
    assert.equal(
      (
        await apiRequest(`/api/projects/${ownerProject._id}/team/${viewerMember._id}`, {
          method: 'PUT',
          token: viewerToken,
          body: { role: 'Owner' },
        })
      ).status,
      403
    );
    assert.equal(
      (
        await apiRequest(`/api/projects/${ownerProject._id}/team/${editorMember._id}`, {
          method: 'PUT',
          token: viewerToken,
          body: { role: 'Owner' },
        })
      ).status,
      403
    );
    assert.equal(
      (
        await apiRequest(`/api/projects/${ownerProject._id}/team`, {
          method: 'POST',
          token: viewerToken,
          body: { githubUsername: 'someone', role: 'Owner' },
        })
      ).status,
      403
    );

    // Primary project owner's role cannot be changed or removed via team endpoints
    assert.equal(
      (
        await apiRequest(`/api/projects/${ownerProject._id}/team/${ownerMember._id}`, {
          method: 'PUT',
          token: ownerToken,
          body: { role: 'Viewer' },
        })
      ).status,
      400
    );
    assert.equal(
      (
        await apiRequest(`/api/projects/${ownerProject._id}/team/${ownerMember._id}`, {
          method: 'DELETE',
          token: ownerToken,
        })
      ).status,
      400
    );

    const freshProject = await Project.findById(ownerProject._id);
    assert.equal(freshProject.owner.toString(), ownerUser._id.toString());

    // Intended Owner-only invite-link workflow
    const ownerInvite = await apiRequest(`/api/workspace/project/${ownerProject._id}/invite-link`, {
      token: ownerToken,
    });
    assert.equal(ownerInvite.status, 200);
    const tokenMatch = ownerInvite.body.inviteLink.match(/\/workspace\/invite\/([^/]+)$/);
    assert.ok(tokenMatch);
    const inviteToken = tokenMatch[1];

    // Preview & join as outsider joins strictly as Viewer
    const previewRes = await apiRequest(`/api/workspace/invite/${inviteToken}`, {
      token: outsiderToken,
    });
    assert.equal(previewRes.status, 200);
    assert.equal(previewRes.body.data.isMember, false);

    const joinRes = await apiRequest(`/api/workspace/join/${inviteToken}`, {
      method: 'POST',
      token: outsiderToken,
    });
    assert.equal(joinRes.status, 200);

    const joinedMembership = await TeamMember.findOne({
      project: ownerProject._id,
      user: outsiderUser._id,
    });
    assert.equal(joinedMembership.role, 'Viewer');

    // Re-joining as Editor does not alter or escalate role
    await apiRequest(`/api/workspace/join/${inviteToken}`, {
      method: 'POST',
      token: editorToken,
    });
    const editorMembershipAfterJoin = await TeamMember.findOne({
      project: ownerProject._id,
      user: editorUser._id,
    });
    assert.equal(editorMembershipAfterJoin.role, 'Editor');
  });
});
