import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import AdminProtectedRoute from './components/AdminProtectedRoute';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';
import AdminAnnouncements from './pages/AdminAnnouncements';
import AdminHistory from './pages/AdminHistory';
import ApplyLoan from './pages/ApplyLoan';
import UploadDocuments from './pages/UploadDocuments';
import Status from './pages/Status';
import Profile from './pages/Profile';
import UserAnnouncements from './pages/UserAnnouncements';
import MyLoans from './pages/MyLoans';
import './App.css';

function AppContent() {
  const location = useLocation();
  
  // Hide Navbar on authenticated pages (they have sidebar)
  const hideNavbar = ['/dashboard', '/apply', '/my-loans', '/upload', '/status', '/profile', '/announcements', '/admin'].some(path => 
    location.pathname.startsWith(path)
  );

  return (
    <div className="App">
      {!hideNavbar && <Navbar />}
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard" element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        } />
        <Route path="/apply" element={
          <ProtectedRoute>
            <ApplyLoan />
          </ProtectedRoute>
        } />
        <Route path="/my-loans" element={
          <ProtectedRoute>
            <MyLoans />
          </ProtectedRoute>
        } />
        <Route path="/upload" element={
          <ProtectedRoute>
            <UploadDocuments />
          </ProtectedRoute>
        } />
        <Route path="/status" element={
          <ProtectedRoute>
            <Status />
          </ProtectedRoute>
        } />
        <Route path="/profile" element={
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        } />
        <Route path="/announcements" element={
          <ProtectedRoute>
            <UserAnnouncements />
          </ProtectedRoute>
        } />
        <Route path="/admin-login" element={<AdminLogin />} />
        <Route path="/admin" element={
          <AdminProtectedRoute>
            <AdminDashboard />
          </AdminProtectedRoute>
        } />
        <Route path="/admin/history" element={
          <AdminProtectedRoute>
            <AdminHistory />
          </AdminProtectedRoute>
        } />
        <Route path="/admin/announcements" element={
          <AdminProtectedRoute>
            <AdminAnnouncements />
          </AdminProtectedRoute>
        } />
      </Routes>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppContent />
      </Router>
    </AuthProvider>
  );
}

export default App;
