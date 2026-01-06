import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import './CategoryChart.css';

const COLORS = ['#667eea', '#764ba2', '#f093fb', '#4facfe'];

function CategoryChart({ data, title }) {
    if (!data || data.length === 0) {
        return <div className="chart-loading">Loading chart data...</div>;
    }

    // Transform data for pie chart
    const chartData = data.map(item => ({
        name: item.category,
        value: item.totalRevenue
    }));

    return (
        <div className="chart-container">
            <h2 className="chart-title">{title}</h2>
            <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                    <Pie
                        data={chartData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={(entry) => `${entry.name}: $${(entry.value / 1000).toFixed(0)}k`}
                        outerRadius={100}
                        fill="#8884d8"
                        dataKey="value"
                    >
                        {chartData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                    </Pie>
                    <Tooltip formatter={(value) => `$${value.toLocaleString()}`} />
                    <Legend />
                </PieChart>
            </ResponsiveContainer>
        </div>
    );
}

export default CategoryChart;
