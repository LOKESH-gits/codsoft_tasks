// Student routes — LOKESH B / StudentSphere API
const express = require('express');
const studentController = require('../controllers/studentController');
const { authenticate, authorize } = require('../middleware/authMiddleware');
const { validateBody, validateQuery } = require('../middleware/validationMiddleware');
const {
  createStudentSchema,
  updateStudentSchema,
  studentQuerySchema,
} = require('../schemas/studentSchema');

const router = express.Router();

/**
 * @openapi
 * /api/students:
 *   get:
 *     summary: List students with search, filter, sort, and pagination
 *     tags: [Students]
 *     parameters:
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *       - in: query
 *         name: department
 *         schema: { type: string }
 *       - in: query
 *         name: year
 *         schema: { type: integer }
 *       - in: query
 *         name: status
 *         schema: { type: string }
 *       - in: query
 *         name: sortBy
 *         schema: { type: string }
 *       - in: query
 *         name: order
 *         schema: { type: string, enum: [asc, desc] }
 *       - in: query
 *         name: page
 *         schema: { type: integer }
 *       - in: query
 *         name: limit
 *         schema: { type: integer }
 *     responses:
 *       200: { description: List of students }
 */
router.get('/', validateQuery(studentQuerySchema), studentController.list);

/**
 * @openapi
 * /api/students/{id}:
 *   get:
 *     summary: Get a student by ID
 *     tags: [Students]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Student found }
 *       404: { description: Student not found }
 */
router.get('/:id', studentController.getById);

/**
 * @openapi
 * /api/students:
 *   post:
 *     summary: Create a new student
 *     tags: [Students]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       201: { description: Student created }
 *       422: { description: Validation failed }
 */
router.post('/', authenticate, authorize('ADMIN', 'STAFF'), validateBody(createStudentSchema), studentController.create);

/**
 * @openapi
 * /api/students/{id}:
 *   put:
 *     summary: Replace a student record
 *     tags: [Students]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Student updated }
 */
router.put('/:id', authenticate, authorize('ADMIN', 'STAFF'), validateBody(createStudentSchema), studentController.update);

/**
 * @openapi
 * /api/students/{id}:
 *   patch:
 *     summary: Partially update a student record
 *     tags: [Students]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Student updated }
 */
router.patch('/:id', authenticate, authorize('ADMIN', 'STAFF'), validateBody(updateStudentSchema), studentController.patch);

/**
 * @openapi
 * /api/students/{id}:
 *   delete:
 *     summary: Delete a student
 *     tags: [Students]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Student deleted }
 */
router.delete('/:id', authenticate, authorize('ADMIN'), studentController.remove);

module.exports = router;
