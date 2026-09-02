const User = require('../models/User');
const generateToken = require('../utils/generateToken');
const { sendSuccess, ApiError } = require('../utils/apiResponse');

/**
 * @desc Register a new user
 * @route POST /api/auth/register
 * @access Public
 */
const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      throw new ApiError(409, 'An account with this email already exists.', 'EMAIL_IN_USE');
    }

    const user = await User.create({ name, email, password });
    const token = generateToken(user._id.toString());

    return sendSuccess(res, {
      statusCode: 201,
      message: 'Account created successfully',
      data: { user, token },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc Authenticate a user and return a JWT
 * @route POST /api/auth/login
 * @access Public
 */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user) {
      throw new ApiError(401, 'Invalid email or password.', 'INVALID_CREDENTIALS');
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      throw new ApiError(401, 'Invalid email or password.', 'INVALID_CREDENTIALS');
    }

    const token = generateToken(user._id.toString());
    const safeUser = user.toJSON();

    return sendSuccess(res, {
      statusCode: 200,
      message: 'Logged in successfully',
      data: { user: safeUser, token },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc Get the currently authenticated user's profile
 * @route GET /api/auth/me
 * @access Private
 */
const getMe = async (req, res, next) => {
  try {
    return sendSuccess(res, {
      statusCode: 200,
      message: 'Current user retrieved successfully',
      data: { user: req.user },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc Log out the current user.
 * JWTs are stateless, so logout is handled client-side by discarding the
 * token. This endpoint exists for a consistent, documented API surface and
 * confirms the action to the client.
 * @route POST /api/auth/logout
 * @access Private
 */
const logout = async (_req, res, next) => {
  try {
    return sendSuccess(res, { statusCode: 200, message: 'Logged out successfully', data: null });
  } catch (err) {
    next(err);
  }
};

module.exports = { register, login, getMe, logout };
