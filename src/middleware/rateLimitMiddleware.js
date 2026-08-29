// Rate limiting — LOKESH B / StudentSphere API
const rateLimit = require('express-rate-limit');
const env = require('../config/environment');

const apiLimiter = rateLimit({
  windowMs: env.rateLimitWindowMs,
  max: env.rateLimitMax,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests, please try again later',
    error: { code: 'RATE_LIMIT_EXCEEDED', details: [] },
  },
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many authentication attempts, please try again later',
    error: { code: 'AUTH_RATE_LIMIT_EXCEEDED', details: [] },
  },
});

module.exports = { apiLimiter, authLimiter };
