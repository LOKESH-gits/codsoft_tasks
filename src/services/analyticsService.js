// Analytics aggregation logic — LOKESH B / StudentSphere API
const { prisma } = require('../config/database');

async function getOverview() {
  const [
    totalStudents,
    activeStudents,
    totalCourses,
    totalEnrollments,
    attendanceAgg,
    departmentGroups,
  ] = await Promise.all([
    prisma.student.count(),
    prisma.student.count({ where: { status: 'active' } }),
    prisma.course.count(),
    prisma.enrollment.count(),
    prisma.enrollment.aggregate({ _avg: { attendance: true } }),
    prisma.student.groupBy({ by: ['department'], _count: { _all: true } }),
  ]);

  const averageCourseEnrollment = totalCourses > 0 ? +(totalEnrollments / totalCourses).toFixed(2) : 0;

  return {
    totalStudents,
    activeStudents,
    totalCourses,
    totalEnrollments,
    averageAttendance: +(attendanceAgg._avg.attendance || 0).toFixed(2),
    averageCourseEnrollment,
    studentsByDepartment: departmentGroups.map((g) => ({ department: g.department, count: g._count._all })),
  };
}

async function getStudentAnalytics() {
  const [byDepartment, byYear, byStatus] = await Promise.all([
    prisma.student.groupBy({ by: ['department'], _count: { _all: true } }),
    prisma.student.groupBy({ by: ['year'], _count: { _all: true } }),
    prisma.student.groupBy({ by: ['status'], _count: { _all: true } }),
  ]);

  return {
    byDepartment: byDepartment.map((g) => ({ department: g.department, count: g._count._all })),
    byYear: byYear.map((g) => ({ year: g.year, count: g._count._all })),
    byStatus: byStatus.map((g) => ({ status: g.status, count: g._count._all })),
  };
}

async function getCourseAnalytics() {
  const courses = await prisma.course.findMany({
    include: { _count: { select: { enrollments: true } } },
  });

  const byDepartment = await prisma.course.groupBy({ by: ['department'], _count: { _all: true } });

  return {
    totalCourses: courses.length,
    byDepartment: byDepartment.map((g) => ({ department: g.department, count: g._count._all })),
    mostEnrolled: courses
      .sort((a, b) => b._count.enrollments - a._count.enrollments)
      .slice(0, 5)
      .map((c) => ({ courseCode: c.courseCode, courseName: c.courseName, enrolled: c._count.enrollments, capacity: c.capacity })),
  };
}

async function getEnrollmentAnalytics() {
  const [byStatus, attendanceAgg, gradeGroups] = await Promise.all([
    prisma.enrollment.groupBy({ by: ['status'], _count: { _all: true } }),
    prisma.enrollment.aggregate({ _avg: { attendance: true }, _min: { attendance: true }, _max: { attendance: true } }),
    prisma.enrollment.groupBy({ by: ['grade'], _count: { _all: true }, where: { grade: { not: null } } }),
  ]);

  return {
    byStatus: byStatus.map((g) => ({ status: g.status, count: g._count._all })),
    attendance: {
      average: +(attendanceAgg._avg.attendance || 0).toFixed(2),
      min: attendanceAgg._min.attendance || 0,
      max: attendanceAgg._max.attendance || 0,
    },
    byGrade: gradeGroups.map((g) => ({ grade: g.grade, count: g._count._all })),
  };
}

module.exports = { getOverview, getStudentAnalytics, getCourseAnalytics, getEnrollmentAnalytics };
