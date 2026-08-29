// Centralized error handling — LOKESH B / StudentSphere API
const { error: sendError, ApiError } = require('../utils/apiResponse');
const logger = require('../utils/logger');

function notFoundHandler(req, res, next) {
  const err = new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`, 'ROUTE_NOT_FOUND');
  next(err);
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';
  let code = err.code || 'INTERNAL_ERROR';
  let details = err.details || [];

  // Prisma unique constraint violation
  if (err.code === 'P2002') {
    statusCode = 409;
    code = 'DUPLICATE_RECORD';
    message = `A record with this ${Array.isArray(err.meta?.target) ? err.meta.target.join(', ') : 'value'} already exists`;
    details = [];
  }

  // Prisma record not found
  if (err.code === 'P2025') {
    statusCode = 404;
    code = 'RECORD_NOT_FOUND';
    message = 'The requested record was not found';
    details = [];
  }

  // Prisma foreign key constraint failure
  if (err.code === 'P2003') {
    statusCode = 400;
    code = 'INVALID_REFERENCE';
    message = 'Referenced record does not exist';
    details = [];
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    code = 'INVALID_TOKEN';
    message = 'Invalid authentication token';
  }
  if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    code = 'TOKEN_EXPIRED';
    message = 'Authentication token has expired';
  }

  logger.error(message, {
    statusCode,
    code,
    path: req.originalUrl,
    method: req.method,
    stack: process.env.NODE_ENV === 'production' ? undefined : err.stack,
  });

  return sendError(res, {
    statusCode,
    message: statusCode >= 500 && process.env.NODE_ENV === 'production' ? 'Internal server error' : message,
    code,
    details,
  });
}

module.exports = { notFoundHandler, errorHandler };
