// Standard API response envelope — LOKESH B / StudentSphere API

function success(res, { statusCode = 200, message = 'Success', data = null, meta = null }) {
  const body = { success: true, message, data };
  if (meta) body.meta = meta;
  return res.status(statusCode).json(body);
}

function error(res, { statusCode = 500, message = 'Something went wrong', code = 'INTERNAL_ERROR', details = [] }) {
  return res.status(statusCode).json({
    success: false,
    message,
    error: { code, details },
  });
}

class ApiError extends Error {
  constructor(statusCode, message, code = 'ERROR', details = []) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

module.exports = { success, error, ApiError };
