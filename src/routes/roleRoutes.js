const express = require('express');
const Role = require('../models/Role');
const authMiddleware = require('../middleware/auth');
const permissionMiddleware = require('../middleware/permissions');
const ApiResponse = require('../utils/apiResponse');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Roles
 *   description: Role management operations
 */

router.use(authMiddleware);

/**
 * @swagger
 * /api/roles:
 *   get:
 *     summary: Get all roles
 *     tags: [Roles]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Roles retrieved successfully
 */
router.get('/', permissionMiddleware(['roles:read']), async (req, res, next) => {
  try {
    const roles = await Role.find({ isActive: true })
      .populate('userCount')
      .sort({ level: 1, name: 1 });

    res.status(200).json(
      ApiResponse.success('Roles retrieved successfully', roles)
    );
  } catch (error) {
    next(error);
  }
});

/**
 * @swagger
 * /api/roles:
 *   post:
 *     summary: Create a new role
 *     tags: [Roles]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - permissions
 *             properties:
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *               permissions:
 *                 type: array
 *                 items:
 *                   type: string
 *               level:
 *                 type: number
 *     responses:
 *       201:
 *         description: Role created successfully
 */
router.post('/', permissionMiddleware(['roles:create']), async (req, res, next) => {
  try {
    const role = await Role.create(req.body);
    res.status(201).json(
      ApiResponse.success('Role created successfully', role)
    );
  } catch (error) {
    next(error);
  }
});

router.get('/:id', permissionMiddleware(['roles:read']), async (req, res, next) => {
  try {
    const role = await Role.findById(req.params.id).populate('userCount');
    if (!role) {
      return res.status(404).json(ApiResponse.error('Role not found'));
    }
    res.status(200).json(ApiResponse.success('Role retrieved successfully', role));
  } catch (error) {
    next(error);
  }
});

module.exports = router;