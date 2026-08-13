const express = require('express');
const cors = require('cors');
const path = require('path');
const calculatorRoutes = require('./routes/calculatorRoutes');
const errorHandler = require('./middleware/errorHandler');
const { successResponse } = require('./utils/response');

const app = express();

// Basic Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve frontend static UI files
app.use(express.static(path.join(__dirname, '../public')));

// Health check endpoint
app.get('/health', (req, res) => {
  return successResponse(res, { status: 'UP', service: 'cost-calculator' }, {}, 200);
});

// API Routes
app.use('/api/v1/calculator', calculatorRoutes);

// Global Error Handler
app.use(errorHandler);

// Server listener (if run directly)
const PORT = process.env.PORT || 3002;
if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    console.log(`[Cost Calculator] Server running on http://localhost:${PORT}`);
  });
}

module.exports = app;
