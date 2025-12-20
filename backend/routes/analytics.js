const express = require('express');
const router = express.Router();
const { pool } = require('../config/database');

// GET /api/analytics/sales-overview
// Returns: total sales, revenue, customer count, avg order value
router.get('/sales-overview', async (req, res, next) => {
    try {
        const [results] = await pool.query(`
      SELECT 
        COUNT(*) as total_transactions,
        SUM(total_amount) as total_revenue,
        AVG(total_amount) as avg_order_value,
        COUNT(DISTINCT customer_id) as unique_customers,
        MIN(transaction_date) as first_transaction,
        MAX(transaction_date) as last_transaction
      FROM transactions
    `);

        res.json({
            success: true,
            data: {
                totalTransactions: results[0].total_transactions,
                totalRevenue: parseFloat(results[0].total_revenue),
                avgOrderValue: parseFloat(results[0].avg_order_value),
                uniqueCustomers: results[0].unique_customers,
                dateRange: {
                    start: results[0].first_transaction,
                    end: results[0].last_transaction
                }
            }
        });
    } catch (error) {
        next(error);
    }
});

// GET /api/analytics/sales-by-category
// Returns: sales breakdown by product category
router.get('/sales-by-category', async (req, res, next) => {
    try {
        const [results] = await pool.query(`
      SELECT * FROM category_performance
    `);

        res.json({
            success: true,
            data: results.map(row => ({
                category: row.product_category,
                transactionCount: row.transaction_count,
                totalRevenue: parseFloat(row.total_revenue),
                avgTransaction: parseFloat(row.avg_transaction_value),
                totalQuantity: row.total_quantity_sold,
                avgPrice: parseFloat(row.avg_price)
            }))
        });
    } catch (error) {
        next(error);
    }
});

// GET /api/analytics/sales-trends
// Query params: startDate, endDate, groupBy (day|week|month)
// Returns: time-series sales data
router.get('/sales-trends', async (req, res, next) => {
    try {
        const { startDate, endDate, groupBy = 'day' } = req.query;

        // Date format based on grouping
        let dateFormat;
        switch (groupBy) {
            case 'week':
                dateFormat = '%Y-%u'; // Year-Week
                break;
            case 'month':
                dateFormat = '%Y-%m'; // Year-Month
                break;
            default:
                dateFormat = '%Y-%m-%d'; // Year-Month-Day
        }

        let query = `
      SELECT 
        DATE_FORMAT(transaction_date, '${dateFormat}') as period,
        COUNT(*) as transaction_count,
        SUM(total_amount) as revenue,
        AVG(total_amount) as avg_transaction,
        SUM(quantity) as total_items_sold
      FROM transactions
    `;

        const params = [];

        if (startDate || endDate) {
            query += ' WHERE ';
            const conditions = [];

            if (startDate) {
                conditions.push('transaction_date >= ?');
                params.push(startDate);
            }
            if (endDate) {
                conditions.push('transaction_date <= ?');
                params.push(endDate);
            }

            query += conditions.join(' AND ');
        }

        query += ` GROUP BY period ORDER BY period`;

        const [results] = await pool.query(query, params);

        res.json({
            success: true,
            data: results.map(row => ({
                period: row.period,
                transactionCount: row.transaction_count,
                revenue: parseFloat(row.revenue),
                avgTransaction: parseFloat(row.avg_transaction),
                totalItemsSold: row.total_items_sold
            })),
            metadata: {
                groupBy,
                startDate: startDate || 'all',
                endDate: endDate || 'all',
                recordCount: results.length
            }
        });
    } catch (error) {
        next(error);
    }
});

// GET /api/analytics/customer-demographics
// Returns: customer distribution by age and gender
router.get('/customer-demographics', async (req, res, next) => {
    try {
        // Gender distribution
        const [genderData] = await pool.query(`
      SELECT 
        gender,
        COUNT(*) as count,
        SUM(total_spent) as total_spent,
        AVG(total_spent) as avg_spent
      FROM customers
      GROUP BY gender
    `);

        // Age distribution (grouped into ranges)
        const [ageData] = await pool.query(`
      SELECT 
        CASE 
          WHEN age < 25 THEN '18-24'
          WHEN age < 35 THEN '25-34'
          WHEN age < 45 THEN '35-44'
          WHEN age < 55 THEN '45-54'
          ELSE '55+'
        END as age_range,
        COUNT(*) as count,
        SUM(total_spent) as total_spent
      FROM customers
      GROUP BY age_range
      ORDER BY age_range
    `);

        res.json({
            success: true,
            data: {
                byGender: genderData.map(row => ({
                    gender: row.gender,
                    count: row.count,
                    totalSpent: parseFloat(row.total_spent),
                    avgSpent: parseFloat(row.avg_spent)
                })),
                byAgeRange: ageData.map(row => ({
                    ageRange: row.age_range,
                    count: row.count,
                    totalSpent: parseFloat(row.total_spent)
                }))
            }
        });
    } catch (error) {
        next(error);
    }
});

// GET /api/analytics/top-customers
// Query params: limit (default: 10)
// Returns: top customers by spending
router.get('/top-customers', async (req, res, next) => {
    try {
        const limit = parseInt(req.query.limit) || 10;

        const [results] = await pool.query(`
      SELECT 
        customer_id,
        gender,
        age,
        total_purchases,
        total_spent,
        ROUND(total_spent / total_purchases, 2) as avg_order_value,
        first_seen_date,
        last_purchase_date
      FROM customers
      ORDER BY total_spent DESC
      LIMIT ?
    `, [limit]);

        res.json({
            success: true,
            data: results.map(row => ({
                customerId: row.customer_id,
                gender: row.gender,
                age: row.age,
                totalPurchases: row.total_purchases,
                totalSpent: parseFloat(row.total_spent),
                avgOrderValue: parseFloat(row.avg_order_value),
                firstSeen: row.first_seen_date,
                lastPurchase: row.last_purchase_date
            }))
        });
    } catch (error) {
        next(error);
    }
});

// GET /api/analytics/daily-summary
// Query params: limit (default: 30)
// Returns: daily sales summary from most recent
router.get('/daily-summary', async (req, res, next) => {
    try {
        const limit = parseInt(req.query.limit) || 30;

        const [results] = await pool.query(`
      SELECT * FROM daily_sales_summary
      ORDER BY transaction_date DESC
      LIMIT ?
    `, [limit]);

        res.json({
            success: true,
            data: results.map(row => ({
                date: row.transaction_date,
                transactionCount: row.transaction_count,
                totalRevenue: parseFloat(row.total_revenue),
                avgTransaction: parseFloat(row.avg_transaction_value),
                totalItems: row.total_items_sold
            }))
        });
    } catch (error) {
        next(error);
    }
});

module.exports = router;
