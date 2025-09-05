const Joi = require('joi');

const validateAccountCreate = (data) => {
  const schema = Joi.object({
    name: Joi.string()
      .min(3)
      .max(100)
      .trim()
      .required(),
    accountType: Joi.string()
      .valid('ENTERPRISE', 'BUSINESS', 'INDIVIDUAL')
      .required(),
    description: Joi.string()
      .max(500)
      .trim()
      .optional(),
    settings: Joi.object({
      timezone: Joi.string().optional(),
      currency: Joi.string().length(3).optional(),
      language: Joi.string().length(2).optional(),
      notifications: Joi.object({
        email: Joi.boolean().optional(),
        sms: Joi.boolean().optional(),
        push: Joi.boolean().optional()
      }).optional()
    }).optional(),
    subscriptionPlan: Joi.string()
      .valid('FREE', 'BASIC', 'PREMIUM', 'ENTERPRISE')
      .optional(),
    billingInfo: Joi.object({
      companyName: Joi.string().trim().optional(),
      taxId: Joi.string().trim().optional(),
      billingAddress: Joi.object({
        street: Joi.string().trim().optional(),
        city: Joi.string().trim().optional(),
        state: Joi.string().trim().optional(),
        zipCode: Joi.string().trim().optional(),
        country: Joi.string().trim().optional()
      }).optional()
    }).optional()
  });

  return schema.validate(data, { abortEarly: false });
};

const validateAccountUpdate = (data) => {
  const schema = Joi.object({
    name: Joi.string()
      .min(3)
      .max(100)
      .trim()
      .optional(),
    description: Joi.string()
      .max(500)
      .trim()
      .optional(),
    settings: Joi.object({
      timezone: Joi.string().optional(),
      currency: Joi.string().length(3).optional(),
      language: Joi.string().length(2).optional(),
      notifications: Joi.object({
        email: Joi.boolean().optional(),
        sms: Joi.boolean().optional(),
        push: Joi.boolean().optional()
      }).optional()
    }).optional(),
    isActive: Joi.boolean().optional(),
    subscriptionPlan: Joi.string()
      .valid('FREE', 'BASIC', 'PREMIUM', 'ENTERPRISE')
      .optional(),
    billingInfo: Joi.object({
      companyName: Joi.string().trim().optional(),
      taxId: Joi.string().trim().optional(),
      billingAddress: Joi.object({
        street: Joi.string().trim().optional(),
        city: Joi.string().trim().optional(),
        state: Joi.string().trim().optional(),
        zipCode: Joi.string().trim().optional(),
        country: Joi.string().trim().optional()
      }).optional()
    }).optional()
  });

  return schema.validate(data, { abortEarly: false });
};

module.exports = {
  validateAccountCreate,
  validateAccountUpdate
};