import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { getUserData } from '../firebase';
import axios from 'axios';
import './AIMode.css';

const API_BASE = 'http://localhost:8000';

function AIMode({ onComplete }) {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [currentStep, setCurrentStep] = useState(0);
  const [userData, setUserData] = useState(null);
  const [formData, setFormData] = useState({});
  const [isTyping, setIsTyping] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [hasIntroduced, setHasIntroduced] = useState(false);
  const messagesEndRef = useRef(null);
  const recognitionRef = useRef(null);

  const steps = [
    { key: 'name', question: 'What is your full name?', voicePrompt: 'Please tell me your full name.' },
    { key: 'category', question: 'What is your category?', voicePrompt: 'Please tell me your category.' },
    { key: 'city', question: 'Which city do you live in?', voicePrompt: 'Which city do you live in?' },
    { key: 'place', question: 'What is your place or area?', voicePrompt: 'Please tell me your area or place.' },
    { key: 'state', question: 'Which state are you from?', voicePrompt: 'Please tell me your state.' },
    { key: 'pincode', question: 'What is your pincode?', voicePrompt: 'Please tell me your six digit pincode.' },
    { key: 'occupation', question: 'What is your occupation?', voicePrompt: 'What is your occupation?' },
    { key: 'monthly_income', question: 'What is your monthly income?', voicePrompt: 'What is your monthly income?' },
    { key: 'loan_amount', question: 'How much loan amount do you need?', voicePrompt: 'How much loan amount do you need?' },
    { key: 'loan_purpose', question: 'What is the purpose of this loan?', voicePrompt: 'What is the purpose of the loan?' },
    { key: 'tenure', question: 'What loan tenure would you prefer?', voicePrompt: 'How many months tenure do you prefer?' }
  ];

  useEffect(() => {
    const fetchUser = async () => {
      if (currentUser) {
        const data = await getUserData(currentUser.uid);
        setUserData(data);
      }
    };
    fetchUser();
  }, [currentUser]);

  useEffect(() => {
    if (mode === 'voice' && !hasIntroduced) {
      setHasIntroduced(true);
      setTimeout(() => {
        const greeting = "Hello! My name is Aletra. I am your AI Loan Assistant. I will help you apply for your loan step-by-step using voice. Let's begin.";
        addBotMessage(greeting);
        speak(greeting);
        setTimeout(() => {
          askQuestion(0);
        }, 4000);
      }, 500);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  useEffect(() => {
    if (mode === 'voice') {
      initializeSpeechRecognition();
    }
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch (e) {}
      }
    };
  }, [mode]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const initializeSpeechRecognition = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('Speech recognition not supported in this browser');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-IN';
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      console.log('Speech recognition started');
      setIsListening(true);
    };

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript.trim();
      console.log('Voice input captured:', transcript);
      
      if (!transcript || transcript.length < 1) {
        console.log('Empty transcript, ignoring');
        return;
      }
      
      handleVoiceInput(transcript);
    };

    recognition.onerror = (event) => {
      console.log('Speech error:', event.error);
      setIsListening(false);
      
      if (event.error === 'no-speech') {
        // Don't auto-retry on no-speech, let user click mic button
        console.log('No speech detected - waiting for user to click mic');
      } else if (event.error === 'not-allowed') {
        alert('Microphone permission denied. Please allow microphone access.');
      } else if (event.error === 'aborted') {
        console.log('Speech recognition aborted');
      } else {
        console.log('Speech recognition error:', event.error);
      }
    };

    recognition.onend = () => {
      console.log('Recognition ended');
      setIsListening(false);
    };

    recognitionRef.current = recognition;
  };

  const speak = (text) => {
    if ('speechSynthesis' in window) {
      speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-IN';
      utterance.rate = 0.9;
      utterance.pitch = 1;
      speechSynthesis.speak(utterance);
    }
  };

  const startListening = () => {
    if (isProcessing || isListening) {
      console.log('Cannot start: isProcessing=', isProcessing, 'isListening=', isListening);
      return;
    }
    
    try {
      console.log('Starting speech recognition...');
      setIsListening(true);
      recognitionRef.current?.start();
    } catch (error) {
      console.log('Recognition start error:', error.message);
      setIsListening(false);
    }
  };

  const askQuestion = (stepIndex) => {
    console.log('askQuestion called with stepIndex:', stepIndex);
    if (stepIndex >= steps.length) {
      showConfirmation();
      return;
    }
    
    const question = steps[stepIndex].voicePrompt;
    console.log('Asking:', question);
    addBotMessage(question);
    speak(question);
    
    setTimeout(() => {
      startListening();
    }, 3500);
  };

  const handleVoiceInput = (input) => {
    if (!input || input.trim().length < 1 || isProcessing) {
      console.log('Ignoring input - empty or already processing');
      return;
    }

    console.log('=== HANDLE VOICE INPUT ===' );
    console.log('Current Step:', currentStep, 'Input:', input);
    
    setIsProcessing(true);
    addUserMessage(input);

    if (currentStep === 11) {
      if (input.toLowerCase().includes('confirm')) {
        speak('Great. Redirecting you to document upload.');
        setTimeout(() => {
          submitToBackend(formData);
        }, 2000);
      } else {
        speak('Please say Confirm to continue.');
        setIsProcessing(false);
      }
      return;
    }

    if (currentStep >= steps.length) {
      console.log('Already at or past final step');
      setIsProcessing(false);
      return;
    }

    const stepKey = steps[currentStep].key;
    console.log('Saving to key:', stepKey);
    
    if (stepKey === 'pincode') {
      const cleanedInput = input.replace(/\s/g, '');
      if (!/^\d{6}$/.test(cleanedInput)) {
        speak('Pincode must be six digits. Please repeat.');
        setIsProcessing(false);
        setTimeout(() => startListening(), 3000);
        return;
      }
      setFormData(prev => ({ ...prev, [stepKey]: cleanedInput }));
    } else {
      setFormData(prev => ({ ...prev, [stepKey]: input }));
    }

    setIsProcessing(false);
    
    setCurrentStep(prevStep => {
      const nextStep = prevStep + 1;
      console.log('✓ Step completed:', prevStep, '→ Moving to step:', nextStep);
      
      setTimeout(() => {
        askQuestion(nextStep);
      }, 1500);
      
      return nextStep;
    });
  };

  const showConfirmation = () => {
    console.log('Showing confirmation with formData:', formData);
    const summary = `I have collected all details. Name: ${formData.name}. Category: ${formData.category}. City: ${formData.city}. Loan Amount: ${formData.loan_amount}. Please say Confirm to continue.`;
    addBotMessage(summary);
    speak(summary);
    setCurrentStep(11);
    setTimeout(() => {
      startListening();
    }, 8000);
  };

  const submitToBackend = async (data) => {
    try {
      const applicationData = {
        user_id: currentUser.uid,
        name: data.name,
        category: data.category,
        city: data.city,
        place: data.place || '',
        state: data.state,
        pincode: data.pincode,
        occupation: data.occupation,
        phone: currentUser.phoneNumber || '',
        email: currentUser.email || '',
        loan_purpose: data.loan_purpose,
        loan_amount: parseInt(data.loan_amount),
        monthly_income: parseInt(data.monthly_income),
        employment_type: 'Not specified',
        selected_option: {
          option_id: 1,
          tenure_months: parseInt(data.tenure) || 12,
          interest_rate: 10,
          emi: Math.round(parseInt(data.loan_amount) / 12)
        },
        status: 'Draft',
        documents: {},
        admin_comment: ''
      };

      const response = await axios.post(`${API_BASE}/save-application`, applicationData);
      
      if (response.data.success) {
        localStorage.setItem('loanApplication', JSON.stringify({ 
          ...data, 
          userId: currentUser.uid,
          application_id: response.data.application_id 
        }));
        navigate('/upload');
      }
    } catch (error) {
      console.error('Error submitting:', error);
      speak('Something went wrong. Please try again.');
    }
  };

  const addBotMessage = (text) => {
    setMessages(prev => [...prev, { text, sender: 'bot', timestamp: new Date() }]);
  };

  const addUserMessage = (text) => {
    setMessages(prev => [...prev, { text, sender: 'user', timestamp: new Date() }]);
  };

  const handleTextSend = () => {
    if (!input.trim()) return;
    handleVoiceInput(input);
    setInput('');
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleTextSend();
    }
  };

  if (!mode) {
    return (
      <div className="ai-mode-selector">
        <h2>Choose Application Mode</h2>
        <div className="mode-options">
          <div className="mode-card" onClick={() => navigate('/apply')}>
            <div className="mode-icon">📝</div>
            <h3>Manual Mode</h3>
            <p>Fill form step-by-step</p>
          </div>
          <div className="mode-card" onClick={() => setMode('voice')}>
            <div className="mode-icon">🎤</div>
            <h3>Voice Mode</h3>
            <p>Talk with AI Assistant</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="ai-mode-container">
      <div className="ai-mode-header">
        <h3>🤖 Aletra - AI Voice Assistant</h3>
        <button onClick={() => { setMode(null); setHasIntroduced(false); }} className="change-mode-btn">
          Change Mode
        </button>
      </div>

      <div className="ai-messages">
        {messages.map((msg, idx) => (
          <div key={idx} className={`ai-message ${msg.sender}`}>
            {msg.sender === 'bot' && <div className="ai-avatar">🤖</div>}
            <div className="message-bubble">{msg.text}</div>
          </div>
        ))}

        {isTyping && (
          <div className="ai-message bot">
            <div className="ai-avatar">🤖</div>
            <div className="typing-indicator">
              <span></span>
              <span></span>
              <span></span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <div className="ai-input">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Type or use voice..."
          disabled={isProcessing}
        />
        <button 
          onClick={startListening} 
          disabled={isListening || isProcessing}
          className={isListening ? 'listening' : ''}
        >
          {isListening ? '🎤 Listening...' : '🎤 Speak'}
        </button>
        <button onClick={handleTextSend} disabled={!input.trim() || isProcessing}>
          Send
        </button>
      </div>
    </div>
  );
}

export default AIMode;
