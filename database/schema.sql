-- ============================================
-- Retail Sales Predictor - MySQL Database Schema
-- ============================================

-- ============================================
-- Table: customers
-- Stores unique customer information
-- ============================================
CREATE TABLE IF NOT EXISTS customers (
    customer_id VARCHAR(20) PRIMARY KEY,
    gender ENUM('Male', 'Female') NOT NULL,
    age INT NOT NULL,
    first_seen_date DATE,
    last_purchase_date DATE,
    total_purchases INT DEFAULT 0,
    total_spent DECIMAL(10, 2) DEFAULT 0.00,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_gender (gender),
    INDEX idx_age (age),
    INDEX idx_last_purchase (last_purchase_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================
-- Table: products
-- Stores product category information
-- ============================================
CREATE TABLE IF NOT EXISTS products (
    product_id INT AUTO_INCREMENT PRIMARY KEY,
    category VARCHAR(50) NOT NULL,
    avg_price DECIMAL(10, 2),
    total_sold INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    UNIQUE KEY idx_category (category)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================
-- Table: transactions
-- Stores all sales transactions
-- ============================================
CREATE TABLE IF NOT EXISTS transactions (
    transaction_id INT PRIMARY KEY,
    transaction_date DATE NOT NULL,
    customer_id VARCHAR(20) NOT NULL,
    product_category VARCHAR(50) NOT NULL,
    quantity INT NOT NULL,
    price_per_unit DECIMAL(10, 2) NOT NULL,
    total_amount DECIMAL(10, 2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    INDEX idx_date (transaction_date),
    INDEX idx_customer (customer_id),
    INDEX idx_category (product_category),
    INDEX idx_date_category (transaction_date, product_category),
    
    FOREIGN KEY (customer_id) REFERENCES customers(customer_id),
    FOREIGN KEY (product_category) REFERENCES products(category)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================
-- Table: predictions
-- Stores ML model predictions for future sales
-- ============================================
CREATE TABLE IF NOT EXISTS predictions (
    prediction_id INT AUTO_INCREMENT PRIMARY KEY,
    prediction_date DATE NOT NULL,
    predicted_sales DECIMAL(10, 2) NOT NULL,
    confidence_lower DECIMAL(10, 2),
    confidence_upper DECIMAL(10, 2),
    model_version VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    INDEX idx_prediction_date (prediction_date),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================
-- View: daily_sales_summary
-- Aggregated daily sales for quick analytics
-- ============================================
CREATE OR REPLACE VIEW daily_sales_summary AS
SELECT 
    transaction_date,
    COUNT(*) as transaction_count,
    SUM(total_amount) as total_revenue,
    AVG(total_amount) as avg_transaction_value,
    SUM(quantity) as total_items_sold
FROM transactions
GROUP BY transaction_date
ORDER BY transaction_date;

-- ============================================
-- View: category_performance
-- Sales performance by product category
-- ============================================
CREATE OR REPLACE VIEW category_performance AS
SELECT 
    product_category,
    COUNT(*) as transaction_count,
    SUM(total_amount) as total_revenue,
    AVG(total_amount) as avg_transaction_value,
    SUM(quantity) as total_quantity_sold,
    AVG(price_per_unit) as avg_price
FROM transactions
GROUP BY product_category
ORDER BY total_revenue DESC;

-- ============================================
-- View: customer_insights
-- Customer behavior and value metrics
-- ============================================
CREATE OR REPLACE VIEW customer_insights AS
SELECT 
    c.customer_id,
    c.gender,
    c.age,
    c.total_purchases,
    c.total_spent,
    ROUND(c.total_spent / c.total_purchases, 2) as avg_order_value,
    DATEDIFF(c.last_purchase_date, c.first_seen_date) as customer_tenure_days
FROM customers c
WHERE c.total_purchases > 0
ORDER BY c.total_spent DESC;
