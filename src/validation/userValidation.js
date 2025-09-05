const Joi = require('joi');

const validateUserUpdate = (data) => {
  const schema = Joi.object({
    firstName: Joi.string()
      .min(2)
      .max(50)
      .trim()
      .optional(),
    lastName: Joi.string()
      .min(2)
      .max(50)
      .trim()
      .optional(),
    phone: Joi.string()
      .pattern(/^[\+]?[1-9][\d]{0,15}$/)
      .optional()
      .allow('', null),
    dateOfBirth: Joi.date()
      .max('now')
      .optional(),
    address: Joi.object({
      street: Joi.string().trim().optional(),
      city: Joi.string().trim().optional(),
      state: Joi.string().trim().optional(),
      zipCode: Joi.string().trim().optional(),
      country: Joi.string().trim().optional()
    }).optional(),
    isActive: Joi.boolean().optional(),
    role: Joi.string()
      .pattern(/^[0-9a-fA-F]{24}$/)
      .optional()
  });

  return schema.validate(data, { abortEarly: false });
};

const validateUserQuery = (data) => {
  const schema = Joi.object({
    page: Joi.number().integer().min(1).optional(),
    limit: Joi.number().integer().min(1).max(100).optional(),
    sortBy: Joi.string().valid('firstName', 'lastName', 'email', 'createdAt', 'lastLogin').optional(),
    sortOrder: Joi.string().valid('asc', 'desc').optional(),
    search: Joi.string().trim().min(1).optional(),
    isActive: Joi.boolean().optional(),
    role: Joi.string().pattern(/^[0-9a-fA-F]{24}$/).optional(),
    account: Joi.string().pattern(/^[0-9a-fA-F]{24}$/).optional()
  });

  return schema.validate(data, { abortEarly: false });
};

module.exports = {
  validateUserUpdate,
  validateUserQuery
};