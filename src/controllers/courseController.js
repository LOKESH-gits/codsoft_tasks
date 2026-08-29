// Course controller — LOKESH B / StudentSphere API
const courseService = require('../services/courseService');
const { success } = require('../utils/apiResponse');

async function list(req, res, next) {
  try {
    const { items, meta } = await courseService.listCourses(req.query);
    return success(res, { message: 'Courses retrieved successfully', data: items, meta });
  } catch (err) {
    next(err);
  }
}

async function getById(req, res, next) {
  try {
    const course = await courseService.getCourseById(req.params.id);
    return success(res, { message: 'Course retrieved successfully', data: course });
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    const course = await courseService.createCourse(req.body);
    return success(res, { statusCode: 201, message: 'Course created successfully', data: course });
  } catch (err) {
    next(err);
  }
}

async function update(req, res, next) {
  try {
    const course = await courseService.updateCourse(req.params.id, req.body);
    return success(res, { message: 'Course updated successfully', data: course });
  } catch (err) {
    next(err);
  }
}

async function patch(req, res, next) {
  try {
    const course = await courseService.updateCourse(req.params.id, req.body);
    return success(res, { message: 'Course updated successfully', data: course });
  } catch (err) {
    next(err);
  }
}

async function remove(req, res, next) {
  try {
    await courseService.deleteCourse(req.params.id);
    return success(res, { message: 'Course deleted successfully', data: null });
  } catch (err) {
    next(err);
  }
}

module.exports = { list, getById, create, update, patch, remove };
