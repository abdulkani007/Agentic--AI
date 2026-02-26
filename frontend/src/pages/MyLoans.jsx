import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import Sidebar from '../components/Sidebar';
import axios from 'axios';
import './MyLoans.css';

const API_BASE = 'http://localhost:8000';

// SVG Icons
const Icons = {
  Target: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>
    </svg>
  ),
  DollarSign: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
    </svg>
  ),
  Clock: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
    </svg>
  ),
  Calendar: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
    </svg>
  ),
  CheckCircle: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>
    </svg>
  ),
  AlertCircle: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
    </svg>
  ),
  XCircle: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/>
    </svg>
  ),
  FileText: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/>
    </svg>
  ),
  RefreshCw: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>
    </svg>
  ),
  Download: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
    </svg>
  ),
  Upload: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>
    </svg>
  ),
  Eye: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
    </svg>
  ),
  RotateCcw: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/>
    </svg>
  ),
  Briefcase: () => (
    <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>
    </svg>
  )
};

function MyLoans() {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [sortBy, setSortBy] = useState('date');

  useEffect(() => {
    fetchLoans();
  }, [currentUser]);

  const fetchLoans = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE}/user-applications/${currentUser.uid}`);
      if (response.data.success) {
        setLoans(response.data.applications || []);
      }
    } catch (error) {
      console.error('Error fetching loans:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const statusMap = {
      'Draft': { color: 'gray', label: 'Draft', icon: <Icons.FileText /> },
      'Documents Uploaded': { color: 'blue', label: 'Documents Submitted', icon: <Icons.FileText /> },
      'Pending Review': { color: 'orange', label: 'Under Review', icon: <Icons.AlertCircle /> },
      'Approved': { color: 'green', label: 'Approved', icon: <Icons.CheckCircle /> },
      'Rejected': { color: 'red', label: 'Rejected', icon: <Icons.XCircle /> },
      'Reupload Required': { color: 'amber', label: 'Resubmission Required', icon: <Icons.AlertCircle /> }
    };
    return statusMap[status] || { color: 'gray', label: status, icon: <Icons.FileText /> };
  };

  const getStatusMessage = (status) => {
    const messages = {
      'Draft': 'Application in progress. Complete and submit your documents.',
      'Documents Uploaded': 'Documents submitted successfully. Awaiting verification.',
      'Pending Review': 'Our team is reviewing your application. This may take 2-3 business days.',
      'Approved': 'Congratulations! Your loan has been approved.',
      'Rejected': 'Application was not approved. Please contact support for details.',
      'Reupload Required': 'Additional documents required. Please resubmit as requested.'
    };
    return messages[status] || 'Status update pending.';
  };

  const getProgressPercentage = (status) => {
    const progress = {
      'Draft': 25,
      'Documents Uploaded': 50,
      'Pending Review': 75,
      'Approved': 100,
      'Rejected': 100,
      'Reupload Required': 50
    };
    return progress[status] || 0;
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  const filteredLoans = loans
    .filter(loan => filter === 'all' || loan.status === filter)
    .sort((a, b) => {
      if (sortBy === 'date') {
        return new Date(b.created_at) - new Date(a.created_at);
      } else if (sortBy === 'amount') {
        return b.loan_amount - a.loan_amount;
      }
      return 0;
    });

  if (loading) {
    return (
      <div className="page-layout">
        <Sidebar />
        <div className="my-loans-container">
          <div className="loading-spinner">
            <div className="spinner"></div>
            <p>Loading your loans...</p>
          </div>
        </div>
      </div>
    );
  }

  if (loans.length === 0) {
    return (
      <div className="page-layout">
        <Sidebar />
        <div className="my-loans-container">
          <div className="empty-state">
            <div className="empty-icon"><Icons.Briefcase /></div>
            <h2>No Loan Applications Yet</h2>
            <p>You haven't applied for any loans yet. Start your journey today!</p>
            <button className="apply-now-btn" onClick={() => navigate('/apply')}>Apply Now</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-layout">
      <Sidebar />
      <div className="my-loans-container">
        <div className="loans-header">
          <div className="header-left">
            <h1>My Loan Applications</h1>
            <p className="subtitle">Track and manage all your loan applications</p>
          </div>
          <button className="refresh-btn" onClick={fetchLoans}>
            <Icons.RefreshCw />
            <span>Refresh</span>
          </button>
        </div>

        <div className="loans-controls">
          <div className="filter-group">
            <label>Filter by Status:</label>
            <select value={filter} onChange={(e) => setFilter(e.target.value)} className="filter-select">
              <option value="all">All Applications</option>
              <option value="Draft">Draft</option>
              <option value="Documents Uploaded">Documents Submitted</option>
              <option value="Pending Review">Under Review</option>
              <option value="Approved">Approved</option>
              <option value="Rejected">Rejected</option>
              <option value="Reupload Required">Resubmission Required</option>
            </select>
          </div>

          <div className="sort-group">
            <label>Sort by:</label>
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="sort-select">
              <option value="date">Application Date</option>
              <option value="amount">Loan Amount</option>
            </select>
          </div>
        </div>

        <div className="loans-grid">
          {filteredLoans.map((loan, index) => {
            const statusInfo = getStatusBadge(loan.status);
            const progress = getProgressPercentage(loan.status);
            
            return (
              <div key={loan.application_id || index} className="loan-card" style={{ animationDelay: `${index * 0.1}s` }}>
                <div className="card-header">
                  <div className="loan-id">
                    <span className="id-label">Loan ID</span>
                    <span className="id-value">{loan.application_id?.substring(0, 8).toUpperCase()}</span>
                  </div>
                  <div className={`status-badge ${statusInfo.color}`}>
                    <span className="badge-icon">{statusInfo.icon}</span>
                    <span>{statusInfo.label}</span>
                  </div>
                </div>

                <div className="card-body">
                  <div className="loan-amount-section">
                    <div className="amount-label">Loan Amount</div>
                    <div className="amount-value">{formatCurrency(loan.loan_amount)}</div>
                  </div>

                  <div className="loan-details-grid">
                    <div className="detail-item">
                      <div className="detail-icon"><Icons.Target /></div>
                      <div className="detail-content">
                        <span className="detail-label">Purpose</span>
                        <span className="detail-value">{loan.loan_purpose || 'Personal'}</span>
                      </div>
                    </div>

                    <div className="detail-item">
                      <div className="detail-icon"><Icons.DollarSign /></div>
                      <div className="detail-content">
                        <span className="detail-label">Monthly Income</span>
                        <span className="detail-value">{formatCurrency(loan.monthly_income)}</span>
                      </div>
                    </div>

                    <div className="detail-item">
                      <div className="detail-icon"><Icons.Clock /></div>
                      <div className="detail-content">
                        <span className="detail-label">Tenure</span>
                        <span className="detail-value">{loan.selected_option?.tenure_months || 'N/A'} months</span>
                      </div>
                    </div>

                    <div className="detail-item">
                      <div className="detail-icon"><Icons.Calendar /></div>
                      <div className="detail-content">
                        <span className="detail-label">Applied On</span>
                        <span className="detail-value">{formatDate(loan.created_at)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="progress-section">
                    <div className="progress-header">
                      <span className="progress-label">Application Progress</span>
                      <span className="progress-percentage">{progress}%</span>
                    </div>
                    <div className="progress-bar">
                      <div 
                        className={`progress-fill ${statusInfo.color}`} 
                        style={{ width: `${progress}%` }}
                      ></div>
                    </div>
                  </div>

                  <div className={`status-message ${statusInfo.color}`}>
                    {getStatusMessage(loan.status)}
                  </div>
                </div>

                <div className="card-footer">
                  {loan.status === 'Approved' && (
                    <button className="action-btn primary" onClick={() => navigate('/status')}>
                      <Icons.Download />
                      <span>Download Sanction Letter</span>
                    </button>
                  )}
                  {loan.status === 'Reupload Required' && (
                    <button className="action-btn warning" onClick={() => navigate('/upload')}>
                      <Icons.Upload />
                      <span>Reupload Documents</span>
                    </button>
                  )}
                  {(loan.status === 'Draft' || loan.status === 'Documents Uploaded') && (
                    <button className="action-btn secondary" onClick={() => navigate('/status')}>
                      <Icons.Eye />
                      <span>View Details</span>
                    </button>
                  )}
                  {loan.status === 'Rejected' && (
                    <button className="action-btn secondary" onClick={() => navigate('/apply')}>
                      <Icons.RotateCcw />
                      <span>Apply Again</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default MyLoans;
