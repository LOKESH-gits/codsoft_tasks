const { validationResult } = require('express-validator');
const { ApiError } = require('../utils/apiResponse');

/**
 * Runs after express-validator chains. Collects field-level errors into
 * the standard { field, message } shape and rejects with 422.
 */
const validate = (req, _res, next) => {
  const result = validationResult(req);
  if (result.isEmpty()) return next();

  const errors = result.array({ onlyFirstError: true }).map((e) => ({
    field: e.path,
    message: e.msg,
  }));

  next(new ApiError(422, 'Validation failed', 'VALIDATION_ERROR', errors));
};

module.exports = { validate };
