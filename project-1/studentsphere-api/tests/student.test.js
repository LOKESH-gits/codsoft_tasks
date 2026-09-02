// Student endpoint tests — LOKESH B / StudentSphere API
const request = require('supertest');
const app = require('../src/app');
const { prisma } = require('../src/config/database');

let adminToken;
let createdStudentId;

beforeAll(async () => {
  await prisma.enrollment.deleteMany();
  await prisma.student.deleteMany();
  await prisma.course.deleteMany();
  await prisma.user.deleteMany();

  await request(app).post('/api/auth/register').send({
    name: 'Test Admin',
    email: 'test-admin@studentsphere.local',
    password: 'TestAdmin@123',
    role: 'ADMIN',
  });

  const loginRes = await request(app).post('/api/auth/login').send({
    email: 'test-admin@studentsphere.local',
    password: 'TestAdmin@123',
  });
  adminToken = loginRes.body.data.token;
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe('Student CRUD', () => {
  test('creates a student', async () => {
    const res = await request(app)
      .post('/api/students')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        studentId: 'STU9001',
        firstName: 'Test',
        lastName: 'Student',
        email: 'test.student@studentsphere.edu',
        department: 'CSE',
        year: 2,
        semester: 3,
      });
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.studentId).toBe('STU9001');
    createdStudentId = res.body.data.id;
  });

  test('rejects duplicate student email', async () => {
    const res = await request(app)
      .post('/api/students')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        studentId: 'STU9002',
        firstName: 'Dup',
        lastName: 'Student',
        email: 'test.student@studentsphere.edu',
        department: 'CSE',
        year: 1,
        semester: 1,
      });
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('DUPLICATE_RECORD');
  });

  test('retrieves a student by id', async () => {
    const res = await request(app).get(`/api/students/${createdStudentId}`);
    expect(res.status).toBe(200);
    expect(res.body.data.id).toBe(createdStudentId);
  });

  test('returns 404 for missing student', async () => {
    const res = await request(app).get('/api/students/00000000-0000-0000-0000-000000000000');
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('STUDENT_NOT_FOUND');
  });

  test('updates a student', async () => {
    const res = await request(app)
      .patch(`/api/students/${createdStudentId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ year: 3 });
    expect(res.status).toBe(200);
    expect(res.body.data.year).toBe(3);
  });

  test('rejects invalid payload with 422', async () => {
    const res = await request(app)
      .post('/api/students')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ studentId: 'X', firstName: '', lastName: 'Y', email: 'not-an-email', department: 'CSE', year: 1, semester: 1 });
    expect(res.status).toBe(422);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  test('rejects unauthenticated create with 401', async () => {
    const res = await request(app).post('/api/students').send({});
    expect(res.status).toBe(401);
  });

  test('lists students with pagination', async () => {
    const res = await request(app).get('/api/students?page=1&limit=5');
    expect(res.status).toBe(200);
    expect(res.body.meta.pagination).toBeDefined();
  });

  test('deletes a student', async () => {
    const res = await request(app)
      .delete(`/api/students/${createdStudentId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
  });
});
