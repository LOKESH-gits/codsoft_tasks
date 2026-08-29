// Enrollment controller — LOKESH B / StudentSphere API
const enrollmentService = require('../services/enrollmentService');
const { success } = require('../utils/apiResponse');

async function list(req, res, next) {
  try {
    const { items, meta } = await enrollmentService.listEnrollments(req.query);
    return success(res, { message: 'Enrollments retrieved successfully', data: items, meta });
  } catch (err) {
    next(err);
  }
}

async function getById(req, res, next) {
  try {
    const enrollment = await enrollmentService.getEnrollmentById(req.params.id);
    return success(res, { message: 'Enrollment retrieved successfully', data: enrollment });
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    const enrollment = await enrollmentService.createEnrollment(req.body);
    return success(res, { statusCode: 201, message: 'Enrollment created successfully', data: enrollment });
  } catch (err) {
    next(err);
  }
}

async function update(req, res, next) {
  try {
    const enrollment = await enrollmentService.updateEnrollment(req.params.id, req.body);
    return success(res, { message: 'Enrollment updated successfully', data: enrollment });
  } catch (err) {
    next(err);
  }
}

async function patch(req, res, next) {
  try {
    const enrollment = await enrollmentService.updateEnrollment(req.params.id, req.body);
    return success(res, { message: 'Enrollment updated successfully', data: enrollment });
  } catch (err) {
    next(err);
  }
}

async function remove(req, res, next) {
  try {
    await enrollmentService.deleteEnrollment(req.params.id);
    return success(res, { message: 'Enrollment deleted successfully', data: null });
  } catch (err) {
    next(err);
  }
}

module.exports = { list, getById, create, update, patch, remove };
