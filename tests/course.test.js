// Course endpoint tests — LOKESH B / StudentSphere API
const request = require('supertest');
const app = require('../src/app');
const { prisma } = require('../src/config/database');

let adminToken;
let createdCourseId;

beforeAll(async () => {
  await prisma.enrollment.deleteMany();
  await prisma.course.deleteMany();
  await prisma.student.deleteMany();
  await prisma.user.deleteMany();

  await request(app).post('/api/auth/register').send({
    name: 'Course Admin',
    email: 'course-admin@studentsphere.local',
    password: 'CourseAdmin@123',
    role: 'ADMIN',
  });
  const loginRes = await request(app).post('/api/auth/login').send({
    email: 'course-admin@studentsphere.local',
    password: 'CourseAdmin@123',
  });
  adminToken = loginRes.body.data.token;
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe('Course CRUD', () => {
  test('creates a course', async () => {
    const res = await request(app)
      .post('/api/courses')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        courseCode: 'TST101',
        courseName: 'Testing Fundamentals',
        department: 'CSE',
        instructor: 'Dr. Test',
        credits: 3,
        capacity: 30,
      });
    expect(res.status).toBe(201);
    createdCourseId = res.body.data.id;
  });

  test('rejects duplicate course code', async () => {
    const res = await request(app)
      .post('/api/courses')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        courseCode: 'TST101',
        courseName: 'Duplicate',
        department: 'CSE',
        instructor: 'Dr. Dup',
        credits: 3,
        capacity: 30,
      });
    expect(res.status).toBe(409);
  });

  test('retrieves the course', async () => {
    const res = await request(app).get(`/api/courses/${createdCourseId}`);
    expect(res.status).toBe(200);
    expect(res.body.data.courseCode).toBe('TST101');
  });

  test('updates course capacity', async () => {
    const res = await request(app)
      .patch(`/api/courses/${createdCourseId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ capacity: 45 });
    expect(res.status).toBe(200);
    expect(res.body.data.capacity).toBe(45);
  });

  test('lists courses with search filter', async () => {
    const res = await request(app).get('/api/courses?search=Testing');
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBeGreaterThan(0);
  });

  test('deletes the course', async () => {
    const res = await request(app)
      .delete(`/api/courses/${createdCourseId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
  });
});
