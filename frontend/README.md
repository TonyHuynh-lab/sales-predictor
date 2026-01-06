# React Frontend Dashboard

Beautiful, modern analytics dashboard built with React + Vite.

## Features

- 📊 **Real-time Analytics** - Live data from backend API
- 📈 **Interactive Charts** - Sales trends and category breakdowns  
- 💎 **Top Customers** - Ranked customer spending table
- 🎨 **Premium UI** - Gradient cards, smooth animations
- 📱 **Responsive Design** - Works on all screen sizes

## Tech Stack

- **React 18** - UI library
- **Vite** - Build tool and dev server
- **Recharts** - Chart visualization library
- **Axios** - HTTP client for API calls  
- **CSS3** - Modern styling with gradients and animations

## Running the Dashboard

```bash
# Install dependencies (if not already done)
npm install

# Start development server
npm run dev
```

Dashboard will open at: **http://localhost:5173**

## Components Structure

```
src/
├── App.jsx                    # Main app with header/footer
├── pages/
│   └── Dashboard.jsx          # Main dashboard page
├── components/
│   ├── MetricCard.jsx         # Metric display cards
│   ├── SalesChart.jsx         # Line chart for trends
│   ├── CategoryChart.jsx      # Pie chart for categories
│   └── TopCustomers.jsx       # Customer ranking table
├── services/
│   └── api.js                 # API client configuration
└── styles/
    ├── index.css              # Global styles
    └── [Component].css        # Component-specific styles
```

## File Descriptions

### **App.jsx**
Main application component. Renders header with API status indicator, includes Dashboard page, shows footer.

### **Dashboard.jsx**
Fetches data from all API endpoints. Shows 4 metric cards (revenue, avg order, customers, transactions), 2 charts (sales trends, category breakdown), and top 10 customers table. Handles loading and error states.

### **MetricCard.jsx**
Reusable card for KPIs. Props: title, value, subtitle, icon. Features gradient background with hover animations.

### **SalesChart.jsx**
Line chart using Recharts. Displays sales trends over time with gradient fill and interactive tooltips.

### **CategoryChart.jsx**
Pie chart using Recharts. Shows revenue breakdown by category with custom colors and labels.

### **TopCustomers.jsx**
Table component for customer rankings. Golden badges for top 3, emoji icons for demographics, hover effects.

### **api.js**
Axios client configuration. Centralized API calls to `http://localhost:5000/api`.

## Build for Production

```bash
npm run build
```

Creates optimized bundle in `dist/` folder.
