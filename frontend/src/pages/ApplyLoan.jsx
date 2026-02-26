import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import './ApplyLoan.css';

const API_BASE = 'http://localhost:8000';

function ApplyLoan() {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState(null);
  const [loanOptions, setLoanOptions] = useState([]);
  
  const [formData, setFormData] = useState({
    name: '',
    dob: '',
    category: '',
    city: '',
    place: '',
    state: '',
    pincode: '',
    aadhaar: '',
    occupation: '',
    loan_purpose: '',
    loan_amount: '',
    monthly_income: '',
    employment_type: '',
    phone: '',
    email: currentUser?.email || '',
    selected_option: null
  });
  
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    if (errors[name]) setErrors({ ...errors, [name]: '' });
  };
  
  const validateStep1 = () => {
    const newErrors = {};
    if (!formData.name) newErrors.name = 'Required';
    if (!formData.dob) newErrors.dob = 'Required';
    if (!formData.phone) newErrors.phone = 'Required';
    if (!formData.category) newErrors.category = 'Required';
    if (!formData.city) newErrors.city = 'Required';
    if (!formData.state) newErrors.state = 'Required';
    if (formData.pincode && !/^\d{6}$/.test(formData.pincode)) newErrors.pincode = 'Must be 6 digits';
    if (formData.aadhaar && !/^\d{0,12}$/.test(formData.aadhaar)) newErrors.aadhaar = 'Max 12 digits';
    if (!formData.occupation) newErrors.occupation = 'Required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const startApplication = async () => {
    try {
      const response = await axios.post(`${API_BASE}/start-chat`);
      setSessionId(response.data.session_id);
    } catch (error) {
      console.error('Error starting application:', error);
    }
  };

  const handleNext = async () => {
    if (step === 1) {
      if (!validateStep1()) return;
      await startApplication();
      setStep(2);
    } else if (step === 2) {
      // Generate loan options
      setLoading(true);
      try {
        const options = [
          { option_id: 1, tenure_months: 6, interest_rate: 9, emi: Math.round(formData.loan_amount / 6 * 1.045), description: 'Short-term' },
          { option_id: 2, tenure_months: 12, interest_rate: 10, emi: Math.round(formData.loan_amount / 12 * 1.05), description: 'Medium-term' },
          { option_id: 3, tenure_months: 24, interest_rate: 12, emi: Math.round(formData.loan_amount / 24 * 1.06), description: 'Long-term' }
        ];
        setLoanOptions(options);
        setStep(3);
      } catch (error) {
        console.error('Error:', error);
      } finally {
        setLoading(false);
      }
    } else if (step === 3 && formData.selected_option) {
      setStep(4);
    }
  };

  const handleSubmit = async () => {
    try {
      setLoading(true);
      
      const applicationData = {
        user_id: currentUser.uid,
        name: formData.name,
        category: formData.category,
        city: formData.city,
        place: formData.place || '',
        state: formData.state,
        pincode: formData.pincode || '',
        occupation: formData.occupation,
        dob: formData.dob,
        phone: formData.phone,
        email: formData.email,
        loan_purpose: formData.loan_purpose,
        loan_amount: parseInt(formData.loan_amount),
        monthly_income: parseInt(formData.monthly_income),
        employment_type: formData.employment_type,
        selected_option: formData.selected_option,
        status: 'Draft',
        documents: {},
        admin_comment: ''
      };

      const response = await axios.post(`${API_BASE}/save-application`, applicationData);
      
      if (response.data.success) {
        localStorage.setItem('loanApplication', JSON.stringify({ 
          ...formData, 
          sessionId, 
          userId: currentUser.uid,
          application_id: response.data.application_id 
        }));
        navigate('/upload');
      } else {
        alert('Error saving application. Please try again.');
      }
    } catch (error) {
      console.error('Error saving application:', error);
      alert('Error saving application. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const selectOption = (option) => {
    setFormData({ ...formData, selected_option: option });
  };

  return (
    <div className="apply-loan">
      <div className="apply-container">
        <button onClick={() => navigate('/dashboard')} className="back-btn">
          ← Back to Dashboard
        </button>
        
        <div className="progress-bar">
          <div className={`progress-step ${step >= 1 ? 'active' : ''}`}>1. Personal</div>
          <div className={`progress-step ${step >= 2 ? 'active' : ''}`}>2. Financial</div>
          <div className={`progress-step ${step >= 3 ? 'active' : ''}`}>3. Loan Options</div>
          <div className={`progress-step ${step >= 4 ? 'active' : ''}`}>4. Review</div>
        </div>

        <div className="form-card">
          {step === 1 && (
            <div className="form-step">
              <h2>Personal Details</h2>
              <div className="form-grid">
                <div className="form-group">
                  <input name="name" placeholder="Full Name" value={formData.name} onChange={handleChange} className={errors.name ? 'error' : ''} />
                  {errors.name && <span className="error-text">{errors.name}</span>}
                </div>
                <div className="form-group">
                  <input name="dob" type="date" placeholder="Date of Birth" value={formData.dob} onChange={handleChange} className={errors.dob ? 'error' : ''} />
                  {errors.dob && <span className="error-text">{errors.dob}</span>}
                </div>
                <div className="form-group">
                  <select name="category" value={formData.category} onChange={handleChange} className={errors.category ? 'error' : ''}>
                    <option value="">Select Category</option>
                    <option value="SC">SC</option>
                    <option value="ST">ST</option>
                    <option value="BCM">BCM</option>
                    <option value="MBC">MBC</option>
                    <option value="OBC">OBC</option>
                    <option value="OC">OC</option>
                    <option value="General">General</option>
                  </select>
                  {errors.category && <span className="error-text">{errors.category}</span>}
                </div>
                <div className="form-group">
                  <select name="occupation" value={formData.occupation} onChange={handleChange} className={errors.occupation ? 'error' : ''}>
                    <option value="">Select Occupation</option>
                    <option value="Student">Student</option>
                    <option value="Govt Employee">Govt Employee</option>
                    <option value="Private">Private</option>
                    <option value="Business">Business</option>
                    <option value="Other">Other</option>
                  </select>
                  {errors.occupation && <span className="error-text">{errors.occupation}</span>}
                </div>
                <div className="form-group">
                  <input name="city" placeholder="City" value={formData.city} onChange={handleChange} className={errors.city ? 'error' : ''} />
                  {errors.city && <span className="error-text">{errors.city}</span>}
                </div>
                <div className="form-group">
                  <input name="place" placeholder="Place / Area" value={formData.place} onChange={handleChange} />
                </div>
                <div className="form-group">
                  <input name="state" placeholder="State" value={formData.state} onChange={handleChange} className={errors.state ? 'error' : ''} />
                  {errors.state && <span className="error-text">{errors.state}</span>}
                </div>
                <div className="form-group">
                  <input name="pincode" placeholder="Pincode (6 digits)" value={formData.pincode} onChange={handleChange} maxLength="6" className={errors.pincode ? 'error' : ''} />
                  {errors.pincode && <span className="error-text">{errors.pincode}</span>}
                </div>
                <div className="form-group">
                  <input name="phone" placeholder="Phone Number" value={formData.phone} onChange={handleChange} className={errors.phone ? 'error' : ''} />
                  {errors.phone && <span className="error-text">{errors.phone}</span>}
                </div>
                <div className="form-group">
                  <input name="email" type="email" placeholder="Email" value={formData.email} onChange={handleChange} />
                </div>
                <div className="form-group full-width">
                  <input name="aadhaar" placeholder="Aadhaar Number (Optional)" value={formData.aadhaar} onChange={handleChange} maxLength="12" className={errors.aadhaar ? 'error' : ''} />
                  {errors.aadhaar && <span className="error-text">{errors.aadhaar}</span>}
                </div>
              </div>
              <button onClick={handleNext}>Next →</button>
            </div>
          )}

          {step === 2 && (
            <div className="form-step">
              <h2>Financial Details</h2>
              <input name="loan_purpose" placeholder="Loan Purpose" value={formData.loan_purpose} onChange={handleChange} required />
              <input name="loan_amount" type="number" placeholder="Loan Amount (₹)" value={formData.loan_amount} onChange={handleChange} required />
              <input name="monthly_income" type="number" placeholder="Monthly Income (₹)" value={formData.monthly_income} onChange={handleChange} required />
              <select name="employment_type" value={formData.employment_type} onChange={handleChange} required>
                <option value="">Select Employment Type</option>
                <option value="Salaried">Salaried</option>
                <option value="Self-employed">Self-employed</option>
                <option value="Business">Business Owner</option>
              </select>
              <button onClick={handleNext} disabled={!formData.loan_amount || !formData.monthly_income || !formData.employment_type}>
                {loading ? 'Loading...' : 'Next →'}
              </button>
            </div>
          )}

          {step === 3 && (
            <div className="form-step">
              <h2>Select Loan Option</h2>
              <div className="options-grid">
                {loanOptions.map(option => (
                  <div 
                    key={option.option_id} 
                    className={`option-card ${formData.selected_option?.option_id === option.option_id ? 'selected' : ''}`}
                    onClick={() => selectOption(option)}
                  >
                    <h3>Option {option.option_id}</h3>
                    <p>{option.description}</p>
                    <div className="option-detail">Tenure: {option.tenure_months} months</div>
                    <div className="option-detail">Interest: {option.interest_rate}%</div>
                    <div className="option-detail">EMI: ₹{option.emi.toLocaleString()}</div>
                  </div>
                ))}
              </div>
              <button onClick={handleNext} disabled={!formData.selected_option}>Next →</button>
            </div>
          )}

          {step === 4 && (
            <div className="form-step">
              <div className="review-layout">
                <div className="review-left">
                  <div className="review-card">
                    <h2>Personal Information</h2>
                    <div className="review-section-grid">
                      <div className="review-item">
                        <div className="review-label">Name</div>
                        <div className="review-value">{formData.name}</div>
                      </div>
                      <div className="review-item">
                        <div className="review-label">Date of Birth</div>
                        <div className="review-value">{formData.dob}</div>
                      </div>
                      <div className="review-item">
                        <div className="review-label">Category</div>
                        <div className="review-value">{formData.category}</div>
                      </div>
                      <div className="review-item">
                        <div className="review-label">Occupation</div>
                        <div className="review-value">{formData.occupation}</div>
                      </div>
                      <div className="review-item">
                        <div className="review-label">City</div>
                        <div className="review-value">{formData.city}</div>
                      </div>
                      <div className="review-item">
                        <div className="review-label">State</div>
                        <div className="review-value">{formData.state}</div>
                      </div>
                      <div className="review-item">
                        <div className="review-label">Pincode</div>
                        <div className="review-value">{formData.pincode}</div>
                      </div>
                      <div className="review-item">
                        <div className="review-label">Phone</div>
                        <div className="review-value">{formData.phone}</div>
                      </div>
                    </div>
                  </div>

                  <div className="review-card">
                    <h2>Loan Information</h2>
                    <div className="review-section-grid">
                      <div className="review-item">
                        <div className="review-label">Loan Amount</div>
                        <div className="review-value highlight">₹{parseInt(formData.loan_amount).toLocaleString()}</div>
                      </div>
                      <div className="review-item">
                        <div className="review-label">Purpose</div>
                        <div className="review-value">{formData.loan_purpose}</div>
                      </div>
                      <div className="review-item">
                        <div className="review-label">Monthly Income</div>
                        <div className="review-value">₹{parseInt(formData.monthly_income).toLocaleString()}</div>
                      </div>
                      <div className="review-item">
                        <div className="review-label">Employment Type</div>
                        <div className="review-value">{formData.employment_type}</div>
                      </div>
                      <div className="review-item">
                        <div className="review-label">EMI</div>
                        <div className="review-value">₹{formData.selected_option?.emi.toLocaleString()}</div>
                      </div>
                      <div className="review-item">
                        <div className="review-label">Tenure</div>
                        <div className="review-value">{formData.selected_option?.tenure_months} months</div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="review-right">
                  <div className="review-card sticky">
                    <h2>Actions</h2>
                    <button onClick={() => setStep(1)} className="edit-btn-full">
                      Edit Details
                    </button>
                    <button onClick={handleSubmit} className="submit-btn-full">
                      Proceed to Document Upload
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ApplyLoan;
