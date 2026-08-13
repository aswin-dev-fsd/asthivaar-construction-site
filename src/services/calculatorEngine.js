const path = require('path');
const fs = require('fs');
const { Parser } = require('expr-eval');

const configDir = path.join(__dirname, '../config');

/**
 * Loads a category JSON configuration by slug.
 */
function getCategoryConfig(categorySlug) {
  const filePath = path.join(configDir, `${categorySlug}.json`);
  if (!fs.existsSync(filePath)) {
    const error = new Error(`Category config '${categorySlug}' not found.`);
    error.statusCode = 404;
    error.code = 'CATEGORY_NOT_FOUND';
    throw error;
  }
  const rawData = fs.readFileSync(filePath, 'utf8');
  return JSON.parse(rawData);
}

/**
 * Returns a list of all active calculator categories.
 */
function getAllCategories() {
  const files = fs.readdirSync(configDir).filter(f => f.endsWith('.json'));
  return files.map(file => {
    const rawData = fs.readFileSync(path.join(configDir, file), 'utf8');
    const json = JSON.parse(rawData);
    return {
      category: json.category,
      title: json.title,
      version: json.version,
      currency: json.currency
    };
  });
}

/**
 * Evaluates an estimate calculation pipeline for a category.
 * 
 * @param {string} categorySlug Category slug name
 * @param {object} userInputs Field key-value inputs provided by user
 */
function computeEstimate(categorySlug, userInputs) {
  const config = getCategoryConfig(categorySlug);
  const parser = new Parser();

  // STAGE 1: Input Validation
  const validatedInputs = {};
  config.fields.forEach(field => {
    const val = userInputs[field.id];
    if (field.required && (val === undefined || val === null || val === '')) {
      const err = new Error(`Missing required field '${field.label}' (${field.id})`);
      err.statusCode = 400;
      err.code = 'INVALID_INPUT';
      throw err;
    }

    if (field.type === 'number') {
      const numVal = parseFloat(val);
      if (isNaN(numVal)) {
        const err = new Error(`Field '${field.label}' must be a valid number`);
        err.statusCode = 400;
        err.code = 'INVALID_INPUT';
        throw err;
      }
      if (field.min !== undefined && numVal < field.min) {
        const err = new Error(`Field '${field.label}' cannot be less than ${field.min}`);
        err.statusCode = 400;
        err.code = 'INVALID_INPUT';
        throw err;
      }
      if (field.max !== undefined && numVal > field.max) {
        const err = new Error(`Field '${field.label}' cannot exceed ${field.max}`);
        err.statusCode = 400;
        err.code = 'INVALID_INPUT';
        throw err;
      }
      validatedInputs[field.id] = numVal;
    } else if (field.type === 'select') {
      if (field.options && !field.options.includes(val)) {
        const err = new Error(`Invalid option '${val}' for '${field.label}'. Expected one of: ${field.options.join(', ')}`);
        err.statusCode = 400;
        err.code = 'INVALID_INPUT';
        throw err;
      }
      validatedInputs[field.id] = val;
    }
  });

  // Prepare evaluation context
  const evalContext = {
    ...validatedInputs,
    rate_tables: config.rate_tables || {}
  };

  // STAGE 2: Line Items Evaluation
  const lineItems = [];
  let baseSubtotal = 0;

  config.line_items.forEach(item => {
    try {
      // Pre-process formula string to resolve rate_tables[field_name] lookups
      let processedFormula = item.formula.replace(/rate_tables\[([a-zA-Z0-9_]+)\]/g, (match, fieldId) => {
        const selectedKey = validatedInputs[fieldId];
        if (config.rate_tables && config.rate_tables[selectedKey] !== undefined) {
          return config.rate_tables[selectedKey];
        }
        return 0;
      });

      const expr = parser.parse(processedFormula);
      const amount = Math.round(expr.evaluate(evalContext));
      evalContext[item.id] = amount; // allow downstream formulas to reference earlier line items

      lineItems.push({
        id: item.id,
        label: item.label,
        amount: amount
      });
      baseSubtotal += amount;
    } catch (e) {
      console.error(`Error evaluating formula for line item '${item.id}':`, e);
      const err = new Error(`Calculation error in formula for '${item.label}'`);
      err.statusCode = 500;
      err.code = 'FORMULA_EVALUATION_ERROR';
      throw err;
    }
  });

  evalContext['subtotal'] = baseSubtotal;

  // STAGE 3: Adjustments & Multipliers
  const appliedAdjustments = [];
  let adjustedSubtotal = baseSubtotal;

  if (config.adjustments && Array.isArray(config.adjustments)) {
    config.adjustments.forEach(adj => {
      let applies = false;
      if (adj.applies_if) {
        try {
          applies = parser.parse(adj.applies_if).evaluate(evalContext);
        } catch (e) {
          applies = false;
        }
      }

      if (applies) {
        const previousTotal = adjustedSubtotal;
        adjustedSubtotal = Math.round(adjustedSubtotal * (adj.multiplier || 1.0));
        const diff = adjustedSubtotal - previousTotal;

        appliedAdjustments.push({
          id: adj.id,
          label: adj.label,
          multiplier: adj.multiplier,
          amount_added: diff
        });
      }
    });
  }

  // STAGE 4: Safety Rails Clamping
  let clamped = false;
  let preClampTotal = adjustedSubtotal;
  const safety = config.safety_limits || {};

  if (safety.min_total && adjustedSubtotal < safety.min_total) {
    adjustedSubtotal = safety.min_total;
    clamped = true;
  } else if (safety.max_total && adjustedSubtotal > safety.max_total) {
    adjustedSubtotal = safety.max_total;
    clamped = true;
  }

  // STAGE 5: Tax & Final Formatting
  const taxPercent = config.tax_percent || 0;
  const taxAmount = Math.round(adjustedSubtotal * (taxPercent / 100));
  const grandTotal = adjustedSubtotal + taxAmount;

  return {
    estimate_id: 'est_' + Date.now().toString(36) + Math.random().toString(36).substr(2, 4),
    category: config.category,
    title: config.title,
    currency: config.currency,
    inputs: validatedInputs,
    itemized_breakdown: {
      line_items: lineItems,
      base_subtotal: baseSubtotal,
      adjustments: appliedAdjustments,
      adjusted_subtotal: adjustedSubtotal,
      tax: {
        percent: taxPercent,
        amount: taxAmount
      },
      grand_total: grandTotal
    },
    safety_rail_applied: clamped,
    config_metadata: {
      version: config.version,
      category_slug: config.category
    }
  };
}

module.exports = {
  getCategoryConfig,
  getAllCategories,
  computeEstimate
};
