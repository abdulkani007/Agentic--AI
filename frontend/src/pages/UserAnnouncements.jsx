import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../firebase';
import { collection, query, where, onSnapshot, addDoc, serverTimestamp } from 'firebase/firestore';
import './UserAnnouncements.css';

function UserAnnouncements() {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [announcements, setAnnouncements] = useState([]);
  const [readAnnouncements, setReadAnnouncements] = useState(new Set());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!currentUser) return;

    // Fetch active announcements
    const announcementsQuery = query(
      collection(db, 'announcements'),
      where('isActive', '==', true)
    );

    const unsubAnnouncements = onSnapshot(announcementsQuery, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })).sort((a, b) => {
        const aTime = a.createdAt?.toDate?.() || new Date(0);
        const bTime = b.createdAt?.toDate?.() || new Date(0);
        return bTime - aTime;
      });
      setAnnouncements(data);
      setLoading(false);
    });

    // Fetch read status for current user
    const readsQuery = query(
      collection(db, 'announcementReads'),
      where('userId', '==', currentUser.uid)
    );

    const unsubReads = onSnapshot(readsQuery, (snapshot) => {
      const readIds = new Set(snapshot.docs.map(doc => doc.data().announcementId));
      setReadAnnouncements(readIds);
    });

    return () => {
      unsubAnnouncements();
      unsubReads();
    };
  }, [currentUser]);

  const markAsRead = async (announcementId) => {
    if (readAnnouncements.has(announcementId)) return;

    try {
      await addDoc(collection(db, 'announcementReads'), {
        announcementId,
        userId: currentUser.uid,
        readAt: serverTimestamp()
      });
    } catch (error) {
      console.error('Error marking as read:', error);
    }
  };

  const formatDateTime = (timestamp) => {
    if (!timestamp) return 'Just now';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp.seconds * 1000);
    return date.toLocaleString('en-US', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  if (loading) {
    return (
      <div className="user-announcements-page">
        <div className="announcements-loading">Loading...</div>
      </div>
    );
  }

  return (
    <div className="user-announcements-page">
      <div className="announcements-wrapper">
        <button onClick={() => navigate('/dashboard')} className="back-btn">
          ← Back to Dashboard
        </button>

        <div className="announcements-header">
          <h1>📢 Announcements</h1>
          <p>{announcements.length} total announcements</p>
        </div>

        {announcements.length === 0 ? (
          <div className="no-announcements-msg">
            <span className="no-icon">📭</span>
            <p>No announcements at this time</p>
          </div>
        ) : (
          <div className="announcements-list">
            {announcements.map(announcement => {
              const isRead = readAnnouncements.has(announcement.id);
              return (
                <div
                  key={announcement.id}
                  className={`announcement-card ${isRead ? 'read' : 'unread'}`}
                  onClick={() => markAsRead(announcement.id)}
                >
                  <div className="announcement-header-row">
                    <h3>{announcement.title}</h3>
                    <span className={`status-badge ${isRead ? 'read-badge' : 'new-badge'}`}>
                      {isRead ? 'Read' : 'New'}
                    </span>
                  </div>
                  <p className="announcement-text">{announcement.message}</p>
                  <div className="announcement-footer">
                    <span className="announcement-date">
                      📅 {formatDateTime(announcement.createdAt)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default UserAnnouncements;
