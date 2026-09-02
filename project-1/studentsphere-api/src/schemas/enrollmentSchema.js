// Enrollment validation schemas — LOKESH B / StudentSphere API
const { z } = require('zod');

const STATUSES = ['enrolled', 'completed', 'dropped'];

const createEnrollmentSchema = z.object({
  studentId: z.string().uuid('Invalid student reference'),
  courseId: z.string().uuid('Invalid course reference'),
  grade: z.string().optional(),
  attendance: z.coerce.number().min(0, 'Attendance cannot be negative').max(100, 'Attendance cannot exceed 100').optional(),
  status: z.enum(STATUSES).optional().default('enrolled'),
});

const updateEnrollmentSchema = z.object({
  grade: z.string().optional(),
  attendance: z.coerce.number().min(0).max(100).optional(),
  status: z.enum(STATUSES).optional(),
});

const enrollmentQuerySchema = z.object({
  studentId: z.string().uuid().optional(),
  courseId: z.string().uuid().optional(),
  status: z.enum(STATUSES).optional(),
  sortBy: z.enum(['createdAt', 'enrollmentDate', 'attendance']).optional().default('createdAt'),
  order: z.enum(['asc', 'desc']).optional().default('desc'),
  page: z.coerce.number().int().optional(),
  limit: z.coerce.number().int().optional(),
});

module.exports = { createEnrollmentSchema, updateEnrollmentSchema, enrollmentQuerySchema };
