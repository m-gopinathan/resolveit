import { describe, it, expect, beforeEach, vi } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';
import User from '../src/models/User.js';
import Project from '../src/models/Project.js';
import Issue from '../src/models/Issue.js';
import { signToken } from '../src/utils/jwt.js';

vi.mock('../src/models/Comment.js', () => ({
  default: {
    deleteMany: vi.fn().mockResolvedValue({ deletedCount: 0 }),
  },
}));

vi.mock('../src/models/ActivityLog.js', () => ({
  default: {
    create: vi.fn().mockResolvedValue({ _id: '507f1f77bcf86cd7994390bb' }),
  },
}));

vi.mock('../src/models/Notification.js', () => ({
  default: {
    insertMany: vi.fn().mockResolvedValue([]),
    deleteMany: vi.fn().mockResolvedValue({ deletedCount: 0 }),
  },
}));

vi.mock('../src/models/User.js', () => ({
  default: {
    findById: vi.fn(),
  },
}));

vi.mock('../src/models/Project.js', () => ({
  default: {
    findById: vi.fn(),
    find: vi.fn(),
  },
}));

vi.mock('../src/models/Issue.js', () => ({
  default: {
    create: vi.fn(),
    find: vi.fn(),
    findById: vi.fn(),
    countDocuments: vi.fn(),
    deleteOne: vi.fn(),
  },
}));

const OWNER_ID = '507f1f77bcf86cd799439011';
const MEMBER_ID = '507f1f77bcf86cd799439022';
const OUTSIDER_ID = '507f1f77bcf86cd799439033';
const PROJECT_ID = '507f1f77bcf86cd799439099';
const ISSUE_ID = '507f1f77bcf86cd7994390aa';

const makeUser = (id, name, email, role = 'developer') => ({
  _id: id,
  name,
  email,
  role,
  avatar: '',
});

const mockIssuePopulate = (resolvedValue) => ({
  populate: vi.fn().mockReturnValue({
    populate: vi.fn().mockReturnValue({
      populate: vi.fn().mockResolvedValue(resolvedValue),
    }),
  }),
});

