import { describe, it, expect, beforeEach, vi } from 'vitest';
import request from 'supertest';
import bcrypt from 'bcrypt';
import app from '../src/app.js';
import User from '../src/models/User.js';

vi.mock('../src/models/User.js', () => ({
  default: {
    findOne: vi.fn(),
    create: vi.fn(),
    findById: vi.fn(),
  },
}));

describe('Auth API', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.JWT_SECRET = 'test_jwt_secret_for_vitest';
  });

  describe('POST /api/v1/auth/register', () => {
    it('registers a new developer user and returns a JWT without passwordHash', async () => {
      User.findOne.mockResolvedValue(null);
      User.create.mockImplementation(async (data) => ({
        _id: '507f1f77bcf86cd799439011',
        name: data.name,
        email: data.email,
        passwordHash: data.passwordHash,
        role: data.role,
        avatar: '',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }));

      const res = await request(app).post('/api/v1/auth/register').send({
        name: 'Jane Developer',
        email: 'jane@example.com',
        password: 'Password123!',
        role: 'admin', // should be ignored to prevent mass assignment
      });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.token).toBeTypeOf('string');
      expect(res.body.data.user.email).toBe('jane@example.com');
      expect(res.body.data.user.role).toBe('developer');
      expect(res.body.data.user).not.toHaveProperty('passwordHash');
    });

    it('rejects duplicate email with 409', async () => {
      User.findOne.mockResolvedValue({ _id: '507f1f77bcf86cd799439011' });

      const res = await request(app).post('/api/v1/auth/register').send({
        name: 'Jane Developer',
        email: 'jane@example.com',
        password: 'Password123!',
      });

      expect(res.status).toBe(409);
      expect(res.body.success).toBe(false);
    });

    it('rejects invalid input with 400', async () => {
      const res = await request(app).post('/api/v1/auth/register').send({
        name: 'A',
        email: 'not-an-email',
        password: '123',
      });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.errors.length).toBeGreaterThan(0);
    });
  });

  describe('POST /api/v1/auth/login', () => {
    it('logs in with valid credentials and returns JWT', async () => {
      const passwordHash = await bcrypt.hash('Password123!', 10);
      const mockUser = {
        _id: '507f1f77bcf86cd799439011',
        name: 'Jane Developer',
        email: 'jane@example.com',
        passwordHash,
        role: 'developer',
        avatar: '',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      User.findOne.mockReturnValue({
        select: vi.fn().mockResolvedValue(mockUser),
      });

      const res = await request(app).post('/api/v1/auth/login').send({
        email: 'jane@example.com',
        password: 'Password123!',
      });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.token).toBeTypeOf('string');
      expect(res.body.data.user.email).toBe('jane@example.com');
      expect(res.body.data.user).not.toHaveProperty('passwordHash');
    });

    it('rejects invalid password with 401', async () => {
      const passwordHash = await bcrypt.hash('Password123!', 10);
      User.findOne.mockReturnValue({
        select: vi.fn().mockResolvedValue({
          _id: '507f1f77bcf86cd799439011',
          email: 'jane@example.com',
          passwordHash,
          role: 'developer',
        }),
      });

      const res = await request(app).post('/api/v1/auth/login').send({
        email: 'jane@example.com',
        password: 'WrongPassword!',
      });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });
  });

  describe('GET /api/v1/auth/me', () => {
    it('returns 401 when no token is provided', async () => {
      const res = await request(app).get('/api/v1/auth/me');
      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('returns 401 when token is invalid', async () => {
      const res = await request(app)
        .get('/api/v1/auth/me')
        .set('Authorization', 'Bearer invalid.token.value');
      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('returns authenticated user when valid JWT is provided', async () => {
      User.findOne.mockResolvedValue(null);
      User.create.mockResolvedValue({
        _id: '507f1f77bcf86cd799439011',
        name: 'Jane Developer',
        email: 'jane@example.com',
        role: 'developer',
        avatar: '',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });

      const registerRes = await request(app).post('/api/v1/auth/register').send({
        name: 'Jane Developer',
        email: 'jane@example.com',
        password: 'Password123!',
      });

      const token = registerRes.body.data.token;
      User.findById.mockResolvedValue({
        _id: '507f1f77bcf86cd799439011',
        name: 'Jane Developer',
        email: 'jane@example.com',
        role: 'developer',
        avatar: '',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });

      const meRes = await request(app)
        .get('/api/v1/auth/me')
        .set('Authorization', `Bearer ${token}`);

      expect(meRes.status).toBe(200);
      expect(meRes.body.success).toBe(true);
      expect(meRes.body.data.user.email).toBe('jane@example.com');
    });
  });
});
