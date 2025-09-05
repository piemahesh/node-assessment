class AppError extends Error {
  constructor(message, statusCode = 500, errors = null) {
    super(message);
    
    this.statusCode = statusCode;
    this.errors = errors;
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }

  // Static methods for common error types
  static badRequest(message = 'Bad Request', errors = null) {
    return new AppError(message, 400, errors);
  }

  static unauthorized(message = 'Unauthorized') {
    return new AppError(message, 401);
  }

  static forbidden(message = 'Forbidden') {
    return new AppError(message, 403);
  }

  static notFound(message = 'Not Found') {
    return new AppError(message, 404);
  }

  static conflict(message = 'Conflict') {
    return new AppError(message, 409);
  }

  static validationError(message = 'Validation Error', errors) {
    return new AppError(message, 422, errors);
  }

  static internalServerError(message = 'Internal Server Error') {
    return new AppError(message, 500);
  }
}

module.exports = AppError;