// Course routes — LOKESH B / StudentSphere API
const express = require('express');
const courseController = require('../controllers/courseController');
const { authenticate, authorize } = require('../middleware/authMiddleware');
const { validateBody, validateQuery } = require('../middleware/validationMiddleware');
const { createCourseSchema, updateCourseSchema, courseQuerySchema } = require('../schemas/courseSchema');

const router = express.Router();

/**
 * @openapi
 * /api/courses:
 *   get:
 *     summary: List courses with search, filter, sort, and pagination
 *     tags: [Courses]
 *     responses:
 *       200: { description: List of courses }
 */
router.get('/', validateQuery(courseQuerySchema), courseController.list);

/**
 * @openapi
 * /api/courses/{id}:
 *   get:
 *     summary: Get a course by ID
 *     tags: [Courses]
 *     responses:
 *       200: { description: Course found }
 *       404: { description: Course not found }
 */
router.get('/:id', courseController.getById);

/**
 * @openapi
 * /api/courses:
 *   post:
 *     summary: Create a new course
 *     tags: [Courses]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       201: { description: Course created }
 */
router.post('/', authenticate, authorize('ADMIN', 'STAFF'), validateBody(createCourseSchema), courseController.create);

/**
 * @openapi
 * /api/courses/{id}:
 *   put:
 *     summary: Replace a course
 *     tags: [Courses]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Course updated }
 */
router.put('/:id', authenticate, authorize('ADMIN', 'STAFF'), validateBody(createCourseSchema), courseController.update);

/**
 * @openapi
 * /api/courses/{id}:
 *   patch:
 *     summary: Partially update a course
 *     tags: [Courses]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Course updated }
 */
router.patch('/:id', authenticate, authorize('ADMIN', 'STAFF'), validateBody(updateCourseSchema), courseController.patch);

/**
 * @openapi
 * /api/courses/{id}:
 *   delete:
 *     summary: Delete a course
 *     tags: [Courses]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Course deleted }
 */
router.delete('/:id', authenticate, authorize('ADMIN'), courseController.remove);

module.exports = router;
