const express = require('express');
const AccountController = require('../controllers/accountController');
const authMiddleware = require('../middleware/auth');
const permissionMiddleware = require('../middleware/permissions');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Accounts
 *   description: Account management operations
 */

// Apply authentication to all routes
router.use(authMiddleware);

/**
 * @swagger
 * /api/accounts:
 *   post:
 *     summary: Create a new account
 *     tags: [Accounts]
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
 *               - accountType
 *             properties:
 *               name:
 *                 type: string
 *                 minLength: 3
 *                 maxLength: 100
 *               accountType:
 *                 type: string
 *                 enum: [ENTERPRISE, BUSINESS, INDIVIDUAL]
 *               description:
 *                 type: string
 *                 maxLength: 500
 *     responses:
 *       201:
 *         description: Account created successfully
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 */
router.post('/', permissionMiddleware(['accounts:create']), AccountController.createAccount);

/**
 * @swagger
 * /api/accounts:
 *   get:
 *     summary: Get all accounts
 *     tags: [Accounts]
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
 *         name: search
 *         schema:
 *           type: string
 *       - in: query
 *         name: accountType
 *         schema:
 *           type: string
 *           enum: [ENTERPRISE, BUSINESS, INDIVIDUAL]
 *     responses:
 *       200:
 *         description: Accounts retrieved successfully
 */
router.get('/', permissionMiddleware(['accounts:read']), AccountController.getAccounts);

router.get('/:id', permissionMiddleware(['accounts:read']), AccountController.getAccountById);
router.put('/:id', permissionMiddleware(['accounts:update']), AccountController.updateAccount);
router.delete('/:id', permissionMiddleware(['accounts:delete']), AccountController.deleteAccount);

module.exports = router;