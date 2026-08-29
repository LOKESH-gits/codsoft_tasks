// Student business logic — LOKESH B / StudentSphere API
const { prisma } = require('../config/database');
const { parsePagination, buildMeta } = require('../utils/pagination');
const { ApiError } = require('../utils/apiResponse');

function buildWhere({ search, department, year, status }) {
  const where = {};
  if (department) where.department = department;
  if (year) where.year = year;
  if (status) where.status = status;
  if (search) {
    where.OR = [
      { firstName: { contains: search } },
      { lastName: { contains: search } },
      { email: { contains: search } },
      { studentId: { contains: search } },
    ];
  }
  return where;
}

async function listStudents(query) {
  const { page, limit, skip } = parsePagination(query);
  const where = buildWhere(query);

  const [items, total] = await Promise.all([
    prisma.student.findMany({
      where,
      orderBy: { [query.sortBy || 'createdAt']: query.order || 'desc' },
      skip,
      take: limit,
      include: { _count: { select: { enrollments: true } } },
    }),
    prisma.student.count({ where }),
  ]);

  return { items, meta: buildMeta({ page, limit, total }) };
}

async function getStudentById(id) {
  const student = await prisma.student.findUnique({
    where: { id },
    include: {
      enrollments: { include: { course: true } },
    },
  });
  if (!student) {
    throw new ApiError(404, 'Student not found', 'STUDENT_NOT_FOUND');
  }
  return student;
}

async function createStudent(data) {
  return prisma.student.create({ data });
}

async function updateStudent(id, data) {
  await getStudentById(id);
  return prisma.student.update({ where: { id }, data });
}

async function deleteStudent(id) {
  await getStudentById(id);
  await prisma.student.delete({ where: { id } });
}

module.exports = { listStudents, getStudentById, createStudent, updateStudent, deleteStudent };
