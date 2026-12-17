import { describe, it, expect, beforeEach, vi } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';
import User from '../src/models/User.js';
import Project from '../src/models/Project.js';
import { signToken } from '../src/utils/jwt.js';

vi.mock('../src/models/Issue.js', () => ({
  default: {
    deleteMany: vi.fn().mockResolvedValue({ deletedCount: 0 }),
  },
}));

vi.mock('../src/models/User.js', () => ({
  default: {
    findById: vi.fn(),
    findOne: vi.fn(),
    find: vi.fn(),
  },
}));

vi.mock('../src/models/Project.js', () => ({
  default: {
    create: vi.fn(),
    find: vi.fn(),
    findById: vi.fn(),
    deleteOne: vi.fn(),
  },
}));

const OWNER_ID = '507f1f77bcf86cd799439011';
const MEMBER_ID = '507f1f77bcf86cd799439022';
const OUTSIDER_ID = '507f1f77bcf86cd799439033';
const PROJECT_ID = '507f1f77bcf86cd799439099';

const makeUser = (id, name, email, role = 'developer') => ({
  _id: id,
  name,
  email,
  role,
  avatar: '',
});

const mockPopulateChain = (resolvedValue) => ({
  populate: vi.fn().mockReturnValue({
    populate: vi.fn().mockResolvedValue(resolvedValue),
  }),
});

describe('Projects API', () => {
  let ownerToken;
  let memberToken;
  let outsiderToken;

  beforeEach(() => {
    vi.clearAllMocks();
    process.env.JWT_SECRET = 'test_jwt_secret_for_vitest';
    ownerToken = signToken({ sub: OWNER_ID, role: 'developer' });
    memberToken = signToken({ sub: MEMBER_ID, role: 'developer' });
    outsiderToken = signToken({ sub: OUTSIDER_ID, role: 'developer' });
  });

  it('POST /api/v1/projects creates a project with owner as initial member', async () => {
    const owner = makeUser(OWNER_ID, 'Owner User', 'owner@example.com');
    User.findById.mockResolvedValue(owner);

    const createdProject = {
      _id: PROJECT_ID,
      name: 'ResolveIT Core',
      description: 'Main issue tracker',
      owner,
      members: [owner],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    Project.create.mockResolvedValue({ _id: PROJECT_ID });
    Project.findById.mockReturnValue(mockPopulateChain(createdProject));

    const res = await request(app)
      .post('/api/v1/projects')
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ name: 'ResolveIT Core', description: 'Main issue tracker' });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.project.name).toBe('ResolveIT Core');
    expect(res.body.data.project.members).toHaveLength(1);
  });

  it('POST /api/v1/projects rejects invalid project name with 400', async () => {
    User.findById.mockResolvedValue(makeUser(OWNER_ID, 'Owner', 'owner@example.com'));

    const res = await request(app)
      .post('/api/v1/projects')
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ name: 'A' });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('GET /api/v1/projects/:id blocks non-members with 403', async () => {
    const owner = makeUser(OWNER_ID, 'Owner', 'owner@example.com');
    const outsider = makeUser(OUTSIDER_ID, 'Outsider', 'outsider@example.com');
    User.findById.mockResolvedValue(outsider);

    Project.findById.mockReturnValue(
      mockPopulateChain({
        _id: PROJECT_ID,
        name: 'Private Project',
        description: '',
        owner,
        members: [owner],
      })
    );

    const res = await request(app)
      .get(`/api/v1/projects/${PROJECT_ID}`)
      .set('Authorization', `Bearer ${outsiderToken}`);

    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
  });

  it('PATCH /api/v1/projects/:id blocks non-owner members with 403', async () => {
    const owner = makeUser(OWNER_ID, 'Owner', 'owner@example.com');
    const member = makeUser(MEMBER_ID, 'Member', 'member@example.com');
    User.findById.mockResolvedValue(member);

    Project.findById.mockReturnValue(
      mockPopulateChain({
        _id: PROJECT_ID,
        name: 'Team Project',
        description: '',
        owner,
        members: [owner, member],
      })
    );

    const res = await request(app)
      .patch(`/api/v1/projects/${PROJECT_ID}`)
      .set('Authorization', `Bearer ${memberToken}`)
      .send({ name: 'Hijacked Name' });

    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
  });

  it('POST /api/v1/projects/:id/members adds a new member by email', async () => {
    const owner = makeUser(OWNER_ID, 'Owner', 'owner@example.com');
    const member = makeUser(MEMBER_ID, 'Member', 'member@example.com');
    User.findById.mockResolvedValue(owner);
    User.findOne.mockResolvedValue(member);

    const projectDoc = {
      _id: PROJECT_ID,
      name: 'Team Project',
      description: '',
      owner,
      members: [owner],
      save: vi.fn().mockResolvedValue(true),
    };

    const updatedDoc = {
      ...projectDoc,
      members: [owner, member],
    };

    Project.findById
      .mockReturnValueOnce(mockPopulateChain(projectDoc))
      .mockReturnValueOnce(mockPopulateChain(updatedDoc));

    const res = await request(app)
      .post(`/api/v1/projects/${PROJECT_ID}/members`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ email: 'member@example.com' });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(projectDoc.save).toHaveBeenCalled();
    expect(res.body.data.project.members).toHaveLength(2);
  });

  it('DELETE /api/v1/projects/:id/members/:userId prevents removing the project owner', async () => {
    const owner = makeUser(OWNER_ID, 'Owner', 'owner@example.com');
    User.findById.mockResolvedValue(owner);

    Project.findById.mockReturnValue(
      mockPopulateChain({
        _id: PROJECT_ID,
        name: 'Team Project',
        description: '',
        owner,
        members: [owner],
      })
    );

    const res = await request(app)
      .delete(`/api/v1/projects/${PROJECT_ID}/members/${OWNER_ID}`)
      .set('Authorization', `Bearer ${ownerToken}`);

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('DELETE /api/v1/projects/:id allows owner to delete project', async () => {
    const owner = makeUser(OWNER_ID, 'Owner', 'owner@example.com');
    User.findById.mockResolvedValue(owner);

    Project.findById.mockReturnValue(
      mockPopulateChain({
        _id: PROJECT_ID,
        name: 'Team Project',
        description: '',
        owner,
        members: [owner],
      })
    );
    Project.deleteOne.mockResolvedValue({ deletedCount: 1 });

    const res = await request(app)
      .delete(`/api/v1/projects/${PROJECT_ID}`)
      .set('Authorization', `Bearer ${ownerToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Project.deleteOne).toHaveBeenCalledWith({ _id: PROJECT_ID });
  });
});
