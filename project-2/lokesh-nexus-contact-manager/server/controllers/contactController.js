const Contact = require('../models/Contact');
const { sendSuccess, ApiError } = require('../utils/apiResponse');

const buildPagination = (page, limit, totalItems) => {
  const totalPages = Math.max(Math.ceil(totalItems / limit), 1);
  return {
    page,
    limit,
    totalItems,
    totalPages,
    hasNextPage: page < totalPages,
    hasPreviousPage: page > 1,
  };
};

/**
 * @desc Create a new contact for the authenticated user
 * @route POST /api/contacts
 * @access Private
 */
const createContact = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { email, phone } = req.body;

    // Duplicate prevention scoped to this user only.
    if (email || phone) {
      const orConditions = [];
      if (email) orConditions.push({ email: email.toLowerCase() });
      if (phone) orConditions.push({ phone });

      const duplicate = await Contact.findOne({
        userId,
        deletedAt: null,
        $or: orConditions,
      });

      if (duplicate) {
        throw new ApiError(409, 'A contact with this email or phone number already exists.', 'DUPLICATE_CONTACT');
      }
    }

    const contact = await Contact.create({ ...req.body, userId });
    return sendSuccess(res, { statusCode: 201, message: 'Contact created successfully', data: contact });
  } catch (err) {
    if (err.code === 11000) {
      return next(new ApiError(409, 'A contact with this email or phone number already exists.', 'DUPLICATE_CONTACT'));
    }
    next(err);
  }
};

/**
 * @desc List contacts for the authenticated user with filtering, sorting, pagination
 * @route GET /api/contacts
 * @access Private
 */
