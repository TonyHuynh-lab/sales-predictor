const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const { testConnection } = require('./config/database');
const analyticsRoutes = require('./routes/analytics');
const errorHandler = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging middleware
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
    next();
});

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({
        success: true,
        message: 'Server is running',
        timestamp: new Date().toISOString()
    });
});

// API Routes
app.use('/api/analytics', analyticsRoutes);

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        error: 'Route not found'
    });
});

// Error handling middleware (must be last)
app.use(errorHandler);

// Start server
async function startServer() {
    try {
        // Test database connection
        const dbConnected = await testConnection();

        if (!dbConnected) {
            console.error('Failed to connect to database. Please check your configuration.');
            process.exit(1);
        }

        app.listen(PORT, () => {
            console.log('═══════════════════════════════════════');
            console.log('  Sales Predictor API Server');
            console.log('═══════════════════════════════════════');
            console.log(`  Server running on port ${PORT}`);
            console.log(`  Environment: ${process.env.NODE_ENV || 'development'}`);
            console.log('');
            console.log('  Available endpoints:');
            console.log(`  - GET  /api/health`);
            console.log(`  - GET  /api/analytics/sales-overview`);
            console.log(`  - GET  /api/analytics/sales-by-category`);
            console.log(`  - GET  /api/analytics/sales-trends`);
            console.log(`  - GET  /api/analytics/customer-demographics`);
            console.log(`  - GET  /api/analytics/top-customers`);
            console.log(`  - GET  /api/analytics/daily-summary`);
            console.log('═══════════════════════════════════════');
        });
    } catch (error) {
        console.error('Failed to start server:', error);
        process.exit(1);
    }
}

startServer();

module.exports = app;
