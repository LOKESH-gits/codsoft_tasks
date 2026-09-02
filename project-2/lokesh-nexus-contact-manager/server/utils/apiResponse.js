/**
 * Small helpers to keep every API response in a consistent shape.
 *
 * Success: { success: true, message, data }
 * Error:   { success: false, message, errorCode }
 */

const sendSuccess = (res, { statusCode = 200, message = 'Success', data = null, pagination = null } = {}) => {
  const body = { success: true, message };
  if (data !== null) body.data = data;
  if (pagination !== null) body.pagination = pagination;
  return res.status(statusCode).json(body);
};

const sendError = (res, { statusCode = 500, message = 'Something went wrong', errorCode = 'SERVER_ERROR', errors = null } = {}) => {
  const body = { success: false, message, errorCode };
  if (errors !== null) body.errors = errors;
  return res.status(statusCode).json(body);
};

class ApiError extends Error {
  constructor(statusCode, message, errorCode = 'SERVER_ERROR', errors = null) {
    super(message);
    this.statusCode = statusCode;
    this.errorCode = errorCode;
    this.errors = errors;
  }
}

module.exports = { sendSuccess, sendError, ApiError };
