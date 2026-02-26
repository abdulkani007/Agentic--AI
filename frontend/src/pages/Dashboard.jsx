import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { getUserData, db } from '../firebase';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import ChatBotWidget from '../components/ChatBotWidget';
import VoiceAssistant from '../components/VoiceAssistant';
import axios from 'axios';
import './Dashboard.css';


const API_BASE = 'http://localhost:8000';

function Dashboard() {
  const { currentUser, logout } = useAuth();
  const [userData, setUserData] = useState(null);
  const [mode, setMode] = useState('manual');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [stats, setStats] = useState({ active: 0, approved: 0, documents: 0, pending: 0 });
  const [loading, setLoading] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    fetchData();
  }, [currentUser]);

  useEffect(() => {
    if (!currentUser) return;

    // Fetch announcements and calculate unread count
    const q = query(
      collection(db, 'announcements'),
      where('isActive', '==', true)
    );
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));

      // Fetch read status
      const readsQuery = query(
        collection(db, 'announcementReads'),
        where('userId', '==', currentUser.uid)
      );
      
      onSnapshot(readsQuery, (readsSnapshot) => {
        const readIds = new Set(readsSnapshot.docs.map(doc => doc.data().announcementId));
        const unread = data.filter(a => !readIds.has(a.id)).length;
        setUnreadCount(unread);
      });
    }, (error) => {
      console.error('Error fetching announcements:', error);
    });
    
    return () => unsubscribe();
  }, [currentUser]);

  const fetchData = async () => {
    try {
      const data = await getUserData(currentUser.uid);
      setUserData(data);
      
      // Fetch user's application
      const response = await axios.get(`${API_BASE}/application/${currentUser.uid}`);
      if (response.data.success && response.data.application) {
        const app = response.data.application;
        setStats({
          active: app.status === 'Pending Review' || app.status === 'Draft' ? 1 : 0,
          approved: app.status === 'Approved' ? app.loan_amount : 0,
          documents: app.documents ? Object.keys(app.documents).length : 0,
          pending: app.status === 'Pending Review' ? 1 : 0
        });
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  return (
    <div className="dashboard-layout">
      {/* Sidebar */}
      <aside className={`sidebar ${sidebarCollapsed ? 'collapsed' : ''}`}>
        <div className="sidebar-header">
          <div className="logo">
            <span className="logo-icon">💰</span>
            {!sidebarCollapsed && <span className="logo-text">LoanAI</span>}
          </div>
        </div>

        <nav className="sidebar-nav">
          <Link to="/dashboard" className="nav-item active">
            <span className="nav-icon">📊</span>
            {!sidebarCollapsed && <span>Dashboard</span>}
          </Link>
          <Link to="/apply" className="nav-item">
            <span className="nav-icon">📝</span>
            {!sidebarCollapsed && <span>Apply Loan</span>}
          </Link>
          <Link to="/my-loans" className="nav-item">
            <span className="nav-icon">💼</span>
            {!sidebarCollapsed && <span>My Loans</span>}
          </Link>
          <Link to="/upload" className="nav-item">
            <span className="nav-icon">📄</span>
            {!sidebarCollapsed && <span>Documents</span>}
          </Link>
          <Link to="/status" className="nav-item">
            <span className="nav-icon">🔍</span>
            {!sidebarCollapsed && <span>Status</span>}
          </Link>
          <Link to="/announcements" className="nav-item">
            <span className="nav-icon">🔔</span>
            {!sidebarCollapsed && (
              <span className="nav-with-badge">
                Announcements
                {unreadCount > 0 && <span className="nav-badge">{unreadCount}</span>}
              </span>
            )}
          </Link>
          <Link to="/profile" className="nav-item">
            <span className="nav-icon">👤</span>
            {!sidebarCollapsed && <span>Profile</span>}
          </Link>
          <button onClick={() => setMode(mode === 'ai' ? 'manual' : 'ai')} className="nav-item">
            <span className="nav-icon">🤖</span>
            {!sidebarCollapsed && <span>AI Assistant</span>}
          </button>
        </nav>

        <div className="sidebar-footer">
          <button onClick={handleLogout} className="nav-item logout">
            <span className="nav-icon">🚪</span>
            {!sidebarCollapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        <div className="content-wrapper">
          {/* Welcome Section */}
          <div className="welcome-banner fade-in">
            <div>
              <h1>Welcome back, {userData?.name || currentUser?.email?.split('@')[0]}! 👋</h1>
              <p>Manage your loan applications and track your progress</p>
            </div>
            <div className="quick-stats-mini">
              <div className="mini-stat">
                <span className="mini-stat-value">{loading ? '...' : stats.active}</span>
                <span className="mini-stat-label">Active</span>
              </div>
              <div className="mini-stat">
                <span className="mini-stat-value">{loading ? '...' : `₹${stats.approved.toLocaleString()}`}</span>
                <span className="mini-stat-label">Approved</span>
              </div>
            </div>
          </div>

          {/* Action Cards */}
          <div className="action-cards fade-in">
            <Link to="/apply" className="action-card">
              <div className="card-icon-wrapper blue">
                <span className="card-icon">📝</span>
              </div>
              <div className="card-content">
                <h3>Apply for Loan</h3>
                <p>Start a new loan application with AI-powered system</p>
              </div>
              <div className="card-arrow">→</div>
            </Link>

            <Link to="/status" className="action-card">
              <div className="card-icon-wrapper green">
                <span className="card-icon">📊</span>
              </div>
              <div className="card-content">
                <h3>Application Status</h3>
                <p>Track your loan application progress in real-time</p>
              </div>
              <div className="card-arrow">→</div>
            </Link>

            <Link to="/upload" className="action-card">
              <div className="card-icon-wrapper amber">
                <span className="card-icon">📄</span>
              </div>
              <div className="card-content">
                <h3>Documents</h3>
                <p>Upload and manage your required documents</p>
              </div>
              <div className="card-arrow">→</div>
            </Link>
          </div>

          {/* Stats Section */}
          <div className="stats-section fade-in">
            <h2>Quick Overview</h2>
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-icon blue">📋</div>
                <div className="stat-info">
                  <div className="stat-value">{loading ? '...' : stats.active}</div>
                  <div className="stat-label">Active Applications</div>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon green">✓</div>
                <div className="stat-info">
                  <div className="stat-value">{loading ? '...' : `₹${stats.approved.toLocaleString()}`}</div>
                  <div className="stat-label">Total Approved</div>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon amber">📁</div>
                <div className="stat-info">
                  <div className="stat-value">{loading ? '...' : stats.documents}</div>
                  <div className="stat-label">Documents Uploaded</div>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon red">⏱</div>
                <div className="stat-info">
                  <div className="stat-value">{loading ? '...' : stats.pending}</div>
                  <div className="stat-label">Pending Review</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <ChatBotWidget />
      <VoiceAssistant />
    </div>
  );
}

export default Dashboard;
