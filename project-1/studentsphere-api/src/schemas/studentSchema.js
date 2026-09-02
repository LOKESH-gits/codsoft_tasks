// Student validation schemas — LOKESH B / StudentSphere API
const { z } = require('zod');

const DEPARTMENTS = ['CSE', 'ECE', 'EEE', 'MECH', 'CIVIL', 'IT'];
const STATUSES = ['active', 'inactive', 'graduated', 'suspended'];

const createStudentSchema = z.object({
  studentId: z.string().min(3, 'Student ID is required'),
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  email: z.string().email('Invalid email address'),
  phone: z.string().regex(/^[0-9+\-\s()]{7,20}$/, 'Invalid phone number').optional(),
  dateOfBirth: z.coerce.date().optional(),
  gender: z.string().optional(),
  department: z.enum(DEPARTMENTS, { errorMap: () => ({ message: `Department must be one of: ${DEPARTMENTS.join(', ')}` }) }),
  year: z.coerce.number().int().min(1).max(6),
  semester: z.coerce.number().int().min(1).max(12),
  address: z.string().optional(),
  status: z.enum(STATUSES).optional().default('active'),
});

const updateStudentSchema = createStudentSchema.partial();

const studentQuerySchema = z.object({
  search: z.string().optional(),
  department: z.enum(DEPARTMENTS).optional(),
  year: z.coerce.number().int().optional(),
  status: z.enum(STATUSES).optional(),
  sortBy: z.enum(['createdAt', 'firstName', 'lastName', 'year', 'department']).optional().default('createdAt'),
  order: z.enum(['asc', 'desc']).optional().default('desc'),
  page: z.coerce.number().int().optional(),
  limit: z.coerce.number().int().optional(),
});

module.exports = { createStudentSchema, updateStudentSchema, studentQuerySchema, DEPARTMENTS, STATUSES };
