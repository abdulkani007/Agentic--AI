import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import './Chat.css';

const API_BASE = 'http://localhost:8000';

function Chat() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [sessionId, setSessionId] = useState(null);
  const [currentStep, setCurrentStep] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showUpload, setShowUpload] = useState(false);
  const [files, setFiles] = useState({});
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [messages]);

  useEffect(() => {
    startChat();
  }, []);

  const startChat = async () => {
    try {
      const response = await axios.post(`${API_BASE}/start-chat`);
      setSessionId(response.data.session_id);
      setCurrentStep(response.data.step);
      addMessage(response.data.message, 'bot');
    } catch (error) {
      console.error('Error starting chat:', error);
    }
  };

  const addMessage = (text, sender, data = null) => {
    setMessages(prev => [...prev, { text, sender, data, timestamp: new Date() }]);
  };

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userInput = input.trim();
    addMessage(userInput, 'user');
    setInput('');
    setLoading(true);

    try {
      const response = await axios.post(`${API_BASE}/next-step`, {
        session_id: sessionId,
        user_input: userInput
      });

      setCurrentStep(response.data.step);

      if (response.data.type === 'options') {
        addMessage(response.data.message, 'bot', { options: response.data.options });
      } else if (response.data.type === 'document_request') {
        addMessage(response.data.message, 'bot');
        setShowUpload(true);
      } else if (response.data.type === 'error') {
        addMessage(response.data.message, 'bot');
      } else {
        addMessage(response.data.message, 'bot');
      }
    } catch (error) {
      console.error('Error in handleSend:', error);
      addMessage('Sorry, something went wrong. Please try again.', 'bot');
    } finally {
      setLoading(false);
    }
  };

  const handleOptionSelect = async (optionId) => {
    addMessage(`Selected Option ${optionId}`, 'user');
    setLoading(true);

    try {
      const response = await axios.post(`${API_BASE}/select-option`, {
        session_id: sessionId,
        option_id: optionId
      });

      console.log('Option selection response:', response.data);
      setCurrentStep(response.data.step);
      addMessage(response.data.message, 'bot');
    } catch (error) {
      console.error('Error selecting option:', error);
      addMessage('Error selecting option. Please try again.', 'bot');
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (docType, file) => {
    setFiles(prev => ({ ...prev, [docType]: file }));
  };

  const handleUpload = async () => {
    if (!files.aadhaar || !files.pan || !files.passbook || !files.income) {
      alert('Please upload all required documents');
      return;
    }

    setLoading(true);
    addMessage('Uploading documents...', 'user');

    try {
      const formData = new FormData();
      formData.append('session_id', sessionId);
      formData.append('aadhaar', files.aadhaar);
      formData.append('pan', files.pan);
      formData.append('passbook', files.passbook);
      formData.append('income', files.income);

      const response = await axios.post(`${API_BASE}/upload-documents`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      setShowUpload(false);

      if (response.data.approved) {
        addMessage(
          `🎉 Congratulations! Your loan has been APPROVED!\n\n` +
          `Loan Amount: ₹${response.data.application_data.loan_amount.toLocaleString()}\n` +
          `EMI: ₹${response.data.application_data.emi.toLocaleString()}\n` +
          `Tenure: ${response.data.application_data.tenure} months\n` +
          `Interest Rate: ${response.data.application_data.interest_rate}%\n\n` +
          `Reason: ${response.data.reason}\n` +
          `Credit Score: ${response.data.credit_score}`,
          'bot',
          { pdfUrl: response.data.pdf_url }
        );
      } else {
        addMessage(
          `❌ Sorry, your loan application was not approved.\n\n` +
          `Reason: ${response.data.reason}\n` +
          `Credit Score: ${response.data.credit_score}`,
          'bot'
        );
      }
    } catch (error) {
      console.error('Error uploading documents:', error);
      addMessage('Error uploading documents. Please try again.', 'bot');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="chat-container">
      <div className="chat-header">
        <h1>🤖 AI Loan Assistant</h1>
        <p>Powered by Agentic AI</p>
      </div>

      <div className="chat-messages">
        {messages.map((msg, idx) => (
          <div key={idx} className={`message ${msg.sender}`}>
            <div className="message-content">
              <div className="message-text">{msg.text}</div>
              
              {msg.data?.options && (
                <div className="loan-options">
                  {msg.data.options.map(option => (
                    <div key={option.option_id} className="option-card">
                      <h3>Option {option.option_id}</h3>
                      <p className="option-desc">{option.description}</p>
                      <div className="option-details">
                        <div className="detail">
                          <span className="label">Tenure:</span>
                          <span className="value">{option.tenure_months} months</span>
                        </div>
                        <div className="detail">
                          <span className="label">Interest:</span>
                          <span className="value">{option.interest_rate}%</span>
                        </div>
                        <div className="detail">
                          <span className="label">EMI:</span>
                          <span className="value">₹{option.emi.toLocaleString()}</span>
                        </div>
                        <div className="detail">
                          <span className="label">Total:</span>
                          <span className="value">₹{option.total_payable.toLocaleString()}</span>
                        </div>
                      </div>
                      <button 
                        className="select-btn"
                        onClick={() => handleOptionSelect(option.option_id)}
                      >
                        Select This Option
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {msg.data?.pdfUrl && (
                <a 
                  href={`${API_BASE}${msg.data.pdfUrl}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="download-btn"
                >
                  📄 Download Sanction Letter
                </a>
              )}
            </div>
          </div>
        ))}

        {showUpload && (
          <div className="upload-section">
            <h3>📎 Upload Documents</h3>
            <div className="upload-grid">
              {['aadhaar', 'pan', 'passbook', 'income'].map(docType => (
                <div key={docType} className="upload-item">
                  <label>{docType.charAt(0).toUpperCase() + docType.slice(1)}</label>
                  <input
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={(e) => handleFileChange(docType, e.target.files[0])}
                  />
                  {files[docType] && <span className="file-name">✓ {files[docType].name}</span>}
                </div>
              ))}
            </div>
            <button className="upload-btn" onClick={handleUpload} disabled={loading}>
              {loading ? 'Uploading...' : 'Submit Documents'}
            </button>
          </div>
        )}

        {loading && (
          <div className="message bot">
            <div className="message-content">
              <div className="typing-indicator">
                <span></span><span></span><span></span>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {!showUpload && (
        <div className="chat-input">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Type your message..."
            disabled={loading}
          />
          <button onClick={handleSend} disabled={loading || !input.trim()}>
            Send
          </button>
        </div>
      )}
    </div>
  );
}

export default Chat;
