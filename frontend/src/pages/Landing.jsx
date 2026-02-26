import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Landing.css';

function Landing() {
  const [isVisible, setIsVisible] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    setIsVisible(true);
  }, []);

  const handleCTAClick = () => {
    navigate('/login');
  };

  return (
    <div className="landing">
      {/* Navigation */}
      <nav className="navbar">
        <div className="nav-container">
          <div className="nav-logo">
            <span className="logo-text">AgenticAI</span>
          </div>
          <div className="nav-links">
            <button onClick={handleCTAClick} className="nav-link">Login</button>
            <button onClick={handleCTAClick} className="nav-btn">Get Started</button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="hero">
        <div className="hero-container">
          <div className="hero-content">
            <h1 className={`hero-title ${isVisible ? 'fade-in' : ''}`}>
              Intelligent Loan Approval
              <br />Platform for Modern Finance
            </h1>
            <p className={`hero-subtitle ${isVisible ? 'fade-in delay-1' : ''}`}>
              Experience the future of lending with our AI-powered platform that delivers instant decisions, 
              personalized loan options, and seamless digital processing.
            </p>
            <div className={`hero-buttons ${isVisible ? 'fade-in delay-2' : ''}`}>
              <button onClick={handleCTAClick} className="btn-primary">Apply Now</button>
              <button onClick={handleCTAClick} className="btn-secondary">Talk to AI</button>
            </div>
          </div>
          <div className={`hero-visual ${isVisible ? 'fade-in delay-3' : ''}`}>
            <div className="ui-mockup" onClick={handleCTAClick}>
              <div className="mockup-header">
                <div className="mockup-dots">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </div>
              <div className="mockup-content">
                <div className="chat-bubble ai">
                  <div className="bubble-content">
                    <span className="ai-label">AI Assistant</span>
                    <p>I can help you get pre-approved in under 2 minutes. What loan amount are you looking for?</p>
                  </div>
                </div>
                <div className="chat-bubble user">
                  <p>I need ₹5,00,000 for home renovation</p>
                </div>
                <div className="typing-indicator">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="features">
        <div className="section-container">
          <h2 className="section-title">Why Choose Us</h2>
          <div className="features-grid">
            <div className="feature-card" onClick={handleCTAClick}>
              <div className="feature-icon">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
                  <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <h3>Intelligent Risk Evaluation</h3>
              <p>Advanced AI algorithms analyze multiple data points to provide accurate risk assessment and personalized loan terms.</p>
            </div>
            <div className="feature-card" onClick={handleCTAClick}>
              <div className="feature-icon">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
                  <path d="M13 10V3L4 14h7v7l9-11h-7z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <h3>Real-Time AI Processing</h3>
              <p>Get instant loan decisions with our multi-agent AI system that processes applications in real-time, 24/7.</p>
            </div>
            <div className="feature-card" onClick={handleCTAClick}>
              <div className="feature-icon">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <h3>Secure Data Infrastructure</h3>
              <p>Bank-grade security with end-to-end encryption, ensuring your personal and financial data remains protected.</p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="process">
        <div className="section-container">
          <h2 className="section-title">How It Works</h2>
          <div className="process-timeline">
            <div className="timeline-step" onClick={handleCTAClick}>
              <div className="step-number">01</div>
              <div className="step-content">
                <h3>Apply</h3>
                <p>Complete our simple online application in minutes</p>
              </div>
            </div>
            <div className="timeline-connector"></div>
            <div className="timeline-step" onClick={handleCTAClick}>
              <div className="step-number">02</div>
              <div className="step-content">
                <h3>Upload Documents</h3>
                <p>Securely submit your required documents</p>
              </div>
            </div>
            <div className="timeline-connector"></div>
            <div className="timeline-step" onClick={handleCTAClick}>
              <div className="step-number">03</div>
              <div className="step-content">
                <h3>AI Evaluation</h3>
                <p>Our AI agents analyze your application instantly</p>
              </div>
            </div>
            <div className="timeline-connector"></div>
            <div className="timeline-step" onClick={handleCTAClick}>
              <div className="step-number">04</div>
              <div className="step-content">
                <h3>Admin Review & Decision</h3>
                <p>Final review and instant loan approval notification</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* AI Assistant Section */}
      <section className="ai-section">
        <div className="section-container">
          <h2 className="section-title">AI-Powered Assistance</h2>
          <div className="ai-grid">
            <div className="ai-card" onClick={handleCTAClick}>
              <div className="ai-icon">
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none">
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <h3>Chat Assistant</h3>
              <p>Get instant answers to your loan questions with our intelligent chatbot available 24/7.</p>
              <button onClick={handleCTAClick} className="ai-link">Start Chat</button>
            </div>
            <div className="ai-card" onClick={handleCTAClick}>
              <div className="ai-icon">
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none">
                  <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M19 10v2a7 7 0 0 1-14 0v-2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <line x1="12" y1="19" x2="12" y2="23" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <line x1="8" y1="23" x2="16" y2="23" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <h3>Voice Assistant</h3>
              <p>Speak naturally with our voice-enabled AI for a hands-free loan application experience.</p>
              <button onClick={handleCTAClick} className="ai-link">Try Voice</button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Landing;
