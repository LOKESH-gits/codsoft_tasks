// Realistic demo seed data — LOKESH B / StudentSphere API
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

const DEPARTMENTS = ['CSE', 'ECE', 'EEE', 'MECH', 'CIVIL', 'IT'];

const FIRST_NAMES = [
  'Arun', 'Divya', 'Karthik', 'Priya', 'Suresh', 'Anjali', 'Ramesh', 'Meena',
  'Vijay', 'Lakshmi', 'Sanjay', 'Deepa', 'Manoj', 'Kavya', 'Ashok', 'Nithya',
  'Ganesh', 'Swathi', 'Prakash', 'Revathi', 'Dinesh', 'Pooja', 'Kumar', 'Shalini',
  'Vikram', 'Anitha', 'Ravi', 'Sneha', 'Mahesh', 'Bhavani',
];
const LAST_NAMES = [
  'Kumar', 'Raj', 'Krishnan', 'Iyer', 'Nair', 'Menon', 'Pillai', 'Reddy',
  'Sharma', 'Rao', 'Naidu', 'Gupta', 'Chandran', 'Subramaniam', 'Murthy',
];

const COURSES = [
  { courseCode: 'CSE301', courseName: 'Data Structures & Algorithms', department: 'CSE', instructor: 'Dr. A. Venkatesan', credits: 4, capacity: 60 },
  { courseCode: 'CSE302', courseName: 'Database Management Systems', department: 'CSE', instructor: 'Dr. S. Meenakshi', credits: 4, capacity: 60 },
  { courseCode: 'CSE401', courseName: 'Machine Learning', department: 'CSE', instructor: 'Dr. R. Balakrishnan', credits: 3, capacity: 50 },
  { courseCode: 'IT305', courseName: 'Web Application Development', department: 'IT', instructor: 'Prof. K. Lakshmanan', credits: 3, capacity: 55 },
  { courseCode: 'IT402', courseName: 'Cloud Computing', department: 'IT', instructor: 'Dr. P. Saravanan', credits: 3, capacity: 50 },
  { courseCode: 'ECE301', courseName: 'Digital Signal Processing', department: 'ECE', instructor: 'Dr. N. Rajalakshmi', credits: 4, capacity: 45 },
  { courseCode: 'EEE302', courseName: 'Power Systems Engineering', department: 'EEE', instructor: 'Prof. T. Gopinath', credits: 4, capacity: 40 },
  { courseCode: 'MECH301', courseName: 'Thermodynamics', department: 'MECH', instructor: 'Dr. V. Sundaram', credits: 4, capacity: 45 },
  { courseCode: 'CIVIL301', courseName: 'Structural Analysis', department: 'CIVIL', instructor: 'Dr. M. Rajendran', credits: 4, capacity: 40 },
  { courseCode: 'CSE501', courseName: 'Cybersecurity Fundamentals', department: 'CSE', instructor: 'Dr. J. Anandhi', credits: 3, capacity: 50 },
];

function randomItem(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}
function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

async function main() {
  console.log('Seeding StudentSphere database...');

  // Clear existing data (order matters due to FKs)
  await prisma.enrollment.deleteMany();
  await prisma.course.deleteMany();
  await prisma.student.deleteMany();
  await prisma.user.deleteMany();

  // Demo users
  const passwordHash = await bcrypt.hash('Admin@12345', 12);
  const staffHash = await bcrypt.hash('Staff@12345', 12);
  const viewerHash = await bcrypt.hash('Viewer@12345', 12);

  await prisma.user.createMany({
    data: [
      { name: 'LOKESH B (Admin)', email: 'admin@studentsphere.local', password: passwordHash, role: 'ADMIN' },
      { name: 'Staff Member', email: 'staff@studentsphere.local', password: staffHash, role: 'STAFF' },
      { name: 'Viewer Account', email: 'viewer@studentsphere.local', password: viewerHash, role: 'VIEWER' },
    ],
  });
  console.log('✓ Created 3 demo users');

  // Courses
  const createdCourses = [];
  for (const c of COURSES) {
    const course = await prisma.course.create({ data: { ...c, description: `${c.courseName} — core curriculum course for the ${c.department} department.` } });
    createdCourses.push(course);
  }
  console.log(`✓ Created ${createdCourses.length} courses`);

  // Students
  const createdStudents = [];
  for (let i = 1; i <= 30; i++) {
    const department = randomItem(DEPARTMENTS);
    const year = randomInt(1, 4);
    const firstName = randomItem(FIRST_NAMES);
    const lastName = randomItem(LAST_NAMES);
    const student = await prisma.student.create({
      data: {
        studentId: `STU${String(1000 + i)}`,
        firstName,
        lastName,
        email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}${i}@studentsphere.edu`,
        phone: `+91-9${randomInt(100000000, 999999999)}`,
        dateOfBirth: new Date(2000 + randomInt(0, 5), randomInt(0, 11), randomInt(1, 28)),
        gender: randomItem(['Male', 'Female']),
        department,
        year,
        semester: Math.min(year * 2, 8),
        address: `${randomInt(1, 200)}, ${randomItem(['Anna Nagar', 'T. Nagar', 'Velachery', 'Adyar', 'Tambaram'])}, Chennai`,
        status: randomItem(['active', 'active', 'active', 'inactive']),
      },
    });
    createdStudents.push(student);
  }
  console.log(`✓ Created ${createdStudents.length} students`);

  // Enrollments (avoid duplicates)
  let enrollmentCount = 0;
  const seenPairs = new Set();
  const grades = ['A+', 'A', 'B+', 'B', 'C+', 'C', null];

  while (enrollmentCount < 55) {
    const student = randomItem(createdStudents);
    const departmentCourses = createdCourses.filter((c) => c.department === student.department);
    const course = randomItem(departmentCourses.length > 0 ? departmentCourses : createdCourses);
    const pairKey = `${student.id}-${course.id}`;
    if (seenPairs.has(pairKey)) continue;
    seenPairs.add(pairKey);

    await prisma.enrollment.create({
      data: {
        studentId: student.id,
        courseId: course.id,
        attendance: randomInt(55, 100),
        grade: randomItem(grades),
        status: randomItem(['enrolled', 'enrolled', 'completed', 'dropped']),
      },
    });
    enrollmentCount++;
  }
  console.log(`✓ Created ${enrollmentCount} enrollments`);

  console.log('\nSeed complete. Demo credentials:');
  console.log('  Admin:  admin@studentsphere.local  / Admin@12345');
  console.log('  Staff:  staff@studentsphere.local  / Staff@12345');
  console.log('  Viewer: viewer@studentsphere.local / Viewer@12345');
  console.log('(Development/demo credentials only — do not use in production.)\n');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
