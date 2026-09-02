// Enrollment routes — LOKESH B / StudentSphere API
const express = require('express');
const enrollmentController = require('../controllers/enrollmentController');
const { authenticate, authorize } = require('../middleware/authMiddleware');
const { validateBody, validateQuery } = require('../middleware/validationMiddleware');
const {
  createEnrollmentSchema,
  updateEnrollmentSchema,
  enrollmentQuerySchema,
} = require('../schemas/enrollmentSchema');

const router = express.Router();

/**
 * @openapi
 * /api/enrollments:
 *   get:
 *     summary: List enrollments with filter, sort, and pagination
 *     tags: [Enrollments]
 *     responses:
 *       200: { description: List of enrollments }
 */
router.get('/', validateQuery(enrollmentQuerySchema), enrollmentController.list);

/**
 * @openapi
 * /api/enrollments/{id}:
 *   get:
 *     summary: Get an enrollment by ID
 *     tags: [Enrollments]
 *     responses:
 *       200: { description: Enrollment found }
 *       404: { description: Enrollment not found }
 */
router.get('/:id', enrollmentController.getById);

/**
 * @openapi
 * /api/enrollments:
 *   post:
 *     summary: Enroll a student in a course
 *     tags: [Enrollments]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       201: { description: Enrollment created }
 *       409: { description: Duplicate enrollment or course full }
 */
router.post('/', authenticate, authorize('ADMIN', 'STAFF'), validateBody(createEnrollmentSchema), enrollmentController.create);

/**
 * @openapi
 * /api/enrollments/{id}:
 *   put:
 *     summary: Replace an enrollment record
 *     tags: [Enrollments]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Enrollment updated }
 */
router.put('/:id', authenticate, authorize('ADMIN', 'STAFF'), validateBody(updateEnrollmentSchema), enrollmentController.update);

/**
 * @openapi
 * /api/enrollments/{id}:
 *   patch:
 *     summary: Partially update an enrollment
 *     tags: [Enrollments]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Enrollment updated }
 */
router.patch('/:id', authenticate, authorize('ADMIN', 'STAFF'), validateBody(updateEnrollmentSchema), enrollmentController.patch);

/**
 * @openapi
 * /api/enrollments/{id}:
 *   delete:
 *     summary: Delete an enrollment
 *     tags: [Enrollments]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Enrollment deleted }
 */
router.delete('/:id', authenticate, authorize('ADMIN', 'STAFF'), enrollmentController.remove);

module.exports = router;
