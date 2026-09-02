// Enrollment business logic — LOKESH B / StudentSphere API
const { prisma } = require('../config/database');
const { parsePagination, buildMeta } = require('../utils/pagination');
const { ApiError } = require('../utils/apiResponse');

function buildWhere({ studentId, courseId, status }) {
  const where = {};
  if (studentId) where.studentId = studentId;
  if (courseId) where.courseId = courseId;
  if (status) where.status = status;
  return where;
}

async function listEnrollments(query) {
  const { page, limit, skip } = parsePagination(query);
  const where = buildWhere(query);

  const [items, total] = await Promise.all([
    prisma.enrollment.findMany({
      where,
      orderBy: { [query.sortBy || 'createdAt']: query.order || 'desc' },
      skip,
      take: limit,
      include: { student: true, course: true },
    }),
    prisma.enrollment.count({ where }),
  ]);

  return { items, meta: buildMeta({ page, limit, total }) };
}

async function getEnrollmentById(id) {
  const enrollment = await prisma.enrollment.findUnique({
    where: { id },
    include: { student: true, course: true },
  });
  if (!enrollment) {
    throw new ApiError(404, 'Enrollment not found', 'ENROLLMENT_NOT_FOUND');
  }
  return enrollment;
}

async function createEnrollment(data) {
  const [student, course] = await Promise.all([
    prisma.student.findUnique({ where: { id: data.studentId } }),
    prisma.course.findUnique({ where: { id: data.courseId }, include: { _count: { select: { enrollments: true } } } }),
  ]);

  if (!student) throw new ApiError(404, 'Student not found', 'STUDENT_NOT_FOUND');
  if (!course) throw new ApiError(404, 'Course not found', 'COURSE_NOT_FOUND');

  const duplicate = await prisma.enrollment.findUnique({
    where: { unique_student_course: { studentId: data.studentId, courseId: data.courseId } },
  });
  if (duplicate) {
    throw new ApiError(409, 'This student is already enrolled in this course', 'DUPLICATE_ENROLLMENT');
  }

  if (course._count.enrollments >= course.capacity) {
    throw new ApiError(409, 'Course has reached maximum capacity', 'COURSE_FULL');
  }

  return prisma.enrollment.create({
    data,
    include: { student: true, course: true },
  });
}

async function updateEnrollment(id, data) {
  await getEnrollmentById(id);
  return prisma.enrollment.update({
    where: { id },
    data,
    include: { student: true, course: true },
  });
}

async function deleteEnrollment(id) {
  await getEnrollmentById(id);
  await prisma.enrollment.delete({ where: { id } });
}

module.exports = { listEnrollments, getEnrollmentById, createEnrollment, updateEnrollment, deleteEnrollment };
