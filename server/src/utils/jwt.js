import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

const getJwtSecret = () => {
  if (!env.jwtSecret) {
    throw new Error('JWT_SECRET environment variable is not configured');
  }
  return env.jwtSecret;
};

/**
 * Signs a JWT access token for an authenticated user.
 */
export const signToken = (payload) => {
  return jwt.sign(payload, getJwtSecret(), {
    expiresIn: env.jwtExpiresIn || '7d',
  });
};

/**
 * Verifies a JWT access token and returns its decoded payload.
 */
export const verifyToken = (token) => {
  return jwt.verify(token, getJwtSecret());
};
