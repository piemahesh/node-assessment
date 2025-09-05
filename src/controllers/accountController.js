const Account = require('../models/Account');
const User = require('../models/User');
const AuditLog = require('../models/AuditLog');
const ApiResponse = require('../utils/apiResponse');
const logger = require('../utils/logger');
const { validateAccountCreate, validateAccountUpdate } = require('../validation/accountValidation');

class AccountController {
  // Create new account
  static async createAccount(req, res, next) {
    try {
      const { error, value } = validateAccountCreate(req.body);
      if (error) {
        return res.status(400).json(
          ApiResponse.error('Validation failed', error.details.map(d => d.message))
        );
      }

      const account = await Account.create(value);

      // Log creation
      await AuditLog.logAction({
        action: 'CREATE',
        entity: 'ACCOUNT',
        entityId: account._id,
        userId: req.user.userId,
        account: req.user.account,
        ipAddress: req.ip,
        userAgent: req.get('User-Agent'),
        details: { accountName: account.name, accountType: account.accountType }
      });

      logger.info(`Account created: ${account.name}`);

      res.status(201).json(
        ApiResponse.success('Account created successfully', account)
      );
    } catch (error) {
      logger.error('Create account error:', error);
      next(error);
    }
  }

  // Get all accounts
  static async getAccounts(req, res, next) {
    try {
      const {
        page = 1,
        limit = 10,
        sortBy = 'createdAt',
        sortOrder = 'desc',
        search,
        accountType,
        isActive
      } = req.query;

      // Build filter
      const filter = {};
      if (search) {
        filter.name = { $regex: search, $options: 'i' };
      }
      if (accountType) filter.accountType = accountType;
      if (isActive !== undefined) filter.isActive = isActive === 'true';

      // Pagination
      const skip = (parseInt(page) - 1) * parseInt(limit);
      const sortOption = { [sortBy]: sortOrder === 'desc' ? -1 : 1 };

      const [accounts, total] = await Promise.all([
        Account.find(filter)
          .populate('memberCount')
          .sort(sortOption)
          .skip(skip)
          .limit(parseInt(limit)),
        Account.countDocuments(filter)
      ]);

      res.status(200).json(
        ApiResponse.success('Accounts retrieved successfully', {
          accounts,
          pagination: {
            currentPage: parseInt(page),
            totalPages: Math.ceil(total / parseInt(limit)),
            totalItems: total,
            itemsPerPage: parseInt(limit)
          }
        })
      );
    } catch (error) {
      logger.error('Get accounts error:', error);
      next(error);
    }
  }

  // Get account by ID
  static async getAccountById(req, res, next) {
    try {
      const { id } = req.params;

      const account = await Account.findById(id).populate('memberCount');
      if (!account) {
        return res.status(404).json(
          ApiResponse.error('Account not found')
        );
      }

      // Get account members
      const members = await User.find({ account: id })
        .populate('role', 'name')
        .select('firstName lastName email isActive lastLogin');

      res.status(200).json(
        ApiResponse.success('Account retrieved successfully', {
          account,
          members
        })
      );
    } catch (error) {
      logger.error('Get account error:', error);
      next(error);
    }
  }

  // Update account
  static async updateAccount(req, res, next) {
    try {
      const { id } = req.params;
      const { error, value } = validateAccountUpdate(req.body);
      
      if (error) {
        return res.status(400).json(
          ApiResponse.error('Validation failed', error.details.map(d => d.message))
        );
      }

      const account = await Account.findById(id);
      if (!account) {
        return res.status(404).json(
          ApiResponse.error('Account not found')
        );
      }

      const previousValues = account.toObject();
      
      Object.assign(account, value);
      await account.save();

      // Log update
      await AuditLog.logAction({
        action: 'UPDATE',
        entity: 'ACCOUNT',
        entityId: account._id,
        userId: req.user.userId,
        account: req.user.account,
        ipAddress: req.ip,
        userAgent: req.get('User-Agent'),
        previousValues,
        newValues: account.toObject()
      });

      logger.info(`Account updated: ${account.name}`);

      res.status(200).json(
        ApiResponse.success('Account updated successfully', account)
      );
    } catch (error) {
      logger.error('Update account error:', error);
      next(error);
    }
  }

  // Delete account
  static async deleteAccount(req, res, next) {
    try {
      const { id } = req.params;

      const account = await Account.findById(id);
      if (!account) {
        return res.status(404).json(
          ApiResponse.error('Account not found')
        );
      }

      // Check if account has active users
      const activeUsers = await User.countDocuments({ account: id, isActive: true });
      if (activeUsers > 0) {
        return res.status(400).json(
          ApiResponse.error('Cannot delete account with active users')
        );
      }

      await Account.findByIdAndDelete(id);

      // Log deletion
      await AuditLog.logAction({
        action: 'DELETE',
        entity: 'ACCOUNT',
        entityId: id,
        userId: req.user.userId,
        account: req.user.account,
        ipAddress: req.ip,
        userAgent: req.get('User-Agent'),
        details: { accountName: account.name }
      });

      logger.info(`Account deleted: ${account.name}`);

      res.status(200).json(
        ApiResponse.success('Account deleted successfully')
      );
    } catch (error) {
      logger.error('Delete account error:', error);
      next(error);
    }
  }
}

module.exports = AccountController;