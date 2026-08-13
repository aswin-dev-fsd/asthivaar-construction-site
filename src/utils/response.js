/**
 * Formats a successful API response using the standard envelope structure.
 * 
 * @param {object} res Express response object
 * @param {object|array} data Payload body
 * @param {object} meta Optional metadata (pagination, metrics, config version)
 * @param {number} statusCode HTTP status code (default 200)
 */
function successResponse(res, data = {}, meta = {}, statusCode = 200) {
  return res.status(statusCode).json({
    success: true,
    data,
    meta: {
      timestamp: new Date().toISOString(),
      ...meta
    },
    error: null
  });
}

/**
 * Formats an error API response using the standard envelope structure.
 * 
 * @param {object} res Express response object
 * @param {string} message Error message
 * @param {string} code Error code string
 * @param {object|array} details Additional error context
 * @param {number} statusCode HTTP status code (default 500)
 */
function errorResponse(res, message = 'Internal Server Error', code = 'INTERNAL_ERROR', details = null, statusCode = 500) {
  return res.status(statusCode).json({
    success: false,
    data: null,
    meta: {
      timestamp: new Date().toISOString()
    },
    error: {
      code,
      message,
      details
    }
  });
}

module.exports = {
  successResponse,
  errorResponse
};
