const { errorResponse } = require('../utils/response');

/**
 * Global Express error handling middleware for cost-calculator.
 */
function errorHandler(err, req, res, next) {
  console.error(`[Error Handler - Calculator] ${req.method} ${req.url}:`, err);

  const statusCode = err.statusCode || 500;
  const message = err.message || 'An unexpected internal server error occurred';
  const code = err.code || 'CALCULATOR_ERROR';

  return errorResponse(res, message, code, err.details || null, statusCode);
}

module.exports = errorHandler;
