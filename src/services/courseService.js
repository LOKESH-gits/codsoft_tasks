// Course business logic — LOKESH B / StudentSphere API
const { prisma } = require('../config/database');
const { parsePagination, buildMeta } = require('../utils/pagination');
const { ApiError } = require('../utils/apiResponse');

function buildWhere({ search, department }) {
  const where = {};
  if (department) where.department = department;
  if (search) {
    where.OR = [
      { courseName: { contains: search } },
      { courseCode: { contains: search } },
      { instructor: { contains: search } },
    ];
  }
  return where;
}

async function listCourses(query) {
  const { page, limit, skip } = parsePagination(query);
  const where = buildWhere(query);

  const [items, total] = await Promise.all([
    prisma.course.findMany({
      where,
      orderBy: { [query.sortBy || 'createdAt']: query.order || 'desc' },
      skip,
      take: limit,
      include: { _count: { select: { enrollments: true } } },
    }),
    prisma.course.count({ where }),
  ]);

  const withEnrolled = items.map((c) => ({
    ...c,
    enrolledCount: c._count.enrollments,
  }));

  return { items: withEnrolled, meta: buildMeta({ page, limit, total }) };
}

async function getCourseById(id) {
  const course = await prisma.course.findUnique({
    where: { id },
    include: { enrollments: { include: { student: true } } },
  });
  if (!course) {
    throw new ApiError(404, 'Course not found', 'COURSE_NOT_FOUND');
  }
  return course;
}

async function createCourse(data) {
  return prisma.course.create({ data });
}

async function updateCourse(id, data) {
  await getCourseById(id);
  return prisma.course.update({ where: { id }, data });
}

async function deleteCourse(id) {
  await getCourseById(id);
  await prisma.course.delete({ where: { id } });
}

module.exports = { listCourses, getCourseById, createCourse, updateCourse, deleteCourse };
