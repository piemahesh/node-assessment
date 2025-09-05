const express = require('express');
const AuditLog = require('../models/AuditLog');
const authMiddleware = require('../middleware/auth');
const permissionMiddleware = require('../middleware/permissions');
const ApiResponse = require('../utils/apiResponse');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Logs
 *   description: Audit log operations
 */

router.use(authMiddleware);

/**
 * @swagger
 * /api/logs:
 *   get:
 *     summary: Get audit logs
 *     tags: [Logs]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *       - in: query
 *         name: action
 *         schema:
 *           type: string
 *           enum: [CREATE, UPDATE, DELETE, LOGIN, LOGOUT, VIEW, EXPORT]
 *       - in: query
 *         name: entity
 *         schema:
 *           type: string
 *       - in: query
 *         name: userId
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Audit logs retrieved successfully
 */
router.get('/', permissionMiddleware(['logs:read']), async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 20,
      action,
      entity,
      userId,
      startDate,
      endDate
    } = req.query;

    const filter = {};
    
    if (action) filter.action = action;
    if (entity) filter.entity = entity.toUpperCase();
    if (userId) filter.userId = userId;
    
    if (startDate || endDate) {
      filter.timestamp = {};
      if (startDate) filter.timestamp.$gte = new Date(startDate);
      if (endDate) filter.timestamp.$lte = new Date(endDate);
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [logs, total] = await Promise.all([
      AuditLog.find(filter)
        .populate('userId', 'firstName lastName email')
        .populate('account', 'name')
        .sort({ timestamp: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      AuditLog.countDocuments(filter)
    ]);

    res.status(200).json(
      ApiResponse.success('Audit logs retrieved successfully', {
        logs,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / parseInt(limit)),
          totalItems: total,
          itemsPerPage: parseInt(limit)
        }
      })
    );
  } catch (error) {
    next(error);
  }
});

module.exports = router;