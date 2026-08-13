const { computeEstimate, getAllCategories, getCategoryConfig } = require('../src/services/calculatorEngine');

describe('Cost Calculator Engine Tests', () => {

  test('Retrieve all 6 configured categories', () => {
    const categories = getAllCategories();
    expect(categories.length).toBe(6);
    const slugs = categories.map(c => c.category);
    expect(slugs).toContain('construction');
    expect(slugs).toContain('interior');
    expect(slugs).toContain('architectural');
    expect(slugs).toContain('roofing');
    expect(slugs).toContain('kiosk');
    expect(slugs).toContain('prebuilt');
  });

  test('Construction calculation with multi-floor adjustment (+8%)', () => {
    const result = computeEstimate('construction', {
      built_up_area: 1000,
      quality_tier: 'standard', // rate = 1999 -> subtotal = 1,999,000
      floors: 2 // applies +8% adjustment
    });

    expect(result.category).toBe('construction');
    expect(result.inputs.built_up_area).toBe(1000);
    expect(result.itemized_breakdown.line_items.length).toBe(3);
    expect(result.itemized_breakdown.adjustments.length).toBe(1);
    expect(result.itemized_breakdown.adjustments[0].multiplier).toBe(1.08);
    expect(result.itemized_breakdown.grand_total).toBeGreaterThan(0);
  });

  test('Roofing calculation across categories', () => {
    const result = computeEstimate('roofing', {
      roof_area: 1000,
      material: 'galvalume_metal'
    });

    expect(result.category).toBe('roofing');
    expect(result.itemized_breakdown.grand_total).toBeGreaterThan(100000);
  });

  test('Safety rails clamping minimum boundary', () => {
    const config = getCategoryConfig('kiosk');
    const minLimit = config.safety_limits.min_total;

    // Minimum inputs that produce small base total
    const result = computeEstimate('kiosk', {
      kiosk_size: '6x6',
      kiosk_type: 'indoor_mall'
    });

    expect(result.itemized_breakdown.adjusted_subtotal).toBeGreaterThanOrEqual(minLimit);
  });

  test('Invalid field validation error', () => {
    expect(() => {
      computeEstimate('construction', {
        built_up_area: 10 // Below min 500
      });
    }).toThrow();
  });

});
