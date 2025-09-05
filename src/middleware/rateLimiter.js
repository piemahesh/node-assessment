const rateLimit = require('express-rate-limit');
const { ipKeyGenerator } = require('express-rate-limit'); // ✅ import helper
const logger = require('../utils/logger');

const rateLimiter = rateLimit({
  windowMs: (process.env.RATE_LIMIT_WINDOW || 15) * 60 * 1000,
  max: process.env.RATE_LIMIT_MAX_REQUESTS || 100,
  message: {
    status: 'error',
    message: 'Too many requests, please try again later.',
    retryAfter: Math.ceil((process.env.RATE_LIMIT_WINDOW || 15) * 60),
  },
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    logger.warn(`Rate limit exceeded for IP: ${req.ip}, User: ${req.user?.userId || 'anonymous'}`);
    res.status(429).json({
      status: 'error',
      message: 'Too many requests, please try again later.',
      retryAfter: Math.ceil((process.env.RATE_LIMIT_WINDOW || 15) * 60),
    });
  },
  keyGenerator: (req) => {
    // ✅ Use userId if available, else safely use ipKeyGenerator
    return req.user?.userId || ipKeyGenerator(req);
  },
  skip: (req) => req.path === '/health', // Skip health checks
});

module.exports = rateLimiter;
