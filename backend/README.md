# Backend REST API

Node.js/Express REST API for Sales Predictor ML Dashboard.

## API Endpoints

### Health Check
```
GET /api/health
```
Returns server status.

### Sales Overview
```
GET /api/analytics/sales-overview
```
Returns: total transactions, revenue, avg order value, unique customers, date range.

### Sales by Category
```
GET /api/analytics/sales-by-category
```
Returns: breakdown of sales performance by product category.

### Sales Trends
```
GET /api/analytics/sales-trends?startDate=2023-01-01&endDate=2023-12-31&groupBy=month
```
Query params:
- `startDate` (optional): start date filter (YYYY-MM-DD)
- `endDate` (optional): end date filter (YYYY-MM-DD)
- `groupBy` (optional): 'day', 'week', or 'month' (default: 'day')

Returns: time-series sales data grouped by specified period.

### Customer Demographics
```
GET /api/analytics/customer-demographics
```
Returns: customer distribution by gender and age ranges.

### Top Customers
```
GET /api/analytics/top-customers?limit=10
```
Query params:
- `limit` (optional): number of results (default: 10)

Returns: top customers by total spending.

### Daily Summary
```
GET /api/analytics/daily-summary?limit=30
```
Query params:
- `limit` (optional): number of days (default: 30)

Returns: daily sales summary for recent days.

## Running the Server

```bash
# Install dependencies
cd backend
npm install

# Start in development mode (with auto-reload)
npm run dev

# Or start in production mode
npm start
```

Server will run on `http://localhost:5000` by default.

## Testing Endpoints

### Using cURL
```bash
# Health check
curl http://localhost:5000/api/health

# Sales overview
curl http://localhost:5000/api/analytics/sales-overview

# Sales trends by month
curl "http://localhost:5000/api/analytics/sales-trends?groupBy=month"

# Top 5 customers
curl http://localhost:5000/api/analytics/top-customers?limit=5
```

### Using Browser
Simply open: `http://localhost:5000/api/analytics/sales-overview`

