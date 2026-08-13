const express = require('express');
const router = express.Router();
const { handleGetCategories, handleGetSchema, handleComputeEstimate } = require('../controllers/calculatorController');

// Route definitions
router.get('/categories', handleGetCategories);
router.get('/schema/:category', handleGetSchema);
router.post('/estimate', handleComputeEstimate);

module.exports = router;
