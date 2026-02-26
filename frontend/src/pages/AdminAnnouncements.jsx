import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { db } from '../firebase';
import { collection, addDoc, updateDoc, deleteDoc, doc, onSnapshot, query, orderBy, serverTimestamp } from 'firebase/firestore';
import './AdminAnnouncements.css';

function AdminAnnouncements() {
  const navigate = useNavigate();
  const [announcements, setAnnouncements] = useState([]);
  const [formData, setFormData] = useState({ title: '', message: '', isActive: true });
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const q = query(collection(db, 'announcements'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setAnnouncements(data);
    }, (error) => {
      console.error('Error fetching announcements:', error);
      // Fallback: fetch without orderBy
      const simpleUnsubscribe = onSnapshot(collection(db, 'announcements'), (snapshot) => {
        const data = snapshot.docs
          .map(doc => ({ id: doc.id, ...doc.data() }))
          .sort((a, b) => {
            const aTime = a.createdAt?.toDate?.() || new Date(0);
            const bTime = b.createdAt?.toDate?.() || new Date(0);
            return bTime - aTime;
          });
        setAnnouncements(data);
      });
      return simpleUnsubscribe;
    });
    return unsubscribe;
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.message.trim()) {
      alert('Please fill in all fields');
      return;
    }

    setLoading(true);
    try {
      if (editingId) {
        await updateDoc(doc(db, 'announcements', editingId), {
          title: formData.title,
          message: formData.message,
          isActive: formData.isActive
        });
        setEditingId(null);
      } else {
        await addDoc(collection(db, 'announcements'), {
          title: formData.title,
          message: formData.message,
          isActive: formData.isActive,
          createdAt: serverTimestamp(),
          createdBy: 'admin'
        });
      }
      setFormData({ title: '', message: '', isActive: true });
    } catch (error) {
      console.error('Error saving announcement:', error);
      alert('Error saving announcement');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (announcement) => {
    setFormData({
      title: announcement.title,
      message: announcement.message,
      isActive: announcement.isActive
    });
    setEditingId(announcement.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this announcement?')) return;
    try {
      await deleteDoc(doc(db, 'announcements', id));
    } catch (error) {
      console.error('Error deleting announcement:', error);
      alert('Error deleting announcement');
    }
  };

  const handleCancel = () => {
    setFormData({ title: '', message: '', isActive: true });
    setEditingId(null);
  };

  return (
    <div className="admin-announcements-page">
      <div className="announcements-container">
        <button onClick={() => navigate('/admin')} className="back-btn">
          ← Back to Dashboard
        </button>

        <div className="announcements-card">
          <h1>{editingId ? 'Edit Announcement' : 'Create Announcement'}</h1>

          <form onSubmit={handleSubmit} className="announcement-form">
            <div className="form-group">
              <label>Title</label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="Enter announcement title"
                required
              />
            </div>

            <div className="form-group">
              <label>Message</label>
              <textarea
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                placeholder="Enter announcement message"
                rows="4"
                required
              />
            </div>

            <div className="form-group checkbox-group">
              <label>
                <input
                  type="checkbox"
                  checked={formData.isActive}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                />
                <span>Active (visible to users)</span>
              </label>
            </div>

            <div className="form-actions">
              <button type="submit" className="publish-btn" disabled={loading}>
                {loading ? 'Saving...' : (editingId ? 'Update' : 'Publish')}
              </button>
              {editingId && (
                <button type="button" onClick={handleCancel} className="cancel-btn">
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        <div className="announcements-list">
          <h2>All Announcements ({announcements.length})</h2>
          {announcements.length === 0 ? (
            <div className="no-announcements">No announcements yet</div>
          ) : (
            announcements.map(announcement => (
              <div key={announcement.id} className="announcement-item">
                <div className="announcement-header">
                  <h3>{announcement.title}</h3>
                  <span className={`status-badge ${announcement.isActive ? 'active' : 'inactive'}`}>
                    {announcement.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <p className="announcement-message">{announcement.message}</p>
                <div className="announcement-meta">
                  <span>Created: {announcement.createdAt?.toDate().toLocaleDateString()}</span>
                </div>
                <div className="announcement-actions">
                  <button onClick={() => handleEdit(announcement)} className="edit-btn">
                    Edit
                  </button>
                  <button onClick={() => handleDelete(announcement.id)} className="delete-btn">
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default AdminAnnouncements;
