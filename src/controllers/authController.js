const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Role = require('../models/Role');
const AuditLog = require('../models/AuditLog');
const ApiResponse = require('../utils/apiResponse');
const AppError = require('../utils/appError');
const logger = require('../utils/logger');
const { validateRegister, validateLogin } = require('../validation/authValidation');

class AuthController {
  // Generate JWT token
  static generateToken(userId) {
    return jwt.sign({ userId }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || '7d'
    });
  }

  // Register new user
  static async register(req, res, next) {
    try {
      const { error, value } = validateRegister(req.body);
      if (error) {
        return res.status(400).json(
          ApiResponse.error('Validation failed', error.details.map(d => d.message))
        );
      }

      const { email } = value;
      
      // Check if user already exists
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return res.status(409).json(
          ApiResponse.error('User already exists with this email')
        );
      }

      // Get default role (USER)
      let defaultRole = await Role.findOne({ name: 'USER' });
      if (!defaultRole) {
        defaultRole = await Role.create({
          name: 'USER',
          description: 'Default user role',
          permissions: ['users:read', 'destinations:read']
        });
      }

      // Create user
      const user = await User.create({
        ...value,
        role: defaultRole._id
      });

      // Log action
      await AuditLog.logAction({
        action: 'CREATE',
        entity: 'USER',
        entityId: user._id,
        ipAddress: req.ip,
        userAgent: req.get('User-Agent'),
        details: { email: user.email }
      });

      // Generate token
      const token = AuthController.generateToken(user._id);

      // Return user data without password
      const userData = await User.findById(user._id)
        .populate('role', 'name permissions')
        .populate('account', 'name accountType');

      logger.info(`User registered successfully: ${email}`);

      res.status(201).json(
        ApiResponse.success('User registered successfully', {
          token,
          user: userData
        })
      );
    } catch (error) {
      logger.error('Registration error:', error);
      next(error);
    }
  }

  // Login user
  static async login(req, res, next) {
    try {
      const { error, value } = validateLogin(req.body);
      if (error) {
        return res.status(400).json(
          ApiResponse.error('Validation failed', error.details.map(d => d.message))
        );
      }

      const { email, password } = value;

      // Find user and include password for comparison
      const user = await User.findOne({ email, isActive: true })
        .select('+password')
        .populate('role', 'name permissions')
        .populate('account', 'name accountType');

      if (!user || !(await user.comparePassword(password))) {
        await AuditLog.logAction({
          action: 'LOGIN',
          entity: 'USER',
          ipAddress: req.ip,
          userAgent: req.get('User-Agent'),
          status: 'FAILURE',
          details: { email, reason: 'Invalid credentials' }
        });

        return res.status(401).json(
          ApiResponse.error('Invalid email or password')
        );
      }

      // Update last login
      await user.updateLastLogin();

      // Log successful login
      await AuditLog.logAction({
        action: 'LOGIN',
        entity: 'USER',
        userId: user._id,
        account: user.account,
        ipAddress: req.ip,
        userAgent: req.get('User-Agent'),
        details: { email: user.email }
      });

      // Generate token
      const token = AuthController.generateToken(user._id);

      // Remove password from response
      user.password = undefined;

      logger.info(`User logged in successfully: ${email}`);

      res.status(200).json(
        ApiResponse.success('Login successful', {
          token,
          user
        })
      );
    } catch (error) {
      logger.error('Login error:', error);
      next(error);
    }
  }

  // Get current user profile
  static async getProfile(req, res, next) {
    try {
      const user = await User.findById(req.user.userId)
        .populate('role', 'name permissions')
        .populate('account', 'name accountType');

      if (!user) {
        return res.status(404).json(
          ApiResponse.error('User not found')
        );
      }

      res.status(200).json(
        ApiResponse.success('Profile retrieved successfully', user)
      );
    } catch (error) {
      logger.error('Get profile error:', error);
      next(error);
    }
  }

  // Logout user
  static async logout(req, res, next) {
    try {
      // Log logout action
      await AuditLog.logAction({
        action: 'LOGOUT',
        entity: 'USER',
        userId: req.user.userId,
        ipAddress: req.ip,
        userAgent: req.get('User-Agent')
      });

      logger.info(`User logged out: ${req.user.userId}`);

      res.status(200).json(
        ApiResponse.success('Logged out successfully')
      );
    } catch (error) {
      logger.error('Logout error:', error);
      next(error);
    }
  }
}

module.exports = AuthController;