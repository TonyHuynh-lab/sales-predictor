import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

// Create axios instance with default config
const apiClient = axios.create({
    baseURL: API_BASE_URL,
    timeout: 10000,
    headers: {
        'Content-Type': 'application/json'
    }
});

// Analytics API calls
export const analyticsAPI = {
    // Get sales overview
    getSalesOverview: () => apiClient.get('/analytics/sales-overview'),

    // Get sales by category
    getSalesByCategory: () => apiClient.get('/analytics/sales-by-category'),

    // Get sales trends
    getSalesTrends: (params = {}) => apiClient.get('/analytics/sales-trends', { params }),

    // Get customer demographics
    getCustomerDemographics: () => apiClient.get('/analytics/customer-demographics'),

    // Get top customers
    getTopCustomers: (limit = 10) => apiClient.get(`/analytics/top-customers?limit=${limit}`),

    // Get daily summary
    getDailySummary: (limit = 30) => apiClient.get(`/analytics/daily-summary?limit=${limit}`)
};

export default apiClient;
