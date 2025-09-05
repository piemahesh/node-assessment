const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ApiResponse = require('../utils/apiResponse');
const AppError = require('../utils/appError');

const authMiddleware = async (req, res, next) => {
  try {
    // Get token from header
    const authHeader = req.header('Authorization');
    const token = authHeader && authHeader.startsWith('Bearer ') 
      ? authHeader.substring(7) 
      : null;

    if (!token) {
      return res.status(401).json(
        ApiResponse.error('Access denied. No token provided.')
      );
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Get user from database
    const user = await User.findById(decoded.userId)
      .populate('role', 'name permissions')
      .populate('account', 'name accountType');

    if (!user) {
      return res.status(401).json(
        ApiResponse.error('Invalid token. User not found.')
      );
    }

    if (!user.isActive) {
      return res.status(401).json(
        ApiResponse.error('Account has been deactivated.')
      );
    }

    // Add user info to request object
    req.user = {
      userId: user._id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      account: user.account?._id,
      accountName: user.account?.name,
      permissions: user.role?.permissions || []
    };

    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json(
        ApiResponse.error('Invalid token.')
      );
    } else if (error.name === 'TokenExpiredError') {
      return res.status(401).json(
        ApiResponse.error('Token has expired.')
      );
    }
    
    next(error);
  }
};

module.exports = authMiddleware;