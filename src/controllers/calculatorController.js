const { successResponse, errorResponse } = require('../utils/response');
const { getAllCategories, getCategoryConfig, computeEstimate } = require('../services/calculatorEngine');

/**
 * Endpoint GET /api/v1/calculator/categories
 * Returns list of available calculator categories
 */
function handleGetCategories(req, res, next) {
  try {
    const categories = getAllCategories();
    return successResponse(res, categories, { total: categories.length }, 200);
  } catch (err) {
    next(err);
  }
}

/**
 * Endpoint GET /api/v1/calculator/schema/:category
 * Returns field schema for dynamic frontend form generation
 */
function handleGetSchema(req, res, next) {
  try {
    const categorySlug = req.params.category;
    const config = getCategoryConfig(categorySlug);

    // Filter out internal formulas for clean public schema
    const publicSchema = {
      category: config.category,
      title: config.title,
      version: config.version,
      currency: config.currency,
      fields: config.fields,
      tax_percent: config.tax_percent
    };

    return successResponse(res, publicSchema, { category: categorySlug }, 200);
  } catch (err) {
    next(err);
  }
}

/**
 * Endpoint POST /api/v1/calculator/estimate
 * Body: { category: "roofing", inputs: { area: 1200, material: "tin" } }
 */
function handleComputeEstimate(req, res, next) {
  try {
    const { category, inputs } = req.body;

    if (!category) {
      return errorResponse(res, "Field 'category' is required", 'MISSING_CATEGORY', null, 400);
    }
    if (!inputs || typeof inputs !== 'object') {
      return errorResponse(res, "Field 'inputs' object is required", 'MISSING_INPUTS', null, 400);
    }

    const estimate = computeEstimate(category, inputs);

    return successResponse(res, estimate, {
      category: category,
      version: estimate.config_metadata.version
    }, 200);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  handleGetCategories,
  handleGetSchema,
  handleComputeEstimate
};
