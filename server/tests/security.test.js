import { describe, it, expect, beforeEach, vi } from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import app from '../src/app.js';
import User from '../src/models/User.js';
import { authorize } from '../src/middleware/authMiddleware.js';
import { signToken } from '../src/utils/jwt.js';

vi.mock('../src/models/User.js', () => ({
  default: {
    findById: vi.fn(),
  },
}));

const USER_ID = '507f1f77bcf86cd799439011';
const ISSUE_ID = '507f1f77bcf86cd7994390aa';

describe('Security, Authorization & Edge Cases', () => {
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

  it('sets security headers and omits X-Powered-By', async () => {
    const res = await request(app).get('/api/v1/health');

    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-frame-options']).toBe('DENY');
    expect(res.headers['referrer-policy']).toBe('no-referrer');
    expect(res.headers['x-powered-by']).toBeUndefined();
  });

  it('returns 400 on malformed JSON body', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .set('Content-Type', 'application/json')
      .send('{"email": "bad-json"');

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toBe('Malformed JSON request body.');
  });

  it('returns 401 on expired JWT token', async () => {
    const expiredToken = jwt.sign({ sub: USER_ID, role: 'developer' }, process.env.JWT_SECRET, {
      expiresIn: -10,
    });

    const res = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${expiredToken}`);

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('returns 400 for invalid ObjectId on /projects/:id and /issues/:id', async () => {
    const projectRes = await request(app)
      .get('/api/v1/projects/not-a-valid-objectid')
      .set('Authorization', `Bearer ${token}`);

    expect(projectRes.status).toBe(400);
    expect(projectRes.body.message).toContain('Invalid project ID');

    const issueRes = await request(app)
      .get('/api/v1/issues/not-a-valid-objectid')
      .set('Authorization', `Bearer ${token}`);

    expect(issueRes.status).toBe(400);
    expect(issueRes.body.message).toContain('Invalid issue ID');
  });

  it('returns 400 when posting an empty comment', async () => {
    const res = await request(app)
      .post(`/api/v1/issues/${ISSUE_ID}/comments`)
      .set('Authorization', `Bearer ${token}`)
      .send({ content: '   ' });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('authorize middleware blocks non-admin roles with 403 and allows admin', () => {
    const guard = authorize('admin');
    const nextDev = vi.fn();
    guard({ user: { role: 'developer' } }, {}, nextDev);
    expect(nextDev).toHaveBeenCalledWith(expect.objectContaining({ statusCode: 403 }));

    const nextAdmin = vi.fn();
    guard({ user: { role: 'admin' } }, {}, nextAdmin);
    expect(nextAdmin).toHaveBeenCalledWith();
  });
});
