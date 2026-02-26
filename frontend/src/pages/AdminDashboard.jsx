import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './AdminDashboard.css';

const API_BASE = 'http://localhost:8000';

// Professional SVG Icons
const Icons = {
  ClipboardList: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="8" y="2" width="8" height="4" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M12 11h4"/><path d="M12 16h4"/><path d="M8 11h.01"/><path d="M8 16h.01"/>
    </svg>
  ),
  Clock: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
    </svg>
  ),
  Megaphone: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m3 11 18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/>
    </svg>
  ),
  LogOut: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
    </svg>
  ),
  Search: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
    </svg>
  ),
  Shield: () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
    </svg>
  )
};

function AdminDashboard() {
  const [applications, setApplications] = useState([]);
  const [filteredApps, setFilteredApps] = useState([]);
  const [selectedApp, setSelectedApp] = useState(null);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedDoc, setSelectedDoc] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchApplications();
  }, []);

  useEffect(() => {
    filterApplications();
  }, [applications, searchTerm, statusFilter]);

  const fetchApplications = async () => {
    try {
      const response = await axios.get(`${API_BASE}/applications`);
      if (response.data.success) {
        setApplications(response.data.applications);
      }
    } catch (error) {
      console.error('Error fetching applications:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterApplications = () => {
    let filtered = applications;
    
    if (statusFilter !== 'all') {
      filtered = filtered.filter(app => app.status === statusFilter);
    }
    
    if (searchTerm) {
      filtered = filtered.filter(app => 
        app.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        app.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        app.application_id?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    setFilteredApps(filtered);
  };

  const updateStatus = async (appId, newStatus, adminComment = '') => {
    try {
      const response = await axios.patch(`${API_BASE}/update-status`, {
        application_id: appId,
        status: newStatus,
        admin_comment: adminComment
      });

      if (response.data.success) {
        alert(`Status updated to: ${newStatus}`);
        fetchApplications();
        setSelectedApp(null);
        setComment('');
      } else {
        alert('Error updating status');
      }
    } catch (error) {
      console.error('Error updating status:', error);
      alert('Error updating status');
    }
  };

  const handleRemove = async (appId, e) => {
    e.stopPropagation();
    if (!window.confirm('Are you sure you want to remove this application?')) {
      return;
    }
    try {
      const response = await axios.patch(`${API_BASE}/applications/remove`, {
        application_id: appId
      });
      if (response.data.success) {
        alert('Application removed successfully');
        fetchApplications();
      } else {
        alert('Error removing application');
      }
    } catch (error) {
      console.error('Error removing application:', error);
      alert('Error removing application');
    }
  };

  const handleApprove = () => {
    updateStatus(selectedApp.application_id, 'Approved', 'Documents verified and approved');
  };

  const handleReject = () => {
    if (!comment.trim()) {
      alert('Please enter rejection reason');
      return;
    }
    updateStatus(selectedApp.application_id, 'Rejected', comment);
  };

  const handleRequestReupload = () => {
    if (!comment.trim()) {
      alert('Please enter a comment for reupload request');
      return;
    }
    updateStatus(selectedApp.application_id, 'Reupload Required', comment);
  };

  const handleLogout = () => {
    localStorage.removeItem('isAdmin');
    localStorage.removeItem('adminEmail');
    navigate('/admin-login');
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
      <span className={`status-badge ${status === 'Pending Review' ? 'pulse' : ''}`} 
            style={{ background: config.color }}>
        {config.label}
      </span>
    );
  };

  const stats = {
    total: applications.length,
    pending: applications.filter(a => a.status === 'Pending Review').length,
    approved: applications.filter(a => a.status === 'Approved').length,
    rejected: applications.filter(a => a.status === 'Rejected').length
  };

  if (loading) {
    return (
      <div className="admin-loading">
        <div className="loader"></div>
        <p>Loading applications...</p>
      </div>
    );
  }

  return (
    <div className="admin-layout">
      {/* Sidebar */}
      <aside className="admin-sidebar">
        <div className="admin-logo">
          <div className="admin-logo-icon"><Icons.Shield /></div>
          <span className="admin-logo-text">Admin Panel</span>
        </div>

        <div className="admin-user-info">
          <div className="admin-avatar">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
            </svg>
          </div>
          <div className="admin-details">
            <div className="admin-name">Administrator</div>
            <div className="admin-email">{localStorage.getItem('adminEmail')}</div>
          </div>
        </div>

        <nav className="admin-nav">
          <button onClick={() => navigate('/admin')} className="admin-nav-item active">
            <Icons.ClipboardList /> <span>Applications</span>
          </button>
          <button onClick={() => navigate('/admin/history')} className="admin-nav-item">
            <Icons.Clock /> <span>History</span>
          </button>
          <button onClick={() => navigate('/admin/announcements')} className="admin-nav-item">
            <Icons.Megaphone /> <span>Announcements</span>
          </button>
        </nav>

        <div className="admin-stats-sidebar">
          <div className="sidebar-stat">
            <div className="sidebar-stat-value">{stats.total}</div>
            <div className="sidebar-stat-label">Total</div>
          </div>
          <div className="sidebar-stat pending">
            <div className="sidebar-stat-value">{stats.pending}</div>
            <div className="sidebar-stat-label">Pending</div>
          </div>
          <div className="sidebar-stat approved">
            <div className="sidebar-stat-value">{stats.approved}</div>
            <div className="sidebar-stat-label">Approved</div>
          </div>
          <div className="sidebar-stat rejected">
            <div className="sidebar-stat-value">{stats.rejected}</div>
            <div className="sidebar-stat-label">Rejected</div>
          </div>
        </div>

        <button onClick={handleLogout} className="admin-logout-btn">
          <Icons.LogOut /> <span>Logout</span>
        </button>
      </aside>

      {/* Main Content */}
      <main className="admin-main">
        {!selectedApp ? (
          <>
            <div className="admin-header">
              <h1>Loan Applications</h1>
              <div className="admin-controls">
                <div className="search-box">
                  <span className="search-icon"><Icons.Search /></span>
                  <input
                    type="text"
                    placeholder="Search by name, email, or ID..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <select 
                  className="filter-select"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="all">All Status</option>
                  <option value="Pending Review">Pending Review</option>
                  <option value="Approved">Approved</option>
                  <option value="Rejected">Rejected</option>
                  <option value="Reupload Required">Reupload Required</option>
                </select>
              </div>
            </div>

            <div className="applications-table-container">
              {filteredApps.length === 0 ? (
                <div className="no-applications">
                  <span className="no-apps-icon">📋</span>
                  <p>No applications found</p>
                </div>
              ) : (
                <table className="applications-table">
                  <thead>
                    <tr>
                      <th>Applicant</th>
                      <th>Loan Amount</th>
                      <th>Purpose</th>
                      <th>Income</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredApps.map(app => (
                      <tr key={app.application_id || app.created_at} onClick={() => setSelectedApp(app)}>
                        <td>
                          <div className="applicant-cell">
                            <div className="applicant-name">{app.name || 'N/A'}</div>
                            <div className="applicant-email">{app.email || 'N/A'}</div>
                          </div>
                        </td>
                        <td className="amount-cell">₹{app.loan_amount?.toLocaleString() || 'N/A'}</td>
                        <td>{app.loan_purpose || 'N/A'}</td>
                        <td>₹{app.monthly_income?.toLocaleString() || 'N/A'}</td>
                        <td>{getStatusBadge(app.status)}</td>
                        <td>
                          <div style={{ display: 'flex', gap: '8px' }}>
                            <button className="view-btn" onClick={(e) => { e.stopPropagation(); setSelectedApp(app); }}>
                              View →
                            </button>
                            <button className="remove-btn" onClick={(e) => handleRemove(app.application_id, e)}>
                              Remove
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </>
        ) : (
          <div className="application-detail-view">
            <div className="detail-header">
              <button onClick={() => setSelectedApp(null)} className="back-button">
                ← Back to Applications
              </button>
              <h1>Application Details</h1>
            </div>

            <div className="detail-container">
              <div className="detail-content">
                {/* Personal Information Section */}
                <section className="detail-section">
                  <div className="section-header">
                    <h2>Personal Information</h2>
                    {getStatusBadge(selectedApp.status)}
                  </div>
                  <div className="section-grid">
                    <div className="info-card">
                      <label>Full Name</label>
                      <div className="info-value">{selectedApp.name || 'N/A'}</div>
                    </div>
                    <div className="info-card">
                      <label>Email Address</label>
                      <div className="info-value">{selectedApp.email || 'N/A'}</div>
                    </div>
                    <div className="info-card">
                      <label>Phone Number</label>
                      <div className="info-value">{selectedApp.phone || 'N/A'}</div>
                    </div>
                    <div className="info-card">
                      <label>Date of Birth</label>
                      <div className="info-value">{selectedApp.dob || 'N/A'}</div>
                    </div>
                    <div className="info-card">
                      <label>Category</label>
                      <div className="info-value">{selectedApp.category || 'N/A'}</div>
                    </div>
                    <div className="info-card">
                      <label>Employment Type</label>
                      <div className="info-value">{selectedApp.employment_type || 'N/A'}</div>
                    </div>
                  </div>
                </section>

                {/* Loan Information Section */}
                <section className="detail-section">
                  <div className="section-header">
                    <h2>Loan Information</h2>
                  </div>
                  <div className="section-grid">
                    <div className="info-card highlight">
                      <label>Loan Amount</label>
                      <div className="info-value amount">₹{selectedApp.loan_amount?.toLocaleString() || 'N/A'}</div>
                    </div>
                    <div className="info-card">
                      <label>Loan Purpose</label>
                      <div className="info-value">{selectedApp.loan_purpose || 'N/A'}</div>
                    </div>
                    <div className="info-card">
                      <label>Monthly Income</label>
                      <div className="info-value">₹{selectedApp.monthly_income?.toLocaleString() || 'N/A'}</div>
                    </div>
                    <div className="info-card">
                      <label>Selected Option</label>
                      <div className="info-value">
                        {selectedApp.selected_option ? (
                          <div className="option-details">
                            <span>EMI: ₹{selectedApp.selected_option.emi?.toLocaleString()}</span>
                            <span>Tenure: {selectedApp.selected_option.tenure_months} months</span>
                            <span>Rate: {selectedApp.selected_option.interest_rate}%</span>
                          </div>
                        ) : 'N/A'}
                      </div>
                    </div>
                    <div className="info-card">
                      <label>Application ID</label>
                      <div className="info-value code">{selectedApp.application_id || 'N/A'}</div>
                    </div>
                    <div className="info-card">
                      <label>Created Date</label>
                      <div className="info-value">{selectedApp.created_at ? new Date(selectedApp.created_at).toLocaleDateString() : 'N/A'}</div>
                    </div>
                  </div>
                </section>

                {/* Documents Section */}
                <section className="detail-section">
                  <div className="section-header">
                    <h2>Documents</h2>
                  </div>
                  <div className="documents-grid">
                    {selectedApp.documents && Object.keys(selectedApp.documents).length > 0 ? (
                      Object.entries(selectedApp.documents).map(([docType, docUrl]) => (
                        <div key={docType} className="document-card" onClick={() => setSelectedDoc({ type: docType, url: docUrl })}>
                          <div className="doc-icon">
                            {docType === 'aadhaar' && '🆔'}
                            {docType === 'pan' && '💳'}
                            {docType === 'passbook' && '🏦'}
                            {docType === 'income' && '📄'}
                            {!['aadhaar', 'pan', 'passbook', 'income'].includes(docType) && '📄'}
                          </div>
                          <div className="doc-info">
                            <div className="doc-type">{docType.charAt(0).toUpperCase() + docType.slice(1)}</div>
                            <div className="doc-status">✓ Uploaded</div>
                          </div>
                          <div className="doc-action">View →</div>
                        </div>
                      ))
                    ) : (
                      <div className="no-documents">
                        <div className="no-docs-icon">📭</div>
                        <p>No documents uploaded yet</p>
                      </div>
                    )}
                  </div>
                </section>

                {/* Admin Actions Section */}
                <section className="detail-section admin-section">
                  <div className="section-header">
                    <h2>Admin Actions</h2>
                  </div>
                  <div className="admin-content">
                    {selectedApp.admin_comment && (
                      <div className="previous-comment">
                        <label>Previous Comment</label>
                        <div className="comment-box">{selectedApp.admin_comment}</div>
                      </div>
                    )}
                    
                    <div className="comment-input">
                      <label>Admin Comment</label>
                      <textarea
                        placeholder="Enter your comment (required for reject/reupload actions)..."
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        rows="4"
                        className="admin-textarea"
                      />
                    </div>
                    
                    <div className="action-buttons">
                      <button onClick={handleApprove} className="action-btn approve">
                        <span className="btn-icon">✓</span>
                        <span>Approve Application</span>
                      </button>
                      <button onClick={handleRequestReupload} className="action-btn reupload">
                        <span className="btn-icon">↻</span>
                        <span>Request Reupload</span>
                      </button>
                      <button onClick={handleReject} className="action-btn reject">
                        <span className="btn-icon">✕</span>
                        <span>Reject Application</span>
                      </button>
                    </div>
                  </div>
                </section>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Document Modal */}
      {selectedDoc && (
        <div className="modal-overlay" onClick={() => setSelectedDoc(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{selectedDoc.type.toUpperCase()}</h3>
              <button onClick={() => setSelectedDoc(null)} className="modal-close">✕</button>
            </div>
            <div className="modal-body">
              <img 
                src={`${API_BASE}${selectedDoc.url}`} 
                alt={selectedDoc.type}
                className="document-viewer"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200"><text x="50%" y="50%" text-anchor="middle" dy=".3em" fill="%23999">Image not found</text></svg>';
                }}
              />
            </div>
            <div className="modal-footer">
              <a 
                href={`${API_BASE}${selectedDoc.url}`} 
                target="_blank" 
                rel="noopener noreferrer"
                className="modal-btn"
              >
                Open in New Tab →
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminDashboard;
