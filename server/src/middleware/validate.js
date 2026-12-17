import { AppError } from '../utils/AppError.js';

/**
 * Validates req.body against a Zod schema and replaces req.body with parsed data.
 */
export const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);

  if (!result.success) {
    const errors = result.error.issues.map((issue) => ({
      field: issue.path.join('.'),
      message: issue.message,
    }));

    return res.status(400).json({
      success: false,
      message: errors[0]?.message || 'Validation failed',
      errors,
    });
  }

  req.body = result.data;
  return next();
};

export const requireBody = (req, _res, next) => {
  if (!req.body || typeof req.body !== 'object') {
    return next(new AppError('Request body must be a JSON object', 400));
  }
  return next();
};
