// Student controller — LOKESH B / StudentSphere API
const studentService = require('../services/studentService');
const { success } = require('../utils/apiResponse');

async function list(req, res, next) {
  try {
    const { items, meta } = await studentService.listStudents(req.query);
    return success(res, { message: 'Students retrieved successfully', data: items, meta });
  } catch (err) {
    next(err);
  }
}

async function getById(req, res, next) {
  try {
    const student = await studentService.getStudentById(req.params.id);
    return success(res, { message: 'Student retrieved successfully', data: student });
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    const student = await studentService.createStudent(req.body);
    return success(res, { statusCode: 201, message: 'Student created successfully', data: student });
  } catch (err) {
    next(err);
  }
}

async function update(req, res, next) {
  try {
    const student = await studentService.updateStudent(req.params.id, req.body);
    return success(res, { message: 'Student updated successfully', data: student });
  } catch (err) {
    next(err);
  }
}

async function patch(req, res, next) {
  try {
    const student = await studentService.updateStudent(req.params.id, req.body);
    return success(res, { message: 'Student updated successfully', data: student });
  } catch (err) {
    next(err);
  }
}

async function remove(req, res, next) {
  try {
    await studentService.deleteStudent(req.params.id);
    return success(res, { statusCode: 200, message: 'Student deleted successfully', data: null });
  } catch (err) {
    next(err);
  }
}

module.exports = { list, getById, create, update, patch, remove };
