import { describe, it, expect, beforeEach, vi } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';
import User from '../src/models/User.js';
import Notification from '../src/models/Notification.js';
import { signToken } from '../src/utils/jwt.js';

vi.mock('../src/models/User.js', () => ({
  default: {
    findById: vi.fn(),
  },
}));

vi.mock('../src/models/Notification.js', () => ({
  default: {
    find: vi.fn(),
    findById: vi.fn(),
    countDocuments: vi.fn(),
    updateMany: vi.fn(),
    insertMany: vi.fn(),
  },
}));

const USER_ID = '507f1f77bcf86cd799439011';
const OTHER_USER_ID = '507f1f77bcf86cd799439022';
const NOTIF_ID = '507f1f77bcf86cd7994390ee';
const ISSUE_ID = '507f1f77bcf86cd7994390aa';

describe('Notifications API', () => {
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

  it('GET /api/v1/notifications returns notifications and unreadCount', async () => {
    Notification.find.mockReturnValue({
      populate: vi.fn().mockReturnValue({
        sort: vi.fn().mockReturnValue({
          skip: vi.fn().mockReturnValue({
            limit: vi.fn().mockResolvedValue([
              {
                _id: NOTIF_ID,
                recipient: USER_ID,
                message: 'Owner assigned you to "Fix bug"',
                type: 'issue_assigned',
                relatedIssue: { _id: ISSUE_ID, title: 'Fix bug' },
                isRead: false,
                createdAt: new Date().toISOString(),
              },
            ]),
          }),
        }),
      }),
    });
    Notification.countDocuments.mockResolvedValueOnce(1).mockResolvedValueOnce(1);

    const res = await request(app)
      .get('/api/v1/notifications')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.unreadCount).toBe(1);
    expect(res.body.data.notifications).toHaveLength(1);
  });

  it('GET /api/v1/notifications/unread-count returns unread count', async () => {
    Notification.countDocuments.mockResolvedValue(3);

    const res = await request(app)
      .get('/api/v1/notifications/unread-count')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data.unreadCount).toBe(3);
  });

  it('PATCH /api/v1/notifications/:id/read blocks updating another user notification with 403', async () => {
    Notification.findById.mockReturnValue({
      populate: vi.fn().mockResolvedValue({
        _id: NOTIF_ID,
        recipient: OTHER_USER_ID,
        isRead: false,
      }),
    });

    const res = await request(app)
      .patch(`/api/v1/notifications/${NOTIF_ID}/read`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
  });

  it('PATCH /api/v1/notifications/:id/read marks owned notification as read', async () => {
    const doc = {
      _id: NOTIF_ID,
      recipient: USER_ID,
      message: 'Status updated',
      type: 'issue_status_updated',
      relatedIssue: { _id: ISSUE_ID, title: 'Fix bug' },
      isRead: false,
      createdAt: new Date().toISOString(),
      save: vi.fn().mockResolvedValue(true),
    };

    Notification.findById.mockReturnValue({
      populate: vi.fn().mockResolvedValue(doc),
    });

    const res = await request(app)
      .patch(`/api/v1/notifications/${NOTIF_ID}/read`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(doc.save).toHaveBeenCalled();
    expect(res.body.data.notification.isRead).toBe(true);
  });

  it('PATCH /api/v1/notifications/read-all marks all unread notifications as read', async () => {
    Notification.updateMany.mockResolvedValue({ modifiedCount: 2 });

    const res = await request(app)
      .patch('/api/v1/notifications/read-all')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Notification.updateMany).toHaveBeenCalled();
  });
});
