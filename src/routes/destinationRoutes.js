const express = require('express');
const DestinationController = require('../controllers/destinationController');
const authMiddleware = require('../middleware/auth');
const permissionMiddleware = require('../middleware/permissions');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Destinations
 *   description: Destination management operations
 */

// Apply authentication to all routes
router.use(authMiddleware);

/**
 * @swagger
 * /api/destinations:
 *   post:
 *     summary: Create a new destination
 *     tags: [Destinations]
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
 *               - type
 *               - location
 *               - address
 *             properties:
 *               name:
 *                 type: string
 *               type:
 *                 type: string
 *                 enum: [HOTEL, RESTAURANT, ATTRACTION, TRANSPORT]
 *               location:
 *                 type: object
 *                 properties:
 *                   coordinates:
 *                     type: array
 *                     items:
 *                       type: number
 *               address:
 *                 type: object
 *                 properties:
 *                   city:
 *                     type: string
 *                   country:
 *                     type: string
 *     responses:
 *       201:
 *         description: Destination created successfully
 */
router.post('/', permissionMiddleware(['destinations:create']), DestinationController.createDestination);

/**
 * @swagger
 * /api/destinations:
 *   get:
 *     summary: Get destinations with filtering
 *     tags: [Destinations]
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
 *         name: type
 *         schema:
 *           type: string
 *           enum: [HOTEL, RESTAURANT, ATTRACTION, TRANSPORT]
 *       - in: query
 *         name: city
 *         schema:
 *           type: string
 *       - in: query
 *         name: longitude
 *         schema:
 *           type: number
 *       - in: query
 *         name: latitude
 *         schema:
 *           type: number
 *       - in: query
 *         name: radius
 *         schema:
 *           type: number
 *           description: Search radius in kilometers
 *     responses:
 *       200:
 *         description: Destinations retrieved successfully
 */
router.get('/', permissionMiddleware(['destinations:read']), DestinationController.getDestinations);

/**
 * @swagger
 * /api/destinations/nearby:
 *   get:
 *     summary: Get nearby destinations
 *     tags: [Destinations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: longitude
 *         required: true
 *         schema:
 *           type: number
 *       - in: query
 *         name: latitude
 *         required: true
 *         schema:
 *           type: number
 *       - in: query
 *         name: radius
 *         schema:
 *           type: number
 *           default: 10
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *           enum: [HOTEL, RESTAURANT, ATTRACTION, TRANSPORT]
 *     responses:
 *       200:
 *         description: Nearby destinations retrieved successfully
 */
router.get('/nearby', permissionMiddleware(['destinations:read']), DestinationController.getNearbyDestinations);

router.get('/:id', permissionMiddleware(['destinations:read']), DestinationController.getDestinationById);
router.put('/:id', permissionMiddleware(['destinations:update']), DestinationController.updateDestination);
router.delete('/:id', permissionMiddleware(['destinations:delete']), DestinationController.deleteDestination);

module.exports = router;