const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { ApiError } = require('../utils/apiResponse');

/**
 * protect()
 * - Extracts the Bearer token from the Authorization header
 * - Verifies the JWT
 * - Loads the corresponding user and attaches it to req.user
 * - Rejects missing, invalid, or expired tokens with a 401
 */
const protect = async (req, _res, next) => {
  try {
    const authHeader = req.headers.authorization || '';
    const [scheme, token] = authHeader.split(' ');

    if (scheme !== 'Bearer' || !token) {
      throw new ApiError(401, 'Not authorized. No token provided.', 'NO_TOKEN');
    }

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      if (err.name === 'TokenExpiredError') {
        throw new ApiError(401, 'Session expired. Please log in again.', 'TOKEN_EXPIRED');
      }
      throw new ApiError(401, 'Not authorized. Invalid token.', 'INVALID_TOKEN');
    }

    const user = await User.findById(decoded.sub);
    if (!user) {
      throw new ApiError(401, 'Not authorized. User no longer exists.', 'USER_NOT_FOUND');
    }

    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
};

module.exports = { protect };
