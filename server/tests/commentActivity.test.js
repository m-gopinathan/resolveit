import { describe, it, expect, beforeEach, vi } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';
import User from '../src/models/User.js';
import Issue from '../src/models/Issue.js';
import Comment from '../src/models/Comment.js';
import ActivityLog from '../src/models/ActivityLog.js';
import { signToken } from '../src/utils/jwt.js';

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
    findById: vi.fn(),
    find: vi.fn(),
  },
}));

vi.mock('../src/models/Comment.js', () => ({
  default: {
    create: vi.fn(),
    find: vi.fn(),
    findById: vi.fn(),
    deleteOne: vi.fn(),
  },
}));

vi.mock('../src/models/ActivityLog.js', () => ({
  default: {
    create: vi.fn(),
    find: vi.fn(),
    countDocuments: vi.fn(),
  },
}));

vi.mock('../src/models/Notification.js', () => ({
  default: {
    insertMany: vi.fn().mockResolvedValue([]),
  },
}));

const OWNER_ID = '507f1f77bcf86cd799439011';
const MEMBER_ID = '507f1f77bcf86cd799439022';
const OUTSIDER_ID = '507f1f77bcf86cd799439033';
const PROJECT_ID = '507f1f77bcf86cd799439099';
const ISSUE_ID = '507f1f77bcf86cd7994390aa';
const COMMENT_ID = '507f1f77bcf86cd7994390cc';

const makeUser = (id, name, email, role = 'developer') => ({
  _id: id,
  name,
  email,
  role,
  avatar: '',
});

describe('Comments & Activity API', () => {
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

  it('POST /api/v1/issues/:issueId/comments creates a comment and records activity', async () => {
    const member = makeUser(MEMBER_ID, 'Member', 'member@example.com');
    User.findById.mockResolvedValue(member);

    Issue.findById.mockReturnValue({
      populate: vi.fn().mockResolvedValue({
        _id: ISSUE_ID,
        title: 'Fix chart layout',
        project: { _id: PROJECT_ID, owner: OWNER_ID, members: [OWNER_ID, MEMBER_ID] },
      }),
    });

    Comment.create.mockResolvedValue({ _id: COMMENT_ID });
    ActivityLog.create.mockResolvedValue({ _id: '507f1f77bcf86cd7994390dd' });
    Comment.findById.mockReturnValue({
      populate: vi.fn().mockResolvedValue({
        _id: COMMENT_ID,
        issue: ISSUE_ID,
        content: 'Investigating this now.',
        author: member,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }),
    });

    const res = await request(app)
      .post(`/api/v1/issues/${ISSUE_ID}/comments`)
      .set('Authorization', `Bearer ${memberToken}`)
      .send({ content: 'Investigating this now.' });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.comment.content).toBe('Investigating this now.');
    expect(ActivityLog.create).toHaveBeenCalledWith(
      expect.objectContaining({ action: 'comment_added', entityType: 'issue', entityId: ISSUE_ID })
    );
  });

  it('POST /api/v1/issues/:issueId/comments rejects non-members with 403', async () => {
    User.findById.mockResolvedValue(makeUser(OUTSIDER_ID, 'Outsider', 'outsider@example.com'));

    Issue.findById.mockReturnValue({
      populate: vi.fn().mockResolvedValue({
        _id: ISSUE_ID,
        title: 'Private issue',
        project: { _id: PROJECT_ID, owner: OWNER_ID, members: [OWNER_ID] },
      }),
    });

    const res = await request(app)
      .post(`/api/v1/issues/${ISSUE_ID}/comments`)
      .set('Authorization', `Bearer ${outsiderToken}`)
      .send({ content: 'Sneaky comment' });

    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
  });

  it('DELETE /api/v1/issues/:issueId/comments/:commentId allows author to delete', async () => {
    const member = makeUser(MEMBER_ID, 'Member', 'member@example.com');
    User.findById.mockResolvedValue(member);

    Issue.findById.mockReturnValue({
      populate: vi.fn().mockResolvedValue({
        _id: ISSUE_ID,
        project: { _id: PROJECT_ID, owner: OWNER_ID, members: [OWNER_ID, MEMBER_ID] },
      }),
    });

    Comment.findById.mockResolvedValue({
      _id: COMMENT_ID,
      issue: ISSUE_ID,
      author: MEMBER_ID,
    });
    Comment.deleteOne.mockResolvedValue({ deletedCount: 1 });

    const res = await request(app)
      .delete(`/api/v1/issues/${ISSUE_ID}/comments/${COMMENT_ID}`)
      .set('Authorization', `Bearer ${memberToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Comment.deleteOne).toHaveBeenCalledWith({ _id: COMMENT_ID });
  });

  it('GET /api/v1/activity returns issue activity timeline for project member', async () => {
    const owner = makeUser(OWNER_ID, 'Owner', 'owner@example.com');
    User.findById.mockResolvedValue(owner);

    Issue.findById.mockReturnValue({
      populate: vi.fn().mockResolvedValue({
        _id: ISSUE_ID,
        project: { _id: PROJECT_ID, owner: OWNER_ID, members: [OWNER_ID] },
      }),
    });

    ActivityLog.find.mockReturnValue({
      populate: vi.fn().mockReturnValue({
        sort: vi.fn().mockReturnValue({
          skip: vi.fn().mockReturnValue({
            limit: vi.fn().mockResolvedValue([
              {
                _id: '507f1f77bcf86cd7994390dd',
                actor: owner,
                action: 'issue_status_changed',
                entityType: 'issue',
                entityId: ISSUE_ID,
                metadata: { from: 'open', to: 'in_progress' },
                createdAt: new Date().toISOString(),
              },
            ]),
          }),
        }),
      }),
    });
    ActivityLog.countDocuments.mockResolvedValue(1);

    const res = await request(app)
      .get(`/api/v1/activity?entityType=issue&entityId=${ISSUE_ID}`)
      .set('Authorization', `Bearer ${ownerToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.activities).toHaveLength(1);
    expect(res.body.data.activities[0].action).toBe('issue_status_changed');
  });
});
