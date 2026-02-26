import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './UploadDocuments.css';

const API_BASE = 'http://localhost:8000';

function UploadDocuments() {
  const navigate = useNavigate();
  const [files, setFiles] = useState({});
  const [loading, setLoading] = useState(false);
  const [applicationData, setApplicationData] = useState(null);

  useEffect(() => {
    const data = localStorage.getItem('loanApplication');
    if (data) {
      setApplicationData(JSON.parse(data));
    } else {
      navigate('/apply');
    }
  }, [navigate]);

  const handleFileChange = (docType, file) => {
    setFiles(prev => ({ ...prev, [docType]: file }));
  };

  const handleUpload = async () => {
    if (!files.aadhaar || !files.pan || !files.passbook || !files.income) {
      alert('Please upload all required documents');
      return;
    }

    const application_id = applicationData?.application_id;
    
    if (!application_id) {
      alert('Session expired. Please apply again.');
      navigate('/apply');
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('application_id', application_id);
      formData.append('aadhaar', files.aadhaar);
      formData.append('pan', files.pan);
      formData.append('passbook', files.passbook);
      formData.append('income', files.income);

      const uploadResponse = await axios.post(`${API_BASE}/upload-documents`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (!uploadResponse.data.success) {
        alert(uploadResponse.data.message || 'Error uploading documents');
        setLoading(false);
        return;
      }

      const documentsData = uploadResponse.data.documents;

      const updateResponse = await axios.post(`${API_BASE}/update-application`, {
        application_id: application_id,
        documents: documentsData,
        status: 'Documents Uploaded'
      });

      if (!updateResponse.data.success) {
        alert('Error updating application status');
        setLoading(false);
        return;
      }

      alert('Documents uploaded successfully!');
      localStorage.removeItem('loanApplication');
      navigate('/status');
    } catch (error) {
      console.error('Error in upload process:', error);
      alert(error.response?.data?.message || 'Error uploading documents. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="upload-page">
      <div className="upload-container">
        <button onClick={() => navigate('/dashboard')} className="back-btn">
          ← Back to Dashboard
        </button>
        
        <div className="upload-card">
          <h1>Upload Documents</h1>
          <p className="upload-subtitle">Please upload the following documents to complete your application</p>

          <div className="upload-grid">
            {[
              { key: 'aadhaar', label: 'Aadhaar Card', icon: '🆔' },
              { key: 'pan', label: 'PAN Card', icon: '💳' },
              { key: 'passbook', label: 'Bank Passbook', icon: '🏦' },
              { key: 'income', label: 'Income Certificate', icon: '📄' }
            ].map(doc => (
              <div key={doc.key} className="upload-item">
                <div className="upload-icon">{doc.icon}</div>
                <h3>{doc.label}</h3>
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={(e) => handleFileChange(doc.key, e.target.files[0])}
                  id={doc.key}
                  className="file-input"
                />
                <label htmlFor={doc.key} className="file-label">
                  {files[doc.key] ? '✓ ' + files[doc.key].name : 'Choose File'}
                </label>
              </div>
            ))}
          </div>

          <button onClick={handleUpload} disabled={loading} className="upload-btn">
            {loading ? 'Processing...' : 'Submit Application'}
          </button>

          {loading && (
            <div className="loading-message">
              <div className="spinner"></div>
              <p>Uploading documents and submitting your application...</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default UploadDocuments;
