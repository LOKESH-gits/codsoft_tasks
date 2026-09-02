const { ApiError } = require('../utils/apiResponse');

/**
 * 404 handler for any route that doesn't match a defined endpoint.
 */
const notFound = (req, _res, next) => {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`, 'ROUTE_NOT_FOUND'));
};

/**
 * Centralized error handler. Converts known error shapes (Mongoose, JWT,
 * ApiError) into the standard API error response and never leaks stack
 * traces or internals in production.
 */
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, _next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';
  let errorCode = err.errorCode || 'SERVER_ERROR';
  let errors = err.errors || null;

  // Mongoose validation errors
  if (err.name === 'ValidationError' && err.errors) {
    statusCode = 422;
    message = 'Validation failed';
    errorCode = 'VALIDATION_ERROR';
    errors = Object.values(err.errors).map((e) => ({ field: e.path, message: e.message }));
  }

  // Mongoose CastError (bad ObjectId)
  if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid value for field '${err.path}'`;
    errorCode = 'INVALID_ID';
  }

  // Mongo duplicate key error
  if (err.code === 11000) {
    statusCode = 409;
    message = 'A record with these unique details already exists.';
    errorCode = 'DUPLICATE_KEY';
  }

  if (process.env.NODE_ENV !== 'production') {
    console.error('[error]', err);
  } else if (statusCode >= 500) {
    console.error('[error]', message);
  }

  const body = { success: false, message, errorCode };
  if (errors) body.errors = errors;
  if (process.env.NODE_ENV !== 'production' && statusCode >= 500) {
    body.stack = err.stack;
  }

  res.status(statusCode).json(body);
};

module.exports = { notFound, errorHandler };
