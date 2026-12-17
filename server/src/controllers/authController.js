import {
  getAuthenticatedUser,
  loginUser,
  registerUser,
} from '../services/authService.js';

/**
 * POST /api/v1/auth/register
 */
export const register = async (req, res, next) => {
  try {
    const result = await registerUser(req.body);
    res.status(201).json({
      success: true,
      message: 'Registration successful.',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/v1/auth/login
 */
export const login = async (req, res, next) => {
  try {
    const result = await loginUser(req.body);
    res.status(200).json({
      success: true,
      message: 'Login successful.',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/v1/auth/me
 */
export const me = async (req, res, next) => {
  try {
    const user = getAuthenticatedUser(req.user);
    res.status(200).json({
      success: true,
      data: { user },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/v1/auth/logout
 */
export const logout = (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'Logged out successfully.',
  });
};
