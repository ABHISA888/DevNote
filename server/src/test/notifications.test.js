const { describe, it, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const axios = require('axios');

// Configure isolated test environment BEFORE loading app/models
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = process.env.TEST_JWT_SECRET || 'devnote-isolated-notifications-test-secret';
const testMongoUri = process.env.TEST_MONGODB_URI || 'mongodb://127.0.0.1:27018/devnote_notifications_test';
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
const Task = require('../models/Task');
const TeamMember = require('../models/TeamMember');
const Notification = require('../models/Notification');
const {
  createNotifications,
  notifyTaskStatusChanged,
} = require('../services/notificationService');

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

describe('DevNote Issue #80 Persistent Notification Backend Suite', () => {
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

  let editorMember;

  before(async () => {
    await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
      family: 4,
    });

    assert.equal(mongoose.connection.host, '127.0.0.1');
    assert.equal(mongoose.connection.port, 27018);
    assert.equal(mongoose.connection.name, 'devnote_notifications_test');

    await Notification.syncIndexes();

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
      Task.deleteMany({}),
      TeamMember.deleteMany({}),
      Notification.deleteMany({}),
    ]);

    ownerUser = await User.create({
      name: 'Owner Alice',
      username: 'owner_alice',
      email: 'alice@example.com',
      password: 'Password123!',
      provider: 'local',
    });

    editorUser = await User.create({
      name: 'Editor Bob',
      username: 'editor_bob',
      email: 'bob@example.com',
      password: 'Password123!',
      provider: 'local',
    });

    viewerUser = await User.create({
      name: 'Viewer Cara',
      username: 'viewer_cara',
      email: 'cara@example.com',
      password: 'Password123!',
      provider: 'local',
    });

    outsiderUser = await User.create({
      name: 'Outsider Dan',
      username: 'outsider_dan',
      email: 'dan@example.com',
      password: 'Password123!',
      provider: 'local',
    });

    ownerToken = signToken(ownerUser._id);
    editorToken = signToken(editorUser._id);
    viewerToken = signToken(viewerUser._id);
    outsiderToken = signToken(outsiderUser._id);

    const futureDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    ownerProject = await Project.create({
      name: 'DevNote Core',
      description: 'Primary private workspace',
      category: 'Backend',
      visibility: 'private',
      techStack: ['Node.js', 'MongoDB'],
      deadline: futureDate,
      owner: ownerUser._id,
      inviteToken: 'invite-token-devnote-core-123',
    });

    secondProject = await Project.create({
      name: 'DevNote Docs',
      description: 'Secondary workspace',
      category: 'Frontend',
      visibility: 'private',
      techStack: ['React'],
      deadline: futureDate,
      owner: ownerUser._id,
      inviteToken: 'invite-token-devnote-docs-456',
    });

    outsiderProject = await Project.create({
      name: 'Outsider Project',
      description: 'External project',
      category: 'Fullstack',
      visibility: 'private',
      techStack: ['Node.js'],
      deadline: futureDate,
      owner: outsiderUser._id,
    });

    editorMember = await TeamMember.create({
      project: ownerProject._id,
      user: editorUser._id,
      githubUsername: 'bob-gh',
      displayName: 'Editor Bob',
      role: 'Editor',
    });

    await TeamMember.create({
      project: ownerProject._id,
      user: viewerUser._id,
      githubUsername: 'cara-gh',
      displayName: 'Viewer Cara',
      role: 'Viewer',
    });

    // Give outsiderUser a GitHub membership ONLY on outsiderProject (same username pattern test)
    await TeamMember.create({
      project: outsiderProject._id,
      user: outsiderUser._id,
      githubUsername: 'dan-gh',
      displayName: 'Outsider Dan',
      role: 'Owner',
    });
  });

  it('1. unauthenticated requests return 401 across all notification endpoints', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();
    const responses = await Promise.all([
      apiRequest('/api/notifications'),
      apiRequest('/api/notifications/unread-count'),
      apiRequest('/api/notifications/read-all', { method: 'PATCH' }),
      apiRequest(`/api/notifications/${fakeId}/read`, { method: 'PATCH' }),
    ]);

    for (const res of responses) {
      assert.equal(res.status, 401);
      assert.equal(res.body.success, false);
    }
  });

  it('2. authenticated user sees only their own notifications and actor fields omit secrets', async () => {
    await Notification.create([
      {
        recipient: ownerUser._id,
        actor: editorUser._id,
        type: 'task_status_changed',
        title: 'Task updated',
        message: 'For owner only',
        entityType: 'Task',
        entityId: new mongoose.Types.ObjectId(),
        project: ownerProject._id,
        actionUrl: `/project/${ownerProject._id}?tab=tasks`,
      },
      {
        recipient: editorUser._id,
        actor: ownerUser._id,
        type: 'task_assigned',
        title: 'Task assigned',
        message: 'For editor only',
        entityType: 'Task',
        entityId: new mongoose.Types.ObjectId(),
        project: ownerProject._id,
        actionUrl: `/project/${ownerProject._id}?tab=tasks`,
      },
    ]);

    const res = await apiRequest('/api/notifications', { token: ownerToken });
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.length, 1);
    assert.equal(res.body.data[0].message, 'For owner only');
    assert.equal(res.body.data[0].actor.name, 'Editor Bob');
    assert.equal(res.body.data[0].actor.password, undefined);
    assert.equal(res.body.data[0].actor.email, undefined);
  });

  it('3. task creation assignment and task reassignment generate persistent notifications', async () => {
    const createRes = await apiRequest('/api/tasks', {
      method: 'POST',
      token: ownerToken,
      body: {
        title: 'Implement notification queue',
        project: ownerProject._id.toString(),
        assignedTo: editorUser._id.toString(),
      },
    });
    assert.equal(createRes.status, 201);
    const createdTaskId = createRes.body.data._id;

    let editorInbox = await apiRequest('/api/notifications', { token: editorToken });
    assert.equal(editorInbox.status, 200);
    assert.equal(editorInbox.body.data.length, 1);
    assert.equal(editorInbox.body.data[0].type, 'task_assigned');
    assert.equal(
      editorInbox.body.data[0].actionUrl,
      `/project/${ownerProject._id}?tab=tasks&taskId=${createdTaskId}`
    );

    const reassignRes = await apiRequest(`/api/tasks/${createdTaskId}`, {
      method: 'PUT',
      token: ownerToken,
      body: {
        assignedTo: viewerUser._id.toString(),
      },
    });
    assert.equal(reassignRes.status, 200);

    const viewerInbox = await apiRequest('/api/notifications', { token: viewerToken });
    assert.equal(viewerInbox.status, 200);
    assert.equal(viewerInbox.body.data.length, 1);
    assert.equal(viewerInbox.body.data[0].type, 'task_assigned');
    assert.match(viewerInbox.body.data[0].message, /Implement notification queue/);

    // Original assignee was not notified again on reassignment away
    editorInbox = await apiRequest('/api/notifications', { token: editorToken });
    assert.equal(editorInbox.body.data.length, 1);
  });

  it('4. GitHub assignees resolve strictly through project TeamMember records and never notify non-members', async () => {
    const res = await apiRequest('/api/tasks', {
      method: 'POST',
      token: ownerToken,
      body: {
        title: 'Verify project isolation',
        project: ownerProject._id.toString(),
        assignedTo: outsiderUser._id.toString(), // Not a member of ownerProject
        assignees: [
          { githubUsername: 'cara-gh', githubAvatar: '', githubProfile: '' }, // Valid member
          { githubUsername: 'dan-gh', githubAvatar: '', githubProfile: '' }, // Member of outsiderProject only
          { githubUsername: 'unknown-gh', githubAvatar: '', githubProfile: '' }, // Unverified username
        ],
      },
    });
    assert.equal(res.status, 201);

    const [caraNotifs, outsiderNotifs] = await Promise.all([
      apiRequest('/api/notifications', { token: viewerToken }),
      apiRequest('/api/notifications', { token: outsiderToken }),
    ]);

    assert.equal(caraNotifs.body.data.length, 1);
    assert.equal(caraNotifs.body.data[0].type, 'task_assigned');
    assert.equal(outsiderNotifs.body.data.length, 0);
  });

  it('5. task status change generates notifications for assigned users and task creator excluding actor', async () => {
    const taskRes = await apiRequest('/api/tasks', {
      method: 'POST',
      token: ownerToken,
      body: {
        title: 'Audit pipeline statuses',
        project: ownerProject._id.toString(),
        status: 'Todo',
        assignees: [{ githubUsername: 'cara-gh', githubAvatar: '', githubProfile: '' }],
      },
    });
    assert.equal(taskRes.status, 201);
    const taskId = taskRes.body.data._id;

    // Editor updates status -> Owner (creator) and Viewer (GitHub assignee) should be notified; Editor excluded
    const updateRes = await apiRequest(`/api/tasks/${taskId}`, {
      method: 'PUT',
      token: editorToken,
      body: {
        status: 'In Progress',
      },
    });
    assert.equal(updateRes.status, 200);

    const [ownerInbox, viewerInbox, editorInbox] = await Promise.all([
      apiRequest('/api/notifications', { token: ownerToken }),
      apiRequest('/api/notifications', { token: viewerToken }),
      apiRequest('/api/notifications', { token: editorToken }),
    ]);

    assert.equal(ownerInbox.body.data.length, 1);
    assert.equal(ownerInbox.body.data[0].type, 'task_status_changed');
    assert.equal(ownerInbox.body.data[0].metadata.previousStatus, 'Todo');
    assert.equal(ownerInbox.body.data[0].metadata.newStatus, 'In Progress');

    // Viewer got 1 initial task_assigned + 1 task_status_changed = 2
    assert.equal(viewerInbox.body.data.length, 2);
    assert.equal(viewerInbox.body.data[0].type, 'task_status_changed');

    // Actor (editor) got 0
    assert.equal(editorInbox.body.data.length, 0);
  });

  it('6. unchanged task status update does not generate status notifications', async () => {
    const taskRes = await apiRequest('/api/tasks', {
      method: 'POST',
      token: ownerToken,
      body: {
        title: 'Keep same status',
        project: ownerProject._id.toString(),
        status: 'Todo',
        assignedTo: editorUser._id.toString(),
      },
    });
    const taskId = taskRes.body.data._id;

    // Clear initial assignment notification
    await Notification.deleteMany({});

    const updateRes = await apiRequest(`/api/tasks/${taskId}`, {
      method: 'PUT',
      token: ownerToken,
      body: {
        title: 'Updated title only',
        status: 'Todo',
      },
    });
    assert.equal(updateRes.status, 200);

    const count = await Notification.countDocuments({});
    assert.equal(count, 0);
  });

  it('7. team member addition notifies real users and skips unresolved placeholder GitHub accounts', async () => {
    const originalAxiosGet = axios.get;
    try {
      // Stub GitHub API cleanly inside test scope
      axios.get = async (url) => {
        if (url.includes('/dan-real')) {
          return {
            data: {
              login: 'dan-real',
              name: 'Outsider Dan',
              email: 'dan@example.com', // Matches real application User
              avatar_url: 'https://avatars.githubusercontent.com/u/1',
              html_url: 'https://github.com/dan-real',
            },
          };
        }
        return {
          data: {
            login: 'ghost-placeholder',
            name: 'Ghost Placeholder',
            email: null, // Triggers @github.tmp placeholder account creation
            avatar_url: 'https://avatars.githubusercontent.com/u/2',
            html_url: 'https://github.com/ghost-placeholder',
          },
        };
      };

      const realInviteRes = await apiRequest(`/api/projects/${ownerProject._id}/team`, {
        method: 'POST',
        token: ownerToken,
        body: { githubUsername: 'dan-real', role: 'Editor' },
      });
      assert.equal(realInviteRes.status, 201);

      const placeholderInviteRes = await apiRequest(`/api/projects/${ownerProject._id}/team`, {
        method: 'POST',
        token: ownerToken,
        body: { githubUsername: 'ghost-placeholder', role: 'Viewer' },
      });
      assert.equal(placeholderInviteRes.status, 201);

      const danInbox = await apiRequest('/api/notifications', { token: outsiderToken });
      assert.equal(danInbox.status, 200);
      assert.equal(danInbox.body.data.length, 1);
      assert.equal(danInbox.body.data[0].type, 'team_member_added');
      assert.equal(danInbox.body.data[0].actionUrl, `/project/${ownerProject._id}`);

      const placeholderUser = await User.findOne({ email: 'ghost-placeholder@github.tmp' });
      assert.ok(placeholderUser);
      const placeholderNotifCount = await Notification.countDocuments({
        recipient: placeholderUser._id,
      });
      assert.equal(placeholderNotifCount, 0);
    } finally {
      axios.get = originalAxiosGet;
    }
  });

  it('8. project role change notifies member only when role actually changes', async () => {
    const res1 = await apiRequest(
      `/api/projects/${ownerProject._id}/team/${editorMember._id}`,
      {
        method: 'PUT',
        token: ownerToken,
        body: { role: 'Viewer' },
      }
    );
    assert.equal(res1.status, 200);

    // Submitting identical role again produces no second notification
    const res2 = await apiRequest(
      `/api/projects/${ownerProject._id}/team/${editorMember._id}`,
      {
        method: 'PUT',
        token: ownerToken,
        body: { role: 'Viewer' },
      }
    );
    assert.equal(res2.status, 200);

    const editorInbox = await apiRequest('/api/notifications', { token: editorToken });
    assert.equal(editorInbox.body.data.length, 1);
    assert.equal(editorInbox.body.data[0].type, 'team_role_changed');
    assert.equal(editorInbox.body.data[0].metadata.previousRole, 'Editor');
    assert.equal(editorInbox.body.data[0].metadata.newRole, 'Viewer');
    assert.match(editorInbox.body.data[0].message, /Viewer/);
  });

  it('9. workspace invitation acceptance notifies the project owner once on actual join', async () => {
    const joinRes1 = await apiRequest(
      `/api/workspace/join/${ownerProject.inviteToken}`,
      {
        method: 'POST',
        token: outsiderToken,
      }
    );
    assert.equal(joinRes1.status, 200);

    // Second idempotent join does not emit duplicate notification
    const joinRes2 = await apiRequest(
      `/api/workspace/join/${ownerProject.inviteToken}`,
      {
        method: 'POST',
        token: outsiderToken,
      }
    );
    assert.equal(joinRes2.status, 200);

    const ownerInbox = await apiRequest('/api/notifications', { token: ownerToken });
    assert.equal(ownerInbox.body.data.length, 1);
    assert.equal(ownerInbox.body.data[0].type, 'team_invite_joined');
    assert.equal(ownerInbox.body.data[0].actor.name, 'Outsider Dan');

    // Invalid invite token failure generates zero notifications
    const badJoin = await apiRequest('/api/workspace/join/nonexistent-token', {
      method: 'POST',
      token: outsiderToken,
    });
    assert.equal(badJoin.status, 404);
    const total = await Notification.countDocuments({});
    assert.equal(total, 1);
  });

  it('10. actor never receives a notification for their own action', async () => {
    // Owner creates task assigned to Owner
    const taskRes = await apiRequest('/api/tasks', {
      method: 'POST',
      token: ownerToken,
      body: {
        title: 'Self assigned task',
        project: ownerProject._id.toString(),
        assignedTo: ownerUser._id.toString(),
      },
    });
    assert.equal(taskRes.status, 201);

    // Owner updates status of their own assigned & created task
    const updateRes = await apiRequest(`/api/tasks/${taskRes.body.data._id}`, {
      method: 'PUT',
      token: ownerToken,
      body: { status: 'Review' },
    });
    assert.equal(updateRes.status, 200);

    // Owner hits own invite link
    const selfJoin = await apiRequest(`/api/workspace/join/${ownerProject.inviteToken}`, {
      method: 'POST',
      token: ownerToken,
    });
    assert.equal(selfJoin.status, 200);

    const ownerInbox = await apiRequest('/api/notifications', { token: ownerToken });
    assert.equal(ownerInbox.body.data.length, 0);
  });

  it('11. duplicate recipients across assignment and creator fields are collapsed to one notification', async () => {
    // Editor Bob creates a task in ownerProject and owner updates it to assign Bob via BOTH assignedTo & GitHub assignee bob-gh
    const taskRes = await apiRequest('/api/tasks', {
      method: 'POST',
      token: editorToken,
      body: {
        title: 'Collapse duplicate recipients',
        project: ownerProject._id.toString(),
        status: 'Todo',
      },
    });
    assert.equal(taskRes.status, 201);
    const taskId = taskRes.body.data._id;

    // Owner assigns Bob via BOTH assignedTo AND assignees simultaneously
    const assignRes = await apiRequest(`/api/tasks/${taskId}`, {
      method: 'PUT',
      token: ownerToken,
      body: {
        assignedTo: editorUser._id.toString(),
        assignees: [{ githubUsername: 'bob-gh', githubAvatar: '', githubProfile: '' }],
      },
    });
    assert.equal(assignRes.status, 200);

    // Owner updates status while Bob is createdBy + assignedTo + assignees -> STILL only 1 status notification for Bob
    const statusRes = await apiRequest(`/api/tasks/${taskId}`, {
      method: 'PUT',
      token: ownerToken,
      body: {
        status: 'Completed',
      },
    });
    assert.equal(statusRes.status, 200);

    const editorInbox = await apiRequest('/api/notifications', { token: editorToken });
    assert.equal(editorInbox.body.data.length, 2);
    const types = editorInbox.body.data.map((n) => n.type).sort();
    assert.deepEqual(types, ['task_assigned', 'task_status_changed']);
  });

  it('12. duplicate events with identical deduplicationKey are prevented by unique index', async () => {
    const taskId = new mongoose.Types.ObjectId();
    const first = await createNotifications({
      candidateRecipientIds: [editorUser._id],
      actor: ownerUser,
      type: 'task_status_changed',
      title: 'Status changed',
      message: 'Moved to Review',
      entityType: 'Task',
      entityId: taskId,
      project: ownerProject,
      actionUrl: `/project/${ownerProject._id}?tab=tasks&taskId=${taskId}`,
      deduplicationKey: `task_status:${taskId}:In Progress:Review:fixed-event-1`,
    });
    const duplicate = await createNotifications({
      candidateRecipientIds: [editorUser._id],
      actor: ownerUser,
      type: 'task_status_changed',
      title: 'Status changed',
      message: 'Moved to Review',
      entityType: 'Task',
      entityId: taskId,
      project: ownerProject,
      actionUrl: `/project/${ownerProject._id}?tab=tasks&taskId=${taskId}`,
      deduplicationKey: `task_status:${taskId}:In Progress:Review:fixed-event-1`,
    });

    assert.equal(first.length, 1);
    assert.equal(duplicate.length, 0);
    const count = await Notification.countDocuments({ recipient: editorUser._id });
    assert.equal(count, 1);
  });

  it('13. legitimate later task transitions can generate new notifications', async () => {
    const taskRes = await apiRequest('/api/tasks', {
      method: 'POST',
      token: ownerToken,
      body: {
        title: 'Multi-transition task',
        project: ownerProject._id.toString(),
        status: 'Todo',
        assignedTo: editorUser._id.toString(),
      },
    });
    const taskId = taskRes.body.data._id;
    await Notification.deleteMany({});

    // Todo -> In Progress -> Todo -> In Progress
    await apiRequest(`/api/tasks/${taskId}`, {
      method: 'PUT',
      token: ownerToken,
      body: { status: 'In Progress' },
    });
    await apiRequest(`/api/tasks/${taskId}`, {
      method: 'PUT',
      token: ownerToken,
      body: { status: 'Todo' },
    });
    await apiRequest(`/api/tasks/${taskId}`, {
      method: 'PUT',
      token: ownerToken,
      body: { status: 'In Progress' },
    });

    const editorInbox = await apiRequest('/api/notifications', { token: editorToken });
    assert.equal(editorInbox.body.data.length, 3);
    assert.equal(editorInbox.body.data[0].metadata.newStatus, 'In Progress');
    assert.equal(editorInbox.body.data[1].metadata.newStatus, 'Todo');
    assert.equal(editorInbox.body.data[2].metadata.newStatus, 'In Progress');

    // Also test direct notifyTaskStatusChanged distinct calls without identical keys
    const mockTask = await Task.findById(taskId);
    const direct1 = await notifyTaskStatusChanged({
      actor: ownerUser,
      project: ownerProject,
      task: mockTask,
      previousStatus: 'In Progress',
      newStatus: 'Review',
      deduplicationKey: `task_status:${taskId}:In Progress:Review:transition-A`,
    });
    const direct2 = await notifyTaskStatusChanged({
      actor: ownerUser,
      project: ownerProject,
      task: mockTask,
      previousStatus: 'In Progress',
      newStatus: 'Review',
      deduplicationKey: `task_status:${taskId}:In Progress:Review:transition-B`,
    });
    assert.equal(direct1.length, 1);
    assert.equal(direct2.length, 1);
  });

  it('14. notification write failure does not break primary task, team, or workspace operations', async () => {
    const originalCreate = Notification.create;
    Notification.create = async () => {
      throw new Error('Simulated Notification persistence failure');
    };

    try {
      const createTaskRes = await apiRequest('/api/tasks', {
        method: 'POST',
        token: ownerToken,
        body: {
          title: 'Resilient task create',
          project: ownerProject._id.toString(),
          assignedTo: editorUser._id.toString(),
        },
      });
      assert.equal(createTaskRes.status, 201);
      const taskId = createTaskRes.body.data._id;

      const updateTaskRes = await apiRequest(`/api/tasks/${taskId}`, {
        method: 'PUT',
        token: ownerToken,
        body: { status: 'In Progress', assignedTo: viewerUser._id.toString() },
      });
      assert.equal(updateTaskRes.status, 200);
      assert.equal(updateTaskRes.body.data.status, 'In Progress');

      const roleRes = await apiRequest(
        `/api/projects/${ownerProject._id}/team/${editorMember._id}`,
        {
          method: 'PUT',
          token: ownerToken,
          body: { role: 'Viewer' },
        }
      );
      assert.equal(roleRes.status, 200);
      assert.equal(roleRes.body.data.role, 'Viewer');

      const joinRes = await apiRequest(
        `/api/workspace/join/${ownerProject.inviteToken}`,
        {
          method: 'POST',
          token: outsiderToken,
        }
      );
      assert.equal(joinRes.status, 200);

      const originalAxiosGet = axios.get;
      axios.get = async () => ({
        data: {
          login: 'dan-resilient',
          name: 'Outsider Dan',
          email: 'dan@example.com',
          avatar_url: 'https://avatars.githubusercontent.com/u/1',
          html_url: 'https://github.com/dan-resilient',
        },
      });
      try {
        const teamInviteRes = await apiRequest(
          `/api/projects/${secondProject._id}/team`,
          {
            method: 'POST',
            token: ownerToken,
            body: { githubUsername: 'dan-resilient', role: 'Editor' },
          }
        );
        assert.equal(teamInviteRes.status, 201);
      } finally {
        axios.get = originalAxiosGet;
      }
    } finally {
      Notification.create = originalCreate;
    }
  });

  it('15-19. pagination, newest-first order, unread filtering, unread count, mark-one & mark-all work accurately', async () => {
    const baseTime = Date.now() - 10000;
    const docs = [];
    for (let i = 1; i <= 5; i += 1) {
      docs.push({
        recipient: editorUser._id,
        actor: ownerUser._id,
        type: 'task_assigned',
        title: `Task ${i}`,
        message: `Notification number ${i}`,
        entityType: 'Task',
        entityId: new mongoose.Types.ObjectId(),
        project: ownerProject._id,
        actionUrl: `/project/${ownerProject._id}?tab=tasks`,
        readAt: i <= 2 ? new Date(baseTime + i * 100) : null, // 3 unread (#3, #4, #5)
        createdAt: new Date(baseTime + i * 1000),
        updatedAt: new Date(baseTime + i * 1000),
      });
    }
    // Add unrelated unread notification for another user
    docs.push({
      recipient: viewerUser._id,
      actor: ownerUser._id,
      type: 'task_assigned',
      title: 'Viewer unread',
      message: 'Should remain untouched',
      entityType: 'Task',
      entityId: new mongoose.Types.ObjectId(),
      project: ownerProject._id,
      actionUrl: `/project/${ownerProject._id}?tab=tasks`,
    });
    await Notification.insertMany(docs);

    // 15. Pagination newest-first & limit clamping / input validation
    const page1 = await apiRequest('/api/notifications?page=1&limit=2', { token: editorToken });
    assert.equal(page1.status, 200);
    assert.equal(page1.body.data.length, 2);
    assert.equal(page1.body.data[0].message, 'Notification number 5');
    assert.equal(page1.body.data[1].message, 'Notification number 4');
    assert.deepEqual(page1.body.pagination, {
      page: 1,
      limit: 2,
      total: 5,
      totalPages: 3,
      hasMore: true,
    });
    assert.equal(page1.body.unreadCount, 3);

    const clampedLimit = await apiRequest('/api/notifications?limit=200', { token: editorToken });
    assert.equal(clampedLimit.status, 200);
    assert.equal(clampedLimit.body.pagination.limit, 50);

    const badFilter = await apiRequest('/api/notifications?filter=archived', { token: editorToken });
    assert.equal(badFilter.status, 400);
    const badPage = await apiRequest('/api/notifications?page=0', { token: editorToken });
    assert.equal(badPage.status, 400);

    // 16. Unread filtering
    const unreadPage = await apiRequest('/api/notifications?filter=unread', { token: editorToken });
    assert.equal(unreadPage.status, 200);
    assert.equal(unreadPage.body.data.length, 3);
    assert.equal(unreadPage.body.data.every((n) => n.isRead === false && n.readAt === null), true);

    // 17. Unread count endpoint
    const countRes1 = await apiRequest('/api/notifications/unread-count', { token: editorToken });
    assert.equal(countRes1.status, 200);
    assert.equal(countRes1.body.data.unreadCount, 3);

    // 18. Mark one as read & verify readAt preservation on second call
    const targetId = unreadPage.body.data[0]._id;
    const markOne1 = await apiRequest(`/api/notifications/${targetId}/read`, {
      method: 'PATCH',
      token: editorToken,
    });
    assert.equal(markOne1.status, 200);
    assert.equal(markOne1.body.data.isRead, true);
    assert.ok(markOne1.body.data.readAt);
    assert.equal(markOne1.body.unreadCount, 2);

    const markOne2 = await apiRequest(`/api/notifications/${targetId}/read`, {
      method: 'PATCH',
      token: editorToken,
    });
    assert.equal(markOne2.status, 200);
    assert.equal(markOne2.body.data.readAt, markOne1.body.data.readAt);

    // 19. Mark all as read & isolate other users
    const markAll = await apiRequest('/api/notifications/read-all', {
      method: 'PATCH',
      token: editorToken,
    });
    assert.equal(markAll.status, 200);
    assert.equal(markAll.body.data.modifiedCount, 2);
    assert.equal(markAll.body.data.unreadCount, 0);

    const countRes2 = await apiRequest('/api/notifications/unread-count', { token: editorToken });
    assert.equal(countRes2.body.data.unreadCount, 0);

    const viewerCount = await apiRequest('/api/notifications/unread-count', { token: viewerToken });
    assert.equal(viewerCount.body.data.unreadCount, 1);
  });

  it('20-21. rejects invalid ObjectIds and returns 404 when accessing another user notification', async () => {
    const ownerNotif = await Notification.create({
      recipient: ownerUser._id,
      actor: editorUser._id,
      type: 'team_invite_joined',
      title: 'Private notice',
      message: 'Owner notification',
      entityType: 'Project',
      entityId: ownerProject._id,
      project: ownerProject._id,
      actionUrl: `/project/${ownerProject._id}`,
    });

    const invalidRes = await apiRequest('/api/notifications/invalid-id-123/read', {
      method: 'PATCH',
      token: editorToken,
    });
    assert.equal(invalidRes.status, 400);

    const crossUserRes = await apiRequest(`/api/notifications/${ownerNotif._id}/read`, {
      method: 'PATCH',
      token: editorToken,
    });
    assert.equal(crossUserRes.status, 404);

    // Verify original notification remains unread
    const refreshed = await Notification.findById(ownerNotif._id);
    assert.equal(refreshed.readAt, null);
  });

  it('22. deleted actor and project references do not crash notification retrieval or mark-read', async () => {
    const notif = await Notification.create({
      recipient: viewerUser._id,
      actor: editorUser._id,
      type: 'task_assigned',
      title: 'Task from removed user & project',
      message: 'Editor Bob assigned you to task in DevNote Docs',
      entityType: 'Task',
      entityId: new mongoose.Types.ObjectId(),
      project: secondProject._id,
      actionUrl: '/tasks',
      metadata: { projectName: 'DevNote Docs' },
    });

    await User.deleteOne({ _id: editorUser._id });
    await Project.deleteOne({ _id: secondProject._id });

    const listRes = await apiRequest('/api/notifications', { token: viewerToken });
    assert.equal(listRes.status, 200);
    assert.equal(listRes.body.data.length, 1);
    assert.equal(listRes.body.data[0].actor, null);
    assert.equal(listRes.body.data[0].project, null);
    assert.equal(listRes.body.data[0].metadata.projectName, 'DevNote Docs');

    const markRes = await apiRequest(`/api/notifications/${notif._id}/read`, {
      method: 'PATCH',
      token: viewerToken,
    });
    assert.equal(markRes.status, 200);
    assert.equal(markRes.body.data.actor, null);
    assert.equal(markRes.body.data.project, null);
    assert.equal(markRes.body.data.isRead, true);
  });
});
