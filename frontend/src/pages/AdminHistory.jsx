import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './AdminDashboard.css';

const API_BASE = 'http://localhost:8000';

function AdminHistory() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    console.log('AdminHistory: Component mounted');
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    console.log('AdminHistory: Fetching history...');
    try {
      const response = await axios.get(`${API_BASE}/applications/history`);
      console.log('AdminHistory: Response received:', response.data);
      
      if (response?.data?.success) {
        const apps = response.data.applications || [];
        console.log('AdminHistory: Applications loaded:', apps.length);
        setApplications(apps);
        setError(null);
      } else {
        console.error('AdminHistory: API returned success=false');
        setError('Failed to load history');
        setApplications([]);
      }
    } catch (error) {
      console.error('AdminHistory: Error fetching history:', error);
      setError(error?.message || 'Failed to load history');
      setApplications([]);
    } finally {
      setLoading(false);
      console.log('AdminHistory: Loading complete');
    }
  };

  const handleRestore = async (appId, e) => {
    e?.stopPropagation();
    if (!window.confirm('Are you sure you want to restore this application?')) {
      return;
    }
    
    console.log('AdminHistory: Restoring application:', appId);
    try {
      const response = await axios.patch(`${API_BASE}/applications/restore`, {
        application_id: appId
      });
      
      if (response?.data?.success) {
        alert('Application restored successfully');
        fetchHistory();
      } else {
        alert('Error restoring application');
      }
    } catch (error) {
      console.error('AdminHistory: Error restoring application:', error);
      alert('Error restoring application');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('isAdmin');
    localStorage.removeItem('adminEmail');
    navigate('/admin-login');
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      const date = new Date(dateString);
      return date.toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (e) {
      return 'N/A';
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      'Draft': { color: '#94A3B8', label: 'Draft' },
      'Pending Review': { color: '#F59E0B', label: 'Pending' },
      'Reupload Required': { color: '#EF4444', label: 'Reupload' },
      'Approved': { color: '#10B981', label: 'Approved' },
      'Rejected': { color: '#EF4444', label: 'Rejected' }
    };
    
    const config = statusConfig[status] || statusConfig['Draft'];
    
    return (
      <span className="status-badge" style={{ background: config.color }}>
        {config.label}
      </span>
    );
  };

  console.log('AdminHistory: Rendering, loading:', loading, 'apps:', applications.length);

  if (loading) {
    return (
      <div className="admin-loading">
        <div className="loader"></div>
        <p>Loading history...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="admin-loading">
        <p style={{ color: '#EF4444' }}>Error: {error}</p>
        <button onClick={fetchHistory} style={{ marginTop: '1rem', padding: '0.5rem 1rem', cursor: 'pointer' }}>
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="admin-layout">
      {/* Sidebar */}
      <aside className="admin-sidebar">
        <div className="admin-logo">
          <span className="admin-logo-icon">🔐</span>
          <span className="admin-logo-text">Admin Panel</span>
        </div>

        <div className="admin-user-info">
          <div className="admin-avatar">👤</div>
          <div className="admin-details">
            <div className="admin-name">Administrator</div>
            <div className="admin-email">{localStorage.getItem('adminEmail') || 'admin@example.com'}</div>
          </div>
        </div>

        <nav className="admin-nav">
          <button onClick={() => navigate('/admin')} className="admin-nav-item">
            📋 Applications
          </button>
          <button onClick={() => navigate('/admin/history')} className="admin-nav-item active">
            📜 History
          </button>
          <button onClick={() => navigate('/admin/announcements')} className="admin-nav-item">
            📢 Announcements
          </button>
        </nav>

        <button onClick={handleLogout} className="admin-logout-btn">
          <span>🚪</span> Logout
        </button>
      </aside>

      {/* Main Content */}
      <main className="admin-main">
        <div className="admin-header">
          <h1>Deleted Applications History</h1>
          <p style={{ color: '#94A3B8', marginTop: '8px' }}>
            {applications.length} deleted application{applications.length !== 1 ? 's' : ''}
          </p>
        </div>

        <div className="applications-table-container">
          {applications.length === 0 ? (
            <div className="no-applications">
              <span className="no-apps-icon">📭</span>
              <p>No deleted applications found</p>
            </div>
          ) : (
            <table className="applications-table">
              <thead>
                <tr>
                  <th>Applicant</th>
                  <th>Email</th>
                  <th>Loan Amount</th>
                  <th>Status</th>
                  <th>Deleted Date</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {applications.map((app, index) => (
                  <tr key={app?.application_id || app?.created_at || index}>
                    <td>
                      <div className="applicant-cell">
                        <div className="applicant-name">{app?.name || 'N/A'}</div>
                      </div>
                    </td>
                    <td>{app?.email || 'N/A'}</td>
                    <td className="amount-cell">₹{app?.loan_amount?.toLocaleString() || 'N/A'}</td>
                    <td>{getStatusBadge(app?.status)}</td>
                    <td>{formatDate(app?.deleted_at)}</td>
                    <td>
                      <button 
                        className="restore-btn" 
                        onClick={(e) => handleRestore(app?.application_id, e)}
                      >
                        ↻ Restore
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </main>
    </div>
  );
}

export default AdminHistory;
