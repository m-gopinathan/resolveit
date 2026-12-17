import { listActivity } from '../services/activityService.js';

/**
 * GET /api/v1/activity
 */
export const list = async (req, res, next) => {
  try {
    const result = await listActivity(req.user, req.query);
    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};
