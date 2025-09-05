const Destination = require('../models/Destination');
const AuditLog = require('../models/AuditLog');
const ApiResponse = require('../utils/apiResponse');
const logger = require('../utils/logger');
const { validateDestinationCreate, validateDestinationUpdate, validateDestinationQuery } = require('../validation/destinationValidation');

class DestinationController {
  // Create new destination
  static async createDestination(req, res, next) {
    try {
      const { error, value } = validateDestinationCreate(req.body);
      if (error) {
        return res.status(400).json(
          ApiResponse.error('Validation failed', error.details.map(d => d.message))
        );
      }

      const destination = await Destination.create({
        ...value,
        account: req.user.account,
        createdBy: req.user.userId
      });

      await destination.populate('account', 'name');
      await destination.populate('createdBy', 'firstName lastName');

      // Log creation
      await AuditLog.logAction({
        action: 'CREATE',
        entity: 'DESTINATION',
        entityId: destination._id,
        userId: req.user.userId,
        account: req.user.account,
        ipAddress: req.ip,
        userAgent: req.get('User-Agent'),
        details: { 
          name: destination.name, 
          type: destination.type,
          city: destination.address.city
        }
      });

      logger.info(`Destination created: ${destination.name}`);

      res.status(201).json(
        ApiResponse.success('Destination created successfully', destination)
      );
    } catch (error) {
      logger.error('Create destination error:', error);
      next(error);
    }
  }

  // Get destinations with advanced filtering
  static async getDestinations(req, res, next) {
    try {
      const { error, value } = validateDestinationQuery(req.query);
      if (error) {
        return res.status(400).json(
          ApiResponse.error('Invalid query parameters', error.details.map(d => d.message))
        );
      }

      const {
        page = 1,
        limit = 10,
        sortBy = 'createdAt',
        sortOrder = 'desc',
        search,
        type,
        city,
        country,
        rating,
        isActive,
        longitude,
        latitude,
        radius = 10
      } = value;

      // Build filter object
      const filter = { account: req.user.account };
      
      if (search) {
        filter.$or = [
          { name: { $regex: search, $options: 'i' } },
          { description: { $regex: search, $options: 'i' } }
        ];
      }
      
      if (type) filter.type = type;
      if (city) filter['address.city'] = { $regex: city, $options: 'i' };
      if (country) filter['address.country'] = { $regex: country, $options: 'i' };
      if (rating) filter.rating = { $gte: parseFloat(rating) };
      if (isActive !== undefined) filter.isActive = isActive;

      // Geospatial query for nearby destinations
      if (longitude && latitude) {
        filter.location = {
          $near: {
            $geometry: {
              type: 'Point',
              coordinates: [parseFloat(longitude), parseFloat(latitude)]
            },
            $maxDistance: radius * 1000 // Convert km to meters
          }
        };
      }

      const skip = (page - 1) * limit;
      const sortOption = { [sortBy]: sortOrder === 'desc' ? -1 : 1 };

      const [destinations, total] = await Promise.all([
        Destination.find(filter)
          .populate('account', 'name')
          .populate('createdBy', 'firstName lastName')
          .sort(sortOption)
          .skip(skip)
          .limit(limit),
        Destination.countDocuments(filter)
      ]);

      res.status(200).json(
        ApiResponse.success('Destinations retrieved successfully', {
          destinations,
          pagination: {
            currentPage: page,
            totalPages: Math.ceil(total / limit),
            totalItems: total,
            itemsPerPage: limit
          }
        })
      );
    } catch (error) {
      logger.error('Get destinations error:', error);
      next(error);
    }
  }

  // Get destination by ID
  static async getDestinationById(req, res, next) {
    try {
      const { id } = req.params;

      const destination = await Destination.findOne({ 
        _id: id, 
        account: req.user.account 
      })
        .populate('account', 'name')
        .populate('createdBy', 'firstName lastName');

      if (!destination) {
        return res.status(404).json(
          ApiResponse.error('Destination not found')
        );
      }

      res.status(200).json(
        ApiResponse.success('Destination retrieved successfully', destination)
      );
    } catch (error) {
      logger.error('Get destination error:', error);
      next(error);
    }
  }

  // Update destination
  static async updateDestination(req, res, next) {
    try {
      const { id } = req.params;
      const { error, value } = validateDestinationUpdate(req.body);
      
      if (error) {
        return res.status(400).json(
          ApiResponse.error('Validation failed', error.details.map(d => d.message))
        );
      }

      const destination = await Destination.findOne({ 
        _id: id, 
        account: req.user.account 
      });

      if (!destination) {
        return res.status(404).json(
          ApiResponse.error('Destination not found')
        );
      }

      const previousValues = destination.toObject();
      
      Object.assign(destination, value);
      await destination.save();

      await destination.populate('account', 'name');
      await destination.populate('createdBy', 'firstName lastName');

      // Log update
      await AuditLog.logAction({
        action: 'UPDATE',
        entity: 'DESTINATION',
        entityId: destination._id,
        userId: req.user.userId,
        account: req.user.account,
        ipAddress: req.ip,
        userAgent: req.get('User-Agent'),
        previousValues,
        newValues: destination.toObject()
      });

      logger.info(`Destination updated: ${destination.name}`);

      res.status(200).json(
        ApiResponse.success('Destination updated successfully', destination)
      );
    } catch (error) {
      logger.error('Update destination error:', error);
      next(error);
    }
  }

  // Delete destination
  static async deleteDestination(req, res, next) {
    try {
      const { id } = req.params;

      const destination = await Destination.findOne({ 
        _id: id, 
        account: req.user.account 
      });

      if (!destination) {
        return res.status(404).json(
          ApiResponse.error('Destination not found')
        );
      }

      await Destination.findByIdAndDelete(id);

      // Log deletion
      await AuditLog.logAction({
        action: 'DELETE',
        entity: 'DESTINATION',
        entityId: id,
        userId: req.user.userId,
        account: req.user.account,
        ipAddress: req.ip,
        userAgent: req.get('User-Agent'),
        details: { name: destination.name, type: destination.type }
      });

      logger.info(`Destination deleted: ${destination.name}`);

      res.status(200).json(
        ApiResponse.success('Destination deleted successfully')
      );
    } catch (error) {
      logger.error('Delete destination error:', error);
      next(error);
    }
  }

  // Get nearby destinations
  static async getNearbyDestinations(req, res, next) {
    try {
      const { longitude, latitude, radius = 10, type } = req.query;

      if (!longitude || !latitude) {
        return res.status(400).json(
          ApiResponse.error('Longitude and latitude are required')
        );
      }

      const query = {
        location: {
          $near: {
            $geometry: {
              type: 'Point',
              coordinates: [parseFloat(longitude), parseFloat(latitude)]
            },
            $maxDistance: radius * 1000 // Convert km to meters
          }
        },
        isActive: true
      };

      if (type) query.type = type;

      const destinations = await Destination.find(query)
        .populate('account', 'name')
        .limit(20);

      res.status(200).json(
        ApiResponse.success('Nearby destinations retrieved successfully', destinations)
      );
    } catch (error) {
      logger.error('Get nearby destinations error:', error);
      next(error);
    }
  }
}

module.exports = DestinationController;