class ApiResponse {
  static success(message = 'Operation successful', data = null, meta = null) {
    const response = {
      status: 'success',
      message,
      timestamp: new Date().toISOString()
    };

    if (data !== null) {
      response.data = data;
    }

    if (meta) {
      response.meta = meta;
    }

    return response;
  }

  static error(message = 'An error occurred', errors = null, meta = null) {
    const response = {
      status: 'error',
      message,
      timestamp: new Date().toISOString()
    };

    if (errors) {
      response.errors = Array.isArray(errors) ? errors : [errors];
    }

    if (meta) {
      response.meta = meta;
    }

    return response;
  }

  static warning(message = 'Warning', data = null, warnings = null) {
    const response = {
      status: 'warning',
      message,
      timestamp: new Date().toISOString()
    };

    if (data !== null) {
      response.data = data;
    }

    if (warnings) {
      response.warnings = Array.isArray(warnings) ? warnings : [warnings];
    }

    return response;
  }
}

module.exports = ApiResponse;