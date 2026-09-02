const express = require('express');
const {
  createContact,
  getContacts,
  searchContacts,
  getContactById,
  replaceContact,
  updateContact,
  deleteContact,
  toggleFavorite,
  archiveContact,
  restoreContact,
} = require('../controllers/contactController');
const {
  createContactValidator,
  updateContactValidator,
  idParamValidator,
  listQueryValidator,
  searchQueryValidator,
} = require('../validators/contactValidator');
const { validate } = require('../middleware/validationMiddleware');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

/**
 * @openapi
 * /contacts:
 *   post:
 *     tags: [Contacts]
 *     summary: Create a new contact
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/Contact' }
 *     responses:
 *       201: { description: Contact created successfully }
 *       409: { description: Duplicate contact }
 *       422: { description: Validation failed }
 *   get:
 *     tags: [Contacts]
 *     summary: List contacts with filtering, sorting, and pagination
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 10 }
 *       - in: query
 *         name: sortBy
 *         schema: { type: string, enum: [firstName, lastName, company, createdAt, updatedAt] }
 *       - in: query
 *         name: order
 *         schema: { type: string, enum: [asc, desc] }
 *       - in: query
 *         name: category
 *         schema: { type: string }
 *       - in: query
 *         name: favorite
 *         schema: { type: boolean }
 *       - in: query
 *         name: archived
 *         schema: { type: boolean }
 *       - in: query
 *         name: company
 *         schema: { type: string }
 *       - in: query
 *         name: city
 *         schema: { type: string }
 *       - in: query
 *         name: tags
 *         schema: { type: string }
 *     responses:
 *       200: { description: Contacts retrieved successfully }
 */
router.route('/')
  .post(createContactValidator, validate, createContact)
  .get(listQueryValidator, validate, getContacts);

/**
 * @openapi
 * /contacts/search:
 *   get:
 *     tags: [Contacts]
 *     summary: Search contacts by name, email, phone, or company
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: query
 *         name: q
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Search results retrieved successfully }
 *       422: { description: Missing or invalid query }
 */
router.get('/search', searchQueryValidator, validate, searchContacts);

/**
 * @openapi
 * /contacts/{id}:
 *   get:
 *     tags: [Contacts]
 *     summary: Get a contact by id
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Contact retrieved successfully }
 *       404: { description: Contact not found }
 *   put:
 *     tags: [Contacts]
 *     summary: Replace a contact
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Contact updated successfully }
 *   patch:
 *     tags: [Contacts]
 *     summary: Partially update a contact
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Contact updated successfully }
 *   delete:
 *     tags: [Contacts]
 *     summary: Soft-delete a contact
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Contact deleted successfully }
 */
router.route('/:id')
  .get(idParamValidator, validate, getContactById)
  .put(updateContactValidator, validate, replaceContact)
  .patch(updateContactValidator, validate, updateContact)
  .delete(idParamValidator, validate, deleteContact);

/**
 * @openapi
 * /contacts/{id}/favorite:
 *   patch:
 *     tags: [Contacts]
 *     summary: Toggle a contact's favorite status
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Favorite status toggled }
 */
router.patch('/:id/favorite', idParamValidator, validate, toggleFavorite);

/**
 * @openapi
 * /contacts/{id}/archive:
 *   patch:
 *     tags: [Contacts]
 *     summary: Archive a contact
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Contact archived successfully }
 */
router.patch('/:id/archive', idParamValidator, validate, archiveContact);

/**
 * @openapi
 * /contacts/{id}/restore:
 *   patch:
 *     tags: [Contacts]
 *     summary: Restore an archived contact
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Contact restored successfully }
 */
router.patch('/:id/restore', idParamValidator, validate, restoreContact);

module.exports = router;