describe('Issues API', () => {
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

  it('POST /api/v1/issues creates an issue in an accessible project', async () => {
    const owner = makeUser(OWNER_ID, 'Owner', 'owner@example.com');
    const member = makeUser(MEMBER_ID, 'Member', 'member@example.com');
    User.findById.mockResolvedValue(owner);

    const project = {
      _id: PROJECT_ID,
      name: 'Core App',
      owner: OWNER_ID,
      members: [OWNER_ID, MEMBER_ID],
    };
    Project.findById.mockResolvedValue(project);

    Issue.create.mockResolvedValue({ _id: ISSUE_ID });
    Issue.findById.mockReturnValue(
      mockIssuePopulate({
        _id: ISSUE_ID,
        title: 'Login button misaligned',
        description: 'Occurs on mobile viewport',
        project,
        reporter: owner,
        assignee: member,
        status: 'open',
        priority: 'high',
        type: 'bug',
        dueDate: null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      })
    );

    const res = await request(app)
      .post('/api/v1/issues')
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({
        title: 'Login button misaligned',
        description: 'Occurs on mobile viewport',
        project: PROJECT_ID,
        assignee: MEMBER_ID,
        priority: 'high',
        type: 'bug',
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.issue.title).toBe('Login button misaligned');
    expect(res.body.data.issue.priority).toBe('high');
  });

  it('POST /api/v1/issues rejects assigning a non-member with 400', async () => {
    const owner = makeUser(OWNER_ID, 'Owner', 'owner@example.com');
    User.findById.mockResolvedValue(owner);
    Project.findById.mockResolvedValue({
      _id: PROJECT_ID,
      owner: OWNER_ID,
      members: [OWNER_ID],
    });

    const res = await request(app)
      .post('/api/v1/issues')
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({
        title: 'Unauthorized assignee test',
        project: PROJECT_ID,
        assignee: OUTSIDER_ID,
      });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('GET /api/v1/issues returns paginated issues with filters', async () => {
    const member = makeUser(MEMBER_ID, 'Member', 'member@example.com');
    User.findById.mockResolvedValue(member);

    Project.find.mockReturnValue({
      select: vi.fn().mockResolvedValue([{ _id: PROJECT_ID }]),
    });

    const issueDoc = {
      _id: ISSUE_ID,
      title: 'Fix pagination',
      description: '',
      project: { _id: PROJECT_ID, name: 'Core App', owner: OWNER_ID },
      reporter: member,
      assignee: null,
      status: 'open',
      priority: 'medium',
      type: 'task',
      dueDate: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const queryChain = {
      populate: vi.fn().mockReturnThis(),
      sort: vi.fn().mockReturnThis(),
      skip: vi.fn().mockReturnThis(),
      limit: vi.fn().mockResolvedValue([issueDoc]),
    };

    Issue.find.mockReturnValue(queryChain);
    Issue.countDocuments.mockResolvedValue(1);

    const res = await request(app)
      .get('/api/v1/issues?status=open&page=1&limit=10')
      .set('Authorization', `Bearer ${memberToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.issues).toHaveLength(1);
    expect(res.body.data.pagination).toEqual({
      page: 1,
      limit: 10,
      total: 1,
      totalPages: 1,
    });
  });

  it('GET /api/v1/issues/:id blocks non-members with 403', async () => {
    const outsider = makeUser(OUTSIDER_ID, 'Outsider', 'outsider@example.com');
    User.findById.mockResolvedValue(outsider);

    Issue.findById.mockReturnValue(
      mockIssuePopulate({
        _id: ISSUE_ID,
        title: 'Secret bug',
        project: { _id: PROJECT_ID, name: 'Core App', owner: OWNER_ID, members: [OWNER_ID] },
        reporter: makeUser(OWNER_ID, 'Owner', 'owner@example.com'),
        assignee: null,
      })
    );

    const res = await request(app)
      .get(`/api/v1/issues/${ISSUE_ID}`)
      .set('Authorization', `Bearer ${outsiderToken}`);

    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
  });

  it('PATCH /api/v1/issues/:id updates status and priority for project member', async () => {
    const member = makeUser(MEMBER_ID, 'Member', 'member@example.com');
    User.findById.mockResolvedValue(member);

    const issueDoc = {
      _id: ISSUE_ID,
      title: 'API timeout',
      description: '',
      project: { _id: PROJECT_ID, name: 'Core App', owner: OWNER_ID, members: [OWNER_ID, MEMBER_ID] },
      reporter: makeUser(OWNER_ID, 'Owner', 'owner@example.com'),
      assignee: member,
      status: 'open',
      priority: 'medium',
      type: 'bug',
      save: vi.fn().mockResolvedValue(true),
    };

    const updatedDoc = { ...issueDoc, status: 'in_progress', priority: 'critical' };

    Issue.findById
      .mockReturnValueOnce(mockIssuePopulate(issueDoc))
      .mockReturnValueOnce(mockIssuePopulate(updatedDoc));

    const res = await request(app)
      .patch(`/api/v1/issues/${ISSUE_ID}`)
      .set('Authorization', `Bearer ${memberToken}`)
      .send({ status: 'in_progress', priority: 'critical' });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(issueDoc.save).toHaveBeenCalled();
    expect(res.body.data.issue.status).toBe('in_progress');
    expect(res.body.data.issue.priority).toBe('critical');
  });

  it('DELETE /api/v1/issues/:id blocks non-reporter non-owner member with 403', async () => {
    const member = makeUser(MEMBER_ID, 'Member', 'member@example.com');
    User.findById.mockResolvedValue(member);

    Issue.findById.mockReturnValue(
      mockIssuePopulate({
        _id: ISSUE_ID,
        title: 'Protected issue',
        project: { _id: PROJECT_ID, name: 'Core App', owner: OWNER_ID, members: [OWNER_ID, MEMBER_ID] },
        reporter: makeUser(OWNER_ID, 'Owner', 'owner@example.com'),
      })
    );

    const res = await request(app)
      .delete(`/api/v1/issues/${ISSUE_ID}`)
      .set('Authorization', `Bearer ${memberToken}`);

    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
  });
});
