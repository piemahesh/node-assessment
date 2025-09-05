const Joi = require('joi');

const validateDestinationCreate = (data) => {
  const schema = Joi.object({
    name: Joi.string()
      .min(3)
      .max(100)
      .trim()
      .required(),
    type: Joi.string()
      .valid('HOTEL', 'RESTAURANT', 'ATTRACTION', 'TRANSPORT')
      .required(),
    description: Joi.string()
      .max(1000)
      .trim()
      .optional(),
    location: Joi.object({
      type: Joi.string().valid('Point').default('Point'),
      coordinates: Joi.array()
        .items(Joi.number().min(-180).max(180))
        .length(2)
        .required()
        .messages({
          'array.length': 'Coordinates must contain exactly 2 values [longitude, latitude]'
        })
    }).required(),
    address: Joi.object({
      street: Joi.string().trim().optional(),
      city: Joi.string().trim().required(),
      state: Joi.string().trim().optional(),
      zipCode: Joi.string().trim().optional(),
      country: Joi.string().trim().required()
    }).required(),
    rating: Joi.number()
      .min(1)
      .max(5)
      .optional(),
    amenities: Joi.array()
      .items(Joi.string().trim())
      .optional(),
    pricing: Joi.object({
      currency: Joi.string().length(3).optional(),
      priceRange: Joi.string().valid('$', '$$', '$$$', '$$$$').optional(),
      averageCost: Joi.number().min(0).optional()
    }).optional(),
    operatingHours: Joi.object().pattern(
      /^(monday|tuesday|wednesday|thursday|friday|saturday|sunday)$/,
      Joi.object({
        open: Joi.string().pattern(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).optional(),
        close: Joi.string().pattern(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).optional()
      })
    ).optional(),
    contact: Joi.object({
      phone: Joi.string().optional(),
      email: Joi.string().email().optional(),
      website: Joi.string().uri().optional()
    }).optional()
  });

  return schema.validate(data, { abortEarly: false });
};

const validateDestinationUpdate = (data) => {
  const schema = Joi.object({
    name: Joi.string()
      .min(3)
      .max(100)
      .trim()
      .optional(),
    description: Joi.string()
      .max(1000)
      .trim()
      .optional(),
    location: Joi.object({
      coordinates: Joi.array()
        .items(Joi.number().min(-180).max(180))
        .length(2)
        .optional()
    }).optional(),
    address: Joi.object({
      street: Joi.string().trim().optional(),
      city: Joi.string().trim().optional(),
      state: Joi.string().trim().optional(),
      zipCode: Joi.string().trim().optional(),
      country: Joi.string().trim().optional()
    }).optional(),
    rating: Joi.number()
      .min(1)
      .max(5)
      .optional(),
    amenities: Joi.array()
      .items(Joi.string().trim())
      .optional(),
    pricing: Joi.object({
      currency: Joi.string().length(3).optional(),
      priceRange: Joi.string().valid('$', '$$', '$$$', '$$$$').optional(),
      averageCost: Joi.number().min(0).optional()
    }).optional(),
    isActive: Joi.boolean().optional()
  });

  return schema.validate(data, { abortEarly: false });
};

const validateDestinationQuery = (data) => {
  const schema = Joi.object({
    page: Joi.number().integer().min(1).optional(),
    limit: Joi.number().integer().min(1).max(100).optional(),
    sortBy: Joi.string().valid('name', 'type', 'rating', 'createdAt').optional(),
    sortOrder: Joi.string().valid('asc', 'desc').optional(),
    search: Joi.string().trim().min(1).optional(),
    type: Joi.string().valid('HOTEL', 'RESTAURANT', 'ATTRACTION', 'TRANSPORT').optional(),
    city: Joi.string().trim().optional(),
    country: Joi.string().trim().optional(),
    rating: Joi.number().min(1).max(5).optional(),
    isActive: Joi.boolean().optional(),
    longitude: Joi.number().min(-180).max(180).optional(),
    latitude: Joi.number().min(-90).max(90).optional(),
    radius: Joi.number().min(0.1).max(100).optional()
  });

  return schema.validate(data, { abortEarly: false });
};

module.exports = {
  validateDestinationCreate,
  validateDestinationUpdate,
  validateDestinationQuery
};