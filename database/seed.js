const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
const { parse } = require('csv-parse/sync');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

// ============================================
// Database Configuration
// ============================================
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'salesuser',
  password: process.env.DB_PASSWORD || 'salespass',
  database: process.env.DB_NAME || 'salesdb',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
};

// ============================================
// CSV File Path
// ============================================
const CSV_FILE_PATH = path.join(__dirname, '..', 'retail_sales_dataset.csv');

// ============================================
// Main Seeding Function
// ============================================
async function seedDatabase() {
  let connection;

  try {
    console.log('Connecting to MySQL database...');
    connection = await mysql.createConnection(dbConfig);
    console.log('Connected to database successfully!\n');

    // Read and parse CSV file
    console.log('Reading CSV file...');
    const csvContent = fs.readFileSync(CSV_FILE_PATH, 'utf-8');
    const records = parse(csvContent, {
      columns: true,
      skip_empty_lines: true,
      trim: true
    });
    console.log(`Parsed ${records.length} records from CSV\n`);

    // Start transaction
    await connection.beginTransaction();

    try {
      // Step 1: Extract and insert unique customers
      console.log('Inserting customers...');
      const customersMap = new Map();

      records.forEach(record => {
        const customerId = record['Customer ID'];
        const gender = record['Gender'];
        const age = parseInt(record['Age']);
        const date = record['Date'];
        const amount = parseFloat(record['Total Amount']);

        if (!customersMap.has(customerId)) {
          customersMap.set(customerId, {
            customer_id: customerId,
            gender: gender,
            age: age,
            first_seen_date: date,
            last_purchase_date: date,
            total_purchases: 1,
            total_spent: amount
          });
        } else {
          const customer = customersMap.get(customerId);
          customer.total_purchases += 1;
          customer.total_spent += amount;

          // Update first and last purchase dates
          if (new Date(date) < new Date(customer.first_seen_date)) {
            customer.first_seen_date = date;
          }
          if (new Date(date) > new Date(customer.last_purchase_date)) {
            customer.last_purchase_date = date;
          }
        }
      });

      const customers = Array.from(customersMap.values());

      for (const customer of customers) {
        await connection.execute(
          `INSERT INTO customers (customer_id, gender, age, first_seen_date, last_purchase_date, total_purchases, total_spent) 
           VALUES (?, ?, ?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE 
           total_purchases = VALUES(total_purchases),
           total_spent = VALUES(total_spent),
           last_purchase_date = VALUES(last_purchase_date)`,
          [
            customer.customer_id,
            customer.gender,
            customer.age,
            customer.first_seen_date,
            customer.last_purchase_date,
            customer.total_purchases,
            customer.total_spent
          ]
        );
      }
      console.log(`Inserted ${customers.length} unique customers\n`);

      // Step 2: Extract and insert unique product categories
      console.log('Inserting product categories...');
      const categoriesMap = new Map();

      records.forEach(record => {
        const category = record['Product Category'];
        const price = parseFloat(record['Price per Unit']);
        const quantity = parseInt(record['Quantity']);

        if (!categoriesMap.has(category)) {
          categoriesMap.set(category, {
            category: category,
            total_price: price,
            count: 1,
            total_sold: quantity
          });
        } else {
          const cat = categoriesMap.get(category);
          cat.total_price += price;
          cat.count += 1;
          cat.total_sold += quantity;
        }
      });

      for (const [category, data] of categoriesMap) {
        const avgPrice = data.total_price / data.count;
        await connection.execute(
          `INSERT INTO products (category, avg_price, total_sold) 
           VALUES (?, ?, ?)
           ON DUPLICATE KEY UPDATE 
           avg_price = VALUES(avg_price),
           total_sold = VALUES(total_sold)`,
          [category, avgPrice, data.total_sold]
        );
      }
      console.log(`Inserted ${categoriesMap.size} product categories\n`);

      // Step 3: Insert all transactions
      console.log('Inserting transactions...');
      let transactionCount = 0;

      for (const record of records) {
        await connection.execute(
          `INSERT INTO transactions 
           (transaction_id, transaction_date, customer_id, product_category, quantity, price_per_unit, total_amount) 
           VALUES (?, ?, ?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE transaction_id = transaction_id`,
          [
            parseInt(record['Transaction ID']),
            record['Date'],
            record['Customer ID'],
            record['Product Category'],
            parseInt(record['Quantity']),
            parseFloat(record['Price per Unit']),
            parseFloat(record['Total Amount'])
          ]
        );
        transactionCount++;

        // Progress indicator
        if (transactionCount % 100 === 0) {
          process.stdout.write(`\r   Progress: ${transactionCount}/${records.length} transactions`);
        }
      }
      console.log(`\nInserted ${transactionCount} transactions\n`);

      // Commit transaction
      await connection.commit();
      console.log('Transaction committed successfully!\n');

      // Display summary statistics
      console.log('Database Summary:');
      console.log('═══════════════════════════════════════');

      const [customerCount] = await connection.execute('SELECT COUNT(*) as count FROM customers');
      console.log(`   Total Customers: ${customerCount[0].count}`);

      const [categoryCount] = await connection.execute('SELECT COUNT(*) as count FROM products');
      console.log(`   Product Categories: ${categoryCount[0].count}`);

      const [txnCount] = await connection.execute('SELECT COUNT(*) as count FROM transactions');
      console.log(`   Total Transactions: ${txnCount[0].count}`);

      const [revenue] = await connection.execute('SELECT SUM(total_amount) as total FROM transactions');
      console.log(`   Total Revenue: $${parseFloat(revenue[0].total).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`);

      console.log('═══════════════════════════════════════\n');
      console.log('Database seeding completed successfully!');

    } catch (error) {
      // Rollback on error
      await connection.rollback();
      throw error;
    }

  } catch (error) {
    console.error('Error seeding database:', error.message);
    console.error(error);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
      console.log('\nDatabase connection closed.');
    }
  }
}

// ============================================
// Run seeding
// ============================================
if (require.main === module) {
  seedDatabase();
}

module.exports = { seedDatabase };
