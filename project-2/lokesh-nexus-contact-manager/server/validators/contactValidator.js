const { body, param, query } = require('express-validator');
const Contact = require('../models/Contact');

const CATEGORIES = Contact.CATEGORIES;
const SORTABLE_FIELDS = ['firstName', 'lastName', 'company', 'createdAt', 'updatedAt'];

const createContactValidator = [
  body('firstName').trim().notEmpty().withMessage('First name is required').isLength({ max: 60 }).withMessage('First name is too long'),
  body('lastName').optional({ checkFalsy: true }).trim().isLength({ max: 60 }).withMessage('Last name is too long'),
  body('email').optional({ checkFalsy: true }).trim().isEmail().withMessage('Please provide a valid email address').normalizeEmail(),
  body('phone').optional({ checkFalsy: true }).trim().matches(/^[0-9+\-\s()]{6,20}$/).withMessage('Please provide a valid phone number'),
  body('alternatePhone').optional({ checkFalsy: true }).trim().matches(/^[0-9+\-\s()]{6,20}$/).withMessage('Please provide a valid alternate phone number'),
  body('website').optional({ checkFalsy: true }).trim().isURL({ require_protocol: true }).withMessage('Please provide a valid URL (including http:// or https://)'),
  body('category').optional({ checkFalsy: true }).isIn(CATEGORIES).withMessage(`Category must be one of: ${CATEGORIES.join(', ')}`),
  body('tags').optional().isArray().withMessage('Tags must be an array of strings'),
  body('notes').optional({ checkFalsy: true }).trim().isLength({ max: 2000 }).withMessage('Notes cannot exceed 2000 characters'),
  body().custom((value) => {
    if (!value.email && !value.phone) {
      throw new Error('Provide at least an email or a phone number');
    }
    return true;
  }),
];

const updateContactValidator = [
  param('id').isMongoId().withMessage('Invalid contact id'),
  body('firstName').optional({ checkFalsy: true }).trim().isLength({ min: 1, max: 60 }).withMessage('First name is invalid'),
  body('lastName').optional({ checkFalsy: true }).trim().isLength({ max: 60 }).withMessage('Last name is too long'),
  body('email').optional({ checkFalsy: true }).trim().isEmail().withMessage('Please provide a valid email address').normalizeEmail(),
  body('phone').optional({ checkFalsy: true }).trim().matches(/^[0-9+\-\s()]{6,20}$/).withMessage('Please provide a valid phone number'),
  body('alternatePhone').optional({ checkFalsy: true }).trim().matches(/^[0-9+\-\s()]{6,20}$/).withMessage('Please provide a valid alternate phone number'),
  body('website').optional({ checkFalsy: true }).trim().isURL({ require_protocol: true }).withMessage('Please provide a valid URL (including http:// or https://)'),
  body('category').optional({ checkFalsy: true }).isIn(CATEGORIES).withMessage(`Category must be one of: ${CATEGORIES.join(', ')}`),
  body('tags').optional().isArray().withMessage('Tags must be an array of strings'),
  body('notes').optional({ checkFalsy: true }).trim().isLength({ max: 2000 }).withMessage('Notes cannot exceed 2000 characters'),
];

const idParamValidator = [param('id').isMongoId().withMessage('Invalid contact id')];

const listQueryValidator = [
  query('page').optional().isInt({ min: 1 }).withMessage('page must be a positive integer').toInt(),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('limit must be between 1 and 100').toInt(),
  query('sortBy').optional().isIn(SORTABLE_FIELDS).withMessage(`sortBy must be one of: ${SORTABLE_FIELDS.join(', ')}`),
  query('order').optional().isIn(['asc', 'desc']).withMessage('order must be asc or desc'),
  query('category').optional().isIn(CATEGORIES).withMessage(`category must be one of: ${CATEGORIES.join(', ')}`),
  query('favorite').optional().isBoolean().withMessage('favorite must be true or false').toBoolean(),
  query('archived').optional().isBoolean().withMessage('archived must be true or false').toBoolean(),
];

const searchQueryValidator = [
  query('q').trim().notEmpty().withMessage('Query parameter "q" is required').isLength({ min: 1, max: 100 }).withMessage('Search query is too long'),
  query('page').optional().isInt({ min: 1 }).withMessage('page must be a positive integer').toInt(),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('limit must be between 1 and 100').toInt(),
];

module.exports = {
  createContactValidator,
  updateContactValidator,
  idParamValidator,
  listQueryValidator,
  searchQueryValidator,
  SORTABLE_FIELDS,
};
