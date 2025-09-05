const User = require('../models/User');
const Role = require('../models/Role');
const AuditLog = require('../models/AuditLog');
const ApiResponse = require('../utils/apiResponse');
const logger = require('../utils/logger');
const { validateUserUpdate, validateUserQuery } = require('../validation/userValidation');

class UserController {
  // Get all users with filtering, sorting, and pagination
  static async getUsers(req, res, next) {
    try {
      const { error, value } = validateUserQuery(req.query);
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
        isActive,
        role,
        account
      } = value;

      // Build filter object
      const filter = {};
      
      if (search) {
        filter.$or = [
          { firstName: { $regex: search, $options: 'i' } },
          { lastName: { $regex: search, $options: 'i' } },
          { email: { $regex: search, $options: 'i' } }
        ];
      }
      
      if (isActive !== undefined) filter.isActive = isActive;
      if (role) filter.role = role;
      if (account) filter.account = account;

      // Calculate pagination
      const skip = (page - 1) * limit;
      const sortOption = { [sortBy]: sortOrder === 'desc' ? -1 : 1 };

      // Execute query
      const [users, total] = await Promise.all([
        User.find(filter)
          .populate('role', 'name permissions')
          .populate('account', 'name accountType')
          .sort(sortOption)
          .skip(skip)
          .limit(limit),
        User.countDocuments(filter)
      ]);

      const totalPages = Math.ceil(total / limit);

      res.status(200).json(
        ApiResponse.success('Users retrieved successfully', {
          users,
          pagination: {
            currentPage: page,
            totalPages,
            totalItems: total,
            itemsPerPage: limit,
            hasNextPage: page < totalPages,
            hasPrevPage: page > 1
          }
        })
      );
    } catch (error) {
      logger.error('Get users error:', error);
      next(error);
    }
  }

  // Get user by ID
  static async getUserById(req, res, next) {
    try {
      const { id } = req.params;

      const user = await User.findById(id)
        .populate('role', 'name permissions')
        .populate('account', 'name accountType');

      if (!user) {
        return res.status(404).json(
          ApiResponse.error('User not found')
        );
      }

      // Log view action
      await AuditLog.logAction({
        action: 'VIEW',
        entity: 'USER',
        entityId: user._id,
        userId: req.user.userId,
        account: req.user.account,
        ipAddress: req.ip,
        userAgent: req.get('User-Agent')
      });

      res.status(200).json(
        ApiResponse.success('User retrieved successfully', user)
      );
    } catch (error) {
      logger.error('Get user error:', error);
      next(error);
    }
  }

  // Update user
  static async updateUser(req, res, next) {
    try {
      const { id } = req.params;
      const { error, value } = validateUserUpdate(req.body);
      
      if (error) {
        return res.status(400).json(
          ApiResponse.error('Validation failed', error.details.map(d => d.message))
        );
      }

      const user = await User.findById(id);
      if (!user) {
        return res.status(404).json(
          ApiResponse.error('User not found')
        );
      }

      // Store previous values for audit log
      const previousValues = user.toObject();

      // Update user
      Object.assign(user, value);
      await user.save();

      // Populate updated user
      await user.populate('role', 'name permissions');
      await user.populate('account', 'name accountType');

      // Log update action
      await AuditLog.logAction({
        action: 'UPDATE',
        entity: 'USER',
        entityId: user._id,
        userId: req.user.userId,
        account: req.user.account,
        ipAddress: req.ip,
        userAgent: req.get('User-Agent'),
        previousValues,
        newValues: user.toObject()
      });

      logger.info(`User updated: ${user.email}`);

      res.status(200).json(
        ApiResponse.success('User updated successfully', user)
      );
    } catch (error) {
      logger.error('Update user error:', error);
      next(error);
    }
  }

  // Delete user (soft delete)
  static async deleteUser(req, res, next) {
    try {
      const { id } = req.params;

      const user = await User.findById(id);
      if (!user) {
        return res.status(404).json(
          ApiResponse.error('User not found')
        );
      }

      // Prevent deleting own account
      if (user._id.toString() === req.user.userId) {
        return res.status(403).json(
          ApiResponse.error('Cannot delete your own account')
        );
      }

      // Soft delete by deactivating
      user.isActive = false;
      await user.save();

      // Log delete action
      await AuditLog.logAction({
        action: 'DELETE',
        entity: 'USER',
        entityId: user._id,
        userId: req.user.userId,
        account: req.user.account,
        ipAddress: req.ip,
        userAgent: req.get('User-Agent'),
        details: { email: user.email, softDelete: true }
      });

      logger.info(`User deactivated: ${user.email}`);

      res.status(200).json(
        ApiResponse.success('User deleted successfully')
      );
    } catch (error) {
      logger.error('Delete user error:', error);
      next(error);
    }
  }

  // Get user statistics
  static async getUserStats(req, res, next) {
    try {
      const stats = await User.aggregate([
        {
          $group: {
            _id: null,
            totalUsers: { $sum: 1 },
            activeUsers: {
              $sum: { $cond: [{ $eq: ['$isActive', true] }, 1, 0] }
            },
            inactiveUsers: {
              $sum: { $cond: [{ $eq: ['$isActive', false] }, 1, 0] }
            }
          }
        }
      ]);

      const roleStats = await User.aggregate([
        {
          $lookup: {
            from: 'roles',
            localField: 'role',
            foreignField: '_id',
            as: 'roleInfo'
          }
        },
        {
          $unwind: '$roleInfo'
        },
        {
          $group: {
            _id: '$roleInfo.name',
            count: { $sum: 1 }
          }
        },
        {
          $sort: { count: -1 }
        }
      ]);

      res.status(200).json(
        ApiResponse.success('User statistics retrieved successfully', {
          overview: stats[0] || { totalUsers: 0, activeUsers: 0, inactiveUsers: 0 },
          roleDistribution: roleStats
        })
      );
    } catch (error) {
      logger.error('Get user stats error:', error);
      next(error);
    }
  }
}

module.exports = UserController;