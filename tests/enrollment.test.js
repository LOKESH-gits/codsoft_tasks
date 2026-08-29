// Enrollment endpoint tests — LOKESH B / StudentSphere API
const request = require('supertest');
const app = require('../src/app');
const { prisma } = require('../src/config/database');

let adminToken;
let studentId;
let courseId;

beforeAll(async () => {
  await prisma.enrollment.deleteMany();
  await prisma.course.deleteMany();
  await prisma.student.deleteMany();
  await prisma.user.deleteMany();

  await request(app).post('/api/auth/register').send({
    name: 'Enroll Admin',
    email: 'enroll-admin@studentsphere.local',
    password: 'EnrollAdmin@123',
    role: 'ADMIN',
  });
  const loginRes = await request(app).post('/api/auth/login').send({
    email: 'enroll-admin@studentsphere.local',
    password: 'EnrollAdmin@123',
  });
  adminToken = loginRes.body.data.token;

  const studentRes = await request(app)
    .post('/api/students')
    .set('Authorization', `Bearer ${adminToken}`)
    .send({
      studentId: 'STU9101',
      firstName: 'Enroll',
      lastName: 'Test',
      email: 'enroll.test@studentsphere.edu',
      department: 'IT',
      year: 2,
      semester: 3,
    });
  studentId = studentRes.body.data.id;

  const courseRes = await request(app)
    .post('/api/courses')
    .set('Authorization', `Bearer ${adminToken}`)
    .send({
      courseCode: 'ENR101',
      courseName: 'Enrollment Testing',
      department: 'IT',
      instructor: 'Dr. Enroll',
      credits: 3,
      capacity: 1,
    });
  courseId = courseRes.body.data.id;
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe('Enrollment CRUD', () => {
  let enrollmentId;

  test('creates an enrollment', async () => {
    const res = await request(app)
      .post('/api/enrollments')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ studentId, courseId, attendance: 90 });
    expect(res.status).toBe(201);
    enrollmentId = res.body.data.id;
  });

  test('rejects duplicate enrollment for same student/course', async () => {
    const res = await request(app)
      .post('/api/enrollments')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ studentId, courseId });
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('DUPLICATE_ENROLLMENT');
  });

  test('rejects enrollment beyond course capacity', async () => {
    const secondStudent = await request(app)
      .post('/api/students')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        studentId: 'STU9102',
        firstName: 'Second',
        lastName: 'Test',
        email: 'second.test@studentsphere.edu',
        department: 'IT',
        year: 2,
        semester: 3,
      });
    const res = await request(app)
      .post('/api/enrollments')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ studentId: secondStudent.body.data.id, courseId });
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('COURSE_FULL');
  });

  test('updates attendance and grade', async () => {
    const res = await request(app)
      .patch(`/api/enrollments/${enrollmentId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ attendance: 95, grade: 'A' });
    expect(res.status).toBe(200);
    expect(res.body.data.grade).toBe('A');
  });

  test('rejects attendance outside 0-100', async () => {
    const res = await request(app)
      .patch(`/api/enrollments/${enrollmentId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ attendance: 150 });
    expect(res.status).toBe(422);
  });

  test('deletes the enrollment', async () => {
    const res = await request(app)
      .delete(`/api/enrollments/${enrollmentId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
  });
});
