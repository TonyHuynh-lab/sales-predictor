import './TopCustomers.css';

function TopCustomers({ customers }) {
    if (!customers || customers.length === 0) {
        return <div className="chart-loading">Loading customers...</div>;
    }

    return (
        <div className="chart-container">
            <h2 className="chart-title">💎 Top Customers by Spending</h2>
            <div className="table-container">
                <table className="customers-table">
                    <thead>
                        <tr>
                            <th>Rank</th>
                            <th>Customer ID</th>
                            <th>Demographics</th>
                            <th>Purchases</th>
                            <th>Total Spent</th>
                            <th>Avg Order</th>
                        </tr>
                    </thead>
                    <tbody>
                        {customers.map((customer, index) => (
                            <tr key={customer.customerId}>
                                <td className="rank-cell">
                                    <span className={`rank-badge ${index < 3 ? 'top-three' : ''}`}>
                                        #{index + 1}
                                    </span>
                                </td>
                                <td className="customer-id">{customer.customerId}</td>
                                <td>
                                    <div className="demographic-info">
                                    <span className={`gender-badge ${customer.gender.toLowerCase()}`}>
                                        {customer.gender === 'Male' ? '👨' : '👩'}
                                    </span>
                                    <span className="age-text">{customer.age} yrs</span>
                                    </div>
                                </td>
                                <td className="purchases">{customer.totalPurchases}</td>
                                <td className="amount">${customer.totalSpent.toLocaleString()}</td>
                                <td className="amount">${customer.avgOrderValue.toLocaleString()}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export default TopCustomers;
