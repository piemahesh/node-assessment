const ApiResponse = require('../utils/apiResponse');

const permissionMiddleware = (requiredPermissions = []) => {
  return (req, res, next) => {
    // Check if user is authenticated
    if (!req.user) {
      return res.status(401).json(
        ApiResponse.error('Authentication required')
      );
    }

    const userPermissions = req.user.permissions || [];
    
    // Check for admin permission (grants all access)
    if (userPermissions.includes('admin:all')) {
      return next();
    }

    // Check if user has at least one of the required permissions
    const hasPermission = requiredPermissions.some(permission => 
      userPermissions.includes(permission)
    );

    if (!hasPermission && requiredPermissions.length > 0) {
      return res.status(403).json(
        ApiResponse.error(
          'Insufficient permissions', 
          { required: requiredPermissions, userPermissions }
        )
      );
    }

    next();
  };
};

module.exports = permissionMiddleware;