const getContacts = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const {
      page = 1,
      limit = 10,
      sortBy = 'createdAt',
      order = 'desc',
      category,
      favorite,
      archived,
      company,
      city,
      tags,
    } = req.query;

    const filter = { userId, deletedAt: null };

    if (category) filter.category = category;
    if (favorite !== undefined) filter.favorite = favorite;
    filter.archived = archived !== undefined ? archived : false; // default: hide archived
    if (company) filter.company = new RegExp(company.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    if (city) filter.city = new RegExp(city.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    if (tags) {
      const tagList = String(tags).split(',').map((t) => t.trim()).filter(Boolean);
      if (tagList.length) filter.tags = { $in: tagList };
    }

    const sortDir = order === 'asc' ? 1 : -1;
    const sort = { [sortBy]: sortDir };

    const skip = (page - 1) * limit;

    const [items, totalItems] = await Promise.all([
      Contact.find(filter).sort(sort).skip(skip).limit(limit),
      Contact.countDocuments(filter),
    ]);

    return sendSuccess(res, {
      statusCode: 200,
      message: 'Contacts retrieved successfully',
      data: items,
      pagination: buildPagination(page, limit, totalItems),
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc Search contacts by name, email, phone, or company
 * @route GET /api/contacts/search
 * @access Private
 */
const searchContacts = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { q, page = 1, limit = 10 } = req.query;

    const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'i');

    const filter = {
      userId,
      deletedAt: null,
      $or: [{ firstName: regex }, { lastName: regex }, { email: regex }, { phone: regex }, { company: regex }],
    };

    const skip = (page - 1) * limit;

    const [items, totalItems] = await Promise.all([
      Contact.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Contact.countDocuments(filter),
    ]);

    return sendSuccess(res, {
      statusCode: 200,
      message: 'Search results retrieved successfully',
      data: items,
      pagination: buildPagination(page, limit, totalItems),
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc Get a single contact by id (must belong to the authenticated user)
 * @route GET /api/contacts/:id
 * @access Private
 */
const getContactById = async (req, res, next) => {
  try {
    const contact = await Contact.findOne({ _id: req.params.id, userId: req.user._id, deletedAt: null });
    if (!contact) {
      throw new ApiError(404, 'Contact not found.', 'CONTACT_NOT_FOUND');
    }
    return sendSuccess(res, { statusCode: 200, message: 'Contact retrieved successfully', data: contact });
  } catch (err) {
    next(err);
  }
};

const applyUpdate = async (req, res, next, { partial }) => {
  try {
    const contact = await Contact.findOne({ _id: req.params.id, userId: req.user._id, deletedAt: null });
    if (!contact) {
      throw new ApiError(404, 'Contact not found.', 'CONTACT_NOT_FOUND');
    }

    const { email, phone } = req.body;
    if (email || phone) {
      const orConditions = [];
      if (email) orConditions.push({ email: email.toLowerCase() });
      if (phone) orConditions.push({ phone });

      const duplicate = await Contact.findOne({
        _id: { $ne: contact._id },
        userId: req.user._id,
        deletedAt: null,
        $or: orConditions,
      });

      if (duplicate) {
        throw new ApiError(409, 'Another contact with this email or phone number already exists.', 'DUPLICATE_CONTACT');
      }
    }

    const updatableFields = [
      'firstName', 'lastName', 'email', 'phone', 'alternatePhone', 'address', 'city',
      'state', 'country', 'postalCode', 'company', 'jobTitle', 'website', 'notes',
      'category', 'tags', 'favorite', 'archived',
    ];

    updatableFields.forEach((field) => {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        contact[field] = req.body[field];
      } else if (!partial && ['firstName'].includes(field)) {
        // For a full PUT replace, required fields must still be present;
        // express-validator already enforces this on the route.
      }
    });

    await contact.save();

    return sendSuccess(res, { statusCode: 200, message: 'Contact updated successfully', data: contact });
  } catch (err) {
    if (err.code === 11000) {
      return next(new ApiError(409, 'Another contact with this email or phone number already exists.', 'DUPLICATE_CONTACT'));
    }
    next(err);
  }
};

/**
 * @desc Replace a contact (full update)
 * @route PUT /api/contacts/:id
 * @access Private
 */
const replaceContact = (req, res, next) => applyUpdate(req, res, next, { partial: false });

/**
 * @desc Partially update a contact
 * @route PATCH /api/contacts/:id
 * @access Private
 */
const updateContact = (req, res, next) => applyUpdate(req, res, next, { partial: true });

/**
 * @desc Soft-delete a contact
 * @route DELETE /api/contacts/:id
 * @access Private
 */
const deleteContact = async (req, res, next) => {
  try {
    const contact = await Contact.findOne({ _id: req.params.id, userId: req.user._id, deletedAt: null });
    if (!contact) {
      throw new ApiError(404, 'Contact not found.', 'CONTACT_NOT_FOUND');
    }
    contact.deletedAt = new Date();
    contact.archived = true;
    await contact.save();
    return sendSuccess(res, { statusCode: 200, message: 'Contact deleted successfully', data: null });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc Toggle a contact's favorite status
 * @route PATCH /api/contacts/:id/favorite
 * @access Private
 */
const toggleFavorite = async (req, res, next) => {
  try {
    const contact = await Contact.findOne({ _id: req.params.id, userId: req.user._id, deletedAt: null });
    if (!contact) {
      throw new ApiError(404, 'Contact not found.', 'CONTACT_NOT_FOUND');
    }
    contact.favorite = !contact.favorite;
    await contact.save();
    return sendSuccess(res, {
      statusCode: 200,
      message: contact.favorite ? 'Contact marked as favorite' : 'Contact removed from favorites',
      data: contact,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc Archive a contact
 * @route PATCH /api/contacts/:id/archive
 * @access Private
 */
const archiveContact = async (req, res, next) => {
  try {
    const contact = await Contact.findOne({ _id: req.params.id, userId: req.user._id, deletedAt: null });
    if (!contact) {
      throw new ApiError(404, 'Contact not found.', 'CONTACT_NOT_FOUND');
    }
    contact.archived = true;
    await contact.save();
    return sendSuccess(res, { statusCode: 200, message: 'Contact archived successfully', data: contact });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc Restore an archived contact
 * @route PATCH /api/contacts/:id/restore
 * @access Private
 */
const restoreContact = async (req, res, next) => {
  try {
    const contact = await Contact.findOne({ _id: req.params.id, userId: req.user._id, deletedAt: null });
    if (!contact) {
      throw new ApiError(404, 'Contact not found.', 'CONTACT_NOT_FOUND');
    }
    contact.archived = false;
    await contact.save();
    return sendSuccess(res, { statusCode: 200, message: 'Contact restored successfully', data: contact });
  } catch (err) {
    next(err);
  }
};

module.exports = {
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
};
