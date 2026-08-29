// Analytics routes — LOKESH B / StudentSphere API
const express = require('express');
const analyticsController = require('../controllers/analyticsController');
const { authenticate, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

/**
 * @openapi
 * /api/analytics/overview:
 *   get:
 *     summary: Get overall system analytics
 *     tags: [Analytics]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Analytics overview }
 */
router.get('/overview', authenticate, authorize('ADMIN', 'STAFF'), analyticsController.overview);

/**
 * @openapi
 * /api/analytics/students:
 *   get:
 *     summary: Get student distribution analytics
 *     tags: [Analytics]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Student analytics }
 */
router.get('/students', authenticate, authorize('ADMIN', 'STAFF'), analyticsController.students);

/**
 * @openapi
 * /api/analytics/courses:
 *   get:
 *     summary: Get course distribution analytics
 *     tags: [Analytics]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Course analytics }
 */
router.get('/courses', authenticate, authorize('ADMIN', 'STAFF'), analyticsController.courses);

/**
 * @openapi
 * /api/analytics/enrollments:
 *   get:
 *     summary: Get enrollment analytics
 *     tags: [Analytics]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Enrollment analytics }
 */
router.get('/enrollments', authenticate, authorize('ADMIN', 'STAFF'), analyticsController.enrollments);

module.exports = router;
