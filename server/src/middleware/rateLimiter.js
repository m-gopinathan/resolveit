import { rateLimit } from 'express-rate-limit';
import { env } from '../config/env.js';

/**
 * Limits repeated authentication requests to mitigate brute-force attacks.
 */
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => env.nodeEnv === 'test',
  message: {
    success: false,
    message: 'Too many authentication attempts. Please try again later.',
  },
});
