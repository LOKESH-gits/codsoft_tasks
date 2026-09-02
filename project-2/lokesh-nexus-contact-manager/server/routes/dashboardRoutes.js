const express = require('express');
const { getStats } = require('../controllers/dashboardController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

/**
 * @openapi
 * /dashboard/stats:
 *   get:
 *     tags: [Dashboard]
 *     summary: Get aggregate contact statistics for the authenticated user
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: Dashboard statistics retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean, example: true }
 *                 message: { type: string }
 *                 data:
 *                   type: object
 *                   properties:
 *                     totalContacts: { type: integer, example: 120 }
 *                     favorites: { type: integer, example: 18 }
 *                     archived: { type: integer, example: 7 }
 *                     personal: { type: integer, example: 45 }
 *                     professional: { type: integer, example: 52 }
 *                     business: { type: integer, example: 23 }
 *                     companyCount: { type: integer, example: 31 }
 *                     addedThisMonth: { type: integer, example: 9 }
 *                     recentlyAdded:
 *                       type: array
 *                       items: { $ref: '#/components/schemas/Contact' }
 *       401:
 *         description: Not authorized
 */
router.get('/stats', protect, getStats);

module.exports = router;
