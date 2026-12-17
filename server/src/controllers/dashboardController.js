import { getDashboardStats } from '../services/dashboardService.js';

/**
 * GET /api/v1/dashboard
 */
export const getDashboard = async (req, res, next) => {
  try {
    const stats = await getDashboardStats(req.user);
    res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (error) {
    next(error);
  }
};
