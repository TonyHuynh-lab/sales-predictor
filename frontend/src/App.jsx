import { useEffect, useState } from 'react';
import Dashboard from './pages/Dashboard';
import './App.css';

function App() {
  const [apiHealth, setApiHealth] = useState(null);

  useEffect(() => {
    // Check if backend API is running
    fetch('http://localhost:5000/api/health')
      .then(res => res.json())
      .then(data => setApiHealth(data))
      .catch(err => setApiHealth({ error: 'Backend not running' }));
  }, []);

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-content">
          <h1 className="logo">📊 Sales Analytics Dashboard</h1>
          <div className="api-status">
            {apiHealth?.success ? (
              <span className="status-pill success">API Connected</span>
            ) : (
              <span className="status-pill error">API Offline</span>
            )}
          </div>
        </div>
      </header>

      <main className="app-main">
        <Dashboard />
      </main>

      <footer className="app-footer">
        <p>Built with React + Vite | Data from MySQL via Express API</p>
      </footer>
    </div>
  );
}

export default App;
