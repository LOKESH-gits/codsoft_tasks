// Auth controller — LOKESH B / StudentSphere API
const authService = require('../services/authService');
const { success } = require('../utils/apiResponse');

async function register(req, res, next) {
  try {
    const result = await authService.register(req.body);
    return success(res, { statusCode: 201, message: 'Account created successfully', data: result });
  } catch (err) {
    next(err);
  }
}

async function login(req, res, next) {
  try {
    const result = await authService.login(req.body);
    return success(res, { statusCode: 200, message: 'Login successful', data: result });
  } catch (err) {
    next(err);
  }
}

async function me(req, res, next) {
  try {
    const user = await authService.getCurrentUser(req.user.id);
    return success(res, { message: 'Current user retrieved successfully', data: user });
  } catch (err) {
    next(err);
  }
}

module.exports = { register, login, me };
