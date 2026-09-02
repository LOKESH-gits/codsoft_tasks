// Zod-based request validation — LOKESH B / StudentSphere API
const { ApiError } = require('../utils/apiResponse');

function validateBody(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      }));
      return next(new ApiError(422, 'Validation failed', 'VALIDATION_ERROR', details));
    }
    req.body = result.data;
    next();
  };
}

function validateQuery(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.query);
    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      }));
      return next(new ApiError(422, 'Invalid query parameters', 'VALIDATION_ERROR', details));
    }
    req.query = result.data;
    next();
  };
}

module.exports = { validateBody, validateQuery };
