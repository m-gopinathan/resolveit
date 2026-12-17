import { listUsers } from '../services/userService.js';

/**
 * GET /api/v1/users
 */
export const getUsers = async (req, res, next) => {
  try {
    const users = await listUsers({ search: req.query.search || '' });
    res.status(200).json({
      success: true,
      data: { users },
    });
  } catch (error) {
    next(error);
  }
};
