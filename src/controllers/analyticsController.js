// Analytics controller — LOKESH B / StudentSphere API
const analyticsService = require('../services/analyticsService');
const { success } = require('../utils/apiResponse');

async function overview(req, res, next) {
  try {
    const data = await analyticsService.getOverview();
    return success(res, { message: 'Analytics overview retrieved successfully', data });
  } catch (err) {
    next(err);
  }
}

async function students(req, res, next) {
  try {
    const data = await analyticsService.getStudentAnalytics();
    return success(res, { message: 'Student analytics retrieved successfully', data });
  } catch (err) {
    next(err);
  }
}

async function courses(req, res, next) {
  try {
    const data = await analyticsService.getCourseAnalytics();
    return success(res, { message: 'Course analytics retrieved successfully', data });
  } catch (err) {
    next(err);
  }
}

async function enrollments(req, res, next) {
  try {
    const data = await analyticsService.getEnrollmentAnalytics();
    return success(res, { message: 'Enrollment analytics retrieved successfully', data });
  } catch (err) {
    next(err);
  }
}

module.exports = { overview, students, courses, enrollments };
