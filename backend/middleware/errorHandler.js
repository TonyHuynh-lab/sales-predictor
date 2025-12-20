// Global error handler middleware
function errorHandler(err, req, res, next) {
    console.error('Error:', err);

    // Default error
    let statusCode = err.statusCode || 500;
    let message = err.message || 'Internal Server Error';

    // MySQL specific errors
    if (err.code === 'ER_NO_SUCH_TABLE') {
        statusCode = 500;
        message = 'Database table not found. Please ensure database is seeded.';
    } else if (err.code === 'ECONNREFUSED') {
        statusCode = 503;
        message = 'Database connection refused. Please check if MySQL is running.';
    }

    res.status(statusCode).json({
        success: false,
        error: message,
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    });
}

module.exports = errorHandler;
