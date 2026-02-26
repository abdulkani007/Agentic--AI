import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import './Status.css';

const API_BASE = 'http://localhost:8000';

function Status() {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchApplicationStatus();
  }, []);

  const fetchApplicationStatus = async () => {
    setRefreshing(true);
    try {
      if (!currentUser?.uid) {
        const data = localStorage.getItem('loanResult');
        if (data) {
          setApplication(JSON.parse(data));
        } else {
          navigate('/dashboard');
        }
        setLoading(false);
        setRefreshing(false);
        return;
      }

      const response = await axios.get(`${API_BASE}/application/${currentUser.uid}`);
      
      if (response.data.success) {
        setApplication(response.data.application);
      } else {
        const data = localStorage.getItem('loanResult');
        if (data) {
          setApplication(JSON.parse(data));
        } else {
          navigate('/dashboard');
        }
      }
    } catch (error) {
      console.error('Error fetching application:', error);
      const data = localStorage.getItem('loanResult');
      if (data) {
        setApplication(JSON.parse(data));
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const getStatusConfig = (status) => {
    const configs = {
      'Draft': {
        title: 'Application Started',
        description: 'Complete your application by uploading required documents.',
        icon: '📝',
        color: '#64748b',
        currentStep: 0,
        estimatedTime: 'Pending'
      },
      'Documents Uploaded': {
        title: 'Documents Submitted – Under Review',
        description: 'Our verification team is carefully reviewing your submitted documents. This usually takes 24–48 hours.',
        icon: '🔍',
        color: '#F59E0B',
        currentStep: 1,
        estimatedTime: '24-48 hours'
      },
      'Pending Review': {
        title: 'Verification in Progress',
        description: 'Our credit team is evaluating your application and eligibility.',
        icon: '⏳',
        color: '#F59E0B',
        currentStep: 2,
        estimatedTime: '2-3 business days'
      },
      'Approved': {
        title: 'Loan Approved 🎉',
        description: 'Your loan has been successfully approved. You will receive further instructions shortly.',
        icon: '✅',
        color: '#10B981',
        currentStep: 4,
        estimatedTime: 'Completed'
      },
      'Rejected': {
        title: 'Application Not Approved',
        description: 'Unfortunately, your application could not be approved at this time. Please contact support for more details.',
        icon: '❌',
        color: '#EF4444',
        currentStep: 4,
        estimatedTime: 'Completed'
      },
      'Reupload Required': {
        title: 'Resubmission Requested',
        description: 'Please reupload the requested documents to continue processing your application.',
        icon: '📤',
        color: '#F59E0B',
        currentStep: 1,
        estimatedTime: 'Action Required'
      }
    };
    return configs[status] || configs['Pending Review'];
  };

  const progressSteps = [
    { label: 'Application Submitted', icon: '📝' },
    { label: 'Documents Verification', icon: '🔍' },
    { label: 'Risk Assessment', icon: '🛡️' },
    { label: 'Final Decision', icon: '✅' }
  ];

  if (loading) {
    return (
      <div className="status-page">
        <div className="loading-container">
          <div className="loader-spinner"></div>
          <p>Loading your application status...</p>
        </div>
      </div>
    );
  }

  if (!application) {
    return (
      <div className="status-page">
        <div className="status-container">
          <button onClick={() => navigate('/dashboard')} className="back-btn-premium">
            ← Dashboard
          </button>
          <div className="status-glass-card">
            <div className="empty-state">
              <span className="empty-icon">📋</span>
              <h2>No Application Found</h2>
              <p>Start your loan journey today</p>
              <button onClick={() => navigate('/apply')} className="cta-btn">
                Apply for Loan
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const status = application.status || 'Pending Review';
  const config = getStatusConfig(status);

  return (
    <div className="status-page">
      <div className="floating-particles">
        <div className="particle"></div>
        <div className="particle"></div>
        <div className="particle"></div>
      </div>

      <div className="status-container">
        <button onClick={() => navigate('/dashboard')} className="back-btn-premium">
          ← Dashboard
        </button>

        <div className="status-glass-card">
          {/* Status Icon */}
          <div className="status-icon-large" style={{ color: config.color }}>
            {config.icon}
          </div>

          {/* Status Title */}
          <h1 className="status-title-premium">{config.title}</h1>
          
          {/* Status Description */}
          <p className="status-description">{config.description}</p>

          {/* Progress Timeline */}
          <div className="progress-timeline">
            {progressSteps.map((step, index) => (
              <div 
                key={index} 
                className={`timeline-step ${index <= config.currentStep ? 'completed' : ''} ${index === config.currentStep ? 'current' : ''}`}
              >
                <div className="step-icon">{step.icon}</div>
                <div className="step-label">{step.label}</div>
                {index < progressSteps.length - 1 && <div className="step-connector"></div>}
              </div>
            ))}
          </div>

          {/* Estimated Time */}
          <div className="estimated-time">
            <span className="time-icon">⏱️</span>
            <span>Estimated Processing: <strong>{config.estimatedTime}</strong></span>
          </div>

          {/* Application Details */}
          <div className="details-grid">
            <div className="detail-card">
              <div className="detail-icon">👤</div>
              <div className="detail-content">
                <div className="detail-label">Applicant</div>
                <div className="detail-value">{application.name}</div>
              </div>
            </div>
            <div className="detail-card">
              <div className="detail-icon">💰</div>
              <div className="detail-content">
                <div className="detail-label">Loan Amount</div>
                <div className="detail-value">₹{application.loan_amount?.toLocaleString()}</div>
              </div>
            </div>
            <div className="detail-card">
              <div className="detail-icon">🆔</div>
              <div className="detail-content">
                <div className="detail-label">Application ID</div>
                <div className="detail-value">{application.application_id?.substring(0, 8)}...</div>
              </div>
            </div>
            <div className="detail-card">
              <div className="detail-icon">📊</div>
              <div className="detail-content">
                <div className="detail-label">Status</div>
                <div className="detail-value">
                  <span className="status-pill" style={{ background: config.color }}>{status}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Admin Comment */}
          {application.admin_comment && (
            <div className="admin-message-box">
              <div className="message-header">
                <span className="message-icon">💬</span>
                <span>Admin Message</span>
              </div>
              <p>{application.admin_comment}</p>
            </div>
          )}

          {/* Documents Section */}
          {application.documents && Object.keys(application.documents).length > 0 && (
            <div className="documents-section-premium">
              <h3>📄 Uploaded Documents</h3>
              <div className="documents-grid-premium">
                {Object.entries(application.documents).map(([docType, docUrl]) => (
                  <button 
                    key={docType} 
                    onClick={() => window.open(`${API_BASE}${docUrl}`, '_blank')} 
                    className="doc-card-premium"
                  >
                    <span className="doc-icon-premium">📎</span>
                    <span className="doc-name">{docType.toUpperCase()}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="action-buttons">
            <button 
              onClick={fetchApplicationStatus} 
              className={`refresh-btn-premium ${refreshing ? 'refreshing' : ''}`}
              disabled={refreshing}
            >
              <span className="refresh-icon">🔄</span>
              {refreshing ? 'Refreshing...' : 'Refresh Status'}
            </button>

            {status === 'Approved' && (
              <button 
                onClick={async () => {
                  try {
                    const response = await axios.get(`${API_BASE}/generate-sanction/${application.application_id}`);
                    if (response.data.success) {
                      window.open(`${API_BASE}${response.data.pdf_url}`, '_blank');
                    } else {
                      alert(response.data.message);
                    }
                  } catch (error) {
                    alert('Error generating sanction letter');
                  }
                }} 
                className="cta-btn"
              >
                📄 Download Sanction Letter
              </button>
            )}

            {status === 'Reupload Required' && (
              <button onClick={() => navigate('/upload')} className="cta-btn warning">
                📤 Reupload Documents
              </button>
            )}

            {status === 'Draft' && (
              <button onClick={() => navigate('/upload')} className="cta-btn">
                📤 Upload Documents
              </button>
            )}

            {(status === 'Approved' || status === 'Rejected') && (
              <button 
                onClick={() => {
                  localStorage.removeItem('loanApplication');
                  localStorage.removeItem('loanResult');
                  navigate('/apply');
                }} 
                className="secondary-btn"
              >
                Apply for Another Loan
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Status;
