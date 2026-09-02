const jwt = require('jsonwebtoken');

/**
 * Signs a JWT for the given user id.
 * @param {string} userId
 * @returns {string} signed JWT
 */
const generateToken = (userId) => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET is not configured');
  }
  return jwt.sign({ sub: userId }, secret, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

module.exports = generateToken;
