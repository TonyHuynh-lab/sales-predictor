import { useEffect, useState } from 'react';
import { analyticsAPI } from '../services/api';
import MetricCard from '../components/MetricCard';
import SalesChart from '../components/SalesChart';
import CategoryChart from '../components/CategoryChart';
import TopCustomers from '../components/TopCustomers';
import './Dashboard.css';

function Dashboard() {
    const [loading, setLoading] = useState(true);
    const [overview, setOverview] = useState(null);
    const [salesTrends, setSalesTrends] = useState([]);
    const [categories, setCategories] = useState([]);
    const [topCustomers, setTopCustomers] = useState([]);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);

                // Fetch all data in parallel
                const [overviewRes, trendsRes, categoriesRes, customersRes] = await Promise.all([
                    analyticsAPI.getSalesOverview(),
                    analyticsAPI.getSalesTrends({ groupBy: 'month' }),
                    analyticsAPI.getSalesByCategory(),
                    analyticsAPI.getTopCustomers(10)
                ]);

                setOverview(overviewRes.data.data);
                setSalesTrends(trendsRes.data.data);
                setCategories(categoriesRes.data.data);
                setTopCustomers(customersRes.data.data);
                setError(null);
            } catch (err) {
                console.error('Error fetching data:', err);
                setError('Failed to load data. Make sure the backend API is running on port 5000.');
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    if (loading) {
        return (
            <div className="loading-container">
                <div className="spinner"></div>
                <p>Loading analytics data...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="error-container">
                <div className="error-icon">⚠️</div>
                <h2>Unable to Load Data</h2>
                <p>{error}</p>
                <button onClick={() => window.location.reload()} className="retry-button">
                    Retry
                </button>
            </div>
        );
    }

    return (
        <div className="dashboard">
            {/* Key Metrics Section */}
            <section className="metrics-grid">
                <MetricCard
                    icon="💰"
                    title="Total Revenue"
                    value={`$${(overview?.totalRevenue || 0).toLocaleString()}`}
                    subtitle={`From ${overview?.totalTransactions || 0} transactions`}
                />
                <MetricCard
                    icon="📊"
                    title="Average Order"
                    value={`$${Math.round(overview?.avgOrderValue || 0)}`}
                    subtitle="Per transaction"
                />
                <MetricCard
                    icon="👥"
                    title="Unique Customers"
                    value={(overview?.uniqueCustomers || 0).toLocaleString()}
                    subtitle="Active in system"
                />
                <MetricCard
                    icon="🎯"
                    title="Total Transactions"
                    value={(overview?.totalTransactions || 0).toLocaleString()}
                    subtitle={`${overview?.dateRange?.start?.split('T')[0]} to ${overview?.dateRange?.end?.split('T')[0]}`}
                />
            </section>

            {/* Charts Section */}
            <section className="charts-grid">
                <div className="chart-wrapper">
                    <SalesChart
                        data={salesTrends}
                        title="📈 Monthly Sales Trends"
                    />
                </div>
                <div className="chart-wrapper">
                    <CategoryChart
                        data={categories}
                        title="🎨 Revenue by Category"
                    />
                </div>
            </section>

            {/* Top Customers Section */}
            <section className="customers-section">
                <TopCustomers customers={topCustomers} />
            </section>
        </div>
    );
}

export default Dashboard;
