// Course validation schemas — LOKESH B / StudentSphere API
const { z } = require('zod');
const { DEPARTMENTS } = require('./studentSchema');

const createCourseSchema = z.object({
  courseCode: z.string().min(2, 'Course code is required'),
  courseName: z.string().min(2, 'Course name is required'),
  description: z.string().optional(),
  credits: z.coerce.number().int().positive('Credits must be a positive number'),
  department: z.enum(DEPARTMENTS, { errorMap: () => ({ message: `Department must be one of: ${DEPARTMENTS.join(', ')}` }) }),
  instructor: z.string().min(2, 'Instructor name is required'),
  capacity: z.coerce.number().int().positive('Capacity must be a positive number'),
});

const updateCourseSchema = createCourseSchema.partial();

const courseQuerySchema = z.object({
  search: z.string().optional(),
  department: z.enum(DEPARTMENTS).optional(),
  sortBy: z.enum(['createdAt', 'courseName', 'courseCode', 'credits']).optional().default('createdAt'),
  order: z.enum(['asc', 'desc']).optional().default('desc'),
  page: z.coerce.number().int().optional(),
  limit: z.coerce.number().int().optional(),
});

module.exports = { createCourseSchema, updateCourseSchema, courseQuerySchema };
