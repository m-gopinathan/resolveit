import { describe, it, expect, beforeEach, vi } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';
import User from '../src/models/User.js';
import Project from '../src/models/Project.js';
import Issue from '../src/models/Issue.js';
import { signToken } from '../src/utils/jwt.js';

vi.mock('../src/models/User.js', () => ({
  default: {
    findById: vi.fn(),
  },
}));

vi.mock('../src/models/Project.js', () => ({
  default: {
    find: vi.fn(),
  },
}));

vi.mock('../src/models/Issue.js', () => ({
  default: {
    aggregate: vi.fn(),
    find: vi.fn(),
  },
}));

const USER_ID = '507f1f77bcf86cd799439011';
const PROJECT_ID = '507f1f77bcf86cd799439099';
const ISSUE_ID = '507f1f77bcf86cd7994390aa';

describe('Dashboard API', () => {
  let token;

  beforeEach(() => {
    vi.clearAllMocks();
    process.env.JWT_SECRET = 'test_jwt_secret_for_vitest';
    token = signToken({ sub: USER_ID, role: 'developer' });
    User.findById.mockResolvedValue({
      _id: USER_ID,
      name: 'Jane Dev',
      email: 'jane@example.com',
      role: 'developer',
    });
  });

  it('GET /api/v1/dashboard requires authentication', async () => {
    const res = await request(app).get('/api/v1/dashboard');
    expect(res.status).toBe(401);
  });

  it('GET /api/v1/dashboard returns zeroed stats when user has no projects', async () => {
    Project.find.mockReturnValue({
      select: vi.fn().mockReturnValue({
        sort: vi.fn().mockResolvedValue([]),
      }),
    });

    const res = await request(app)
      .get('/api/v1/dashboard')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.summary).toEqual({
      totalProjects: 0,
      totalIssues: 0,
      openIssues: 0,
      inProgressIssues: 0,
      resolvedIssues: 0,
    });
    expect(res.body.data.projectSummaries).toEqual([]);
    expect(res.body.data.recentIssues).toEqual([]);
  });

  it('GET /api/v1/dashboard returns aggregated metrics and distributions', async () => {
    Project.find.mockReturnValue({
      select: vi.fn().mockReturnValue({
        sort: vi.fn().mockResolvedValue([
          {
            _id: PROJECT_ID,
            name: 'ResolveIT Core',
            members: [USER_ID],
          },
        ]),
      }),
    });

    Issue.aggregate
      .mockResolvedValueOnce([
        { _id: 'open', count: 3 },
        { _id: 'in_progress', count: 2 },
        { _id: 'resolved', count: 1 },
      ])
      .mockResolvedValueOnce([
        { _id: 'high', count: 4 },
        { _id: 'medium', count: 2 },
      ])
      .mockResolvedValueOnce([
        {
          _id: PROJECT_ID,
          totalIssues: 6,
          openIssues: 3,
          resolvedIssues: 1,
        },
      ]);

    Issue.find.mockReturnValue({
      populate: vi.fn().mockReturnValue({
        populate: vi.fn().mockReturnValue({
          sort: vi.fn().mockReturnValue({
            limit: vi.fn().mockResolvedValue([
              {
                _id: ISSUE_ID,
                title: 'Fix auth token expiry',
                status: 'open',
                priority: 'high',
                project: { _id: PROJECT_ID, name: 'ResolveIT Core' },
                assignee: { name: 'Jane Dev' },
                updatedAt: new Date().toISOString(),
              },
            ]),
          }),
        }),
      }),
    });

    const res = await request(app)
      .get('/api/v1/dashboard')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.summary).toEqual({
      totalProjects: 1,
      totalIssues: 6,
      openIssues: 3,
      inProgressIssues: 2,
      resolvedIssues: 1,
    });
    expect(res.body.data.projectSummaries[0].totalIssues).toBe(6);
    expect(res.body.data.recentIssues).toHaveLength(1);
    expect(res.body.data.recentIssues[0].title).toBe('Fix auth token expiry');
  });
});
