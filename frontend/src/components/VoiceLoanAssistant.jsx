import React, { useState, useEffect, useRef } from 'react';
import './VoiceLoanAssistant.css';

const VoiceLoanAssistant = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [conversation, setConversation] = useState([]);
  const [loanData, setLoanData] = useState({
    name: '',
    monthlyIncome: '',
    employmentType: '',
    loanAmount: '',
    purpose: '',
    tenure: '',
    confirmationStatus: false
  });
  const [isProcessing, setIsProcessing] = useState(false);

  const recognitionRef = useRef(null);
  const synthRef = useRef(null);

  // Initialize Speech Recognition
  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = 'en-IN';

      recognitionRef.current.onresult = (event) => {
        const speechResult = event.results[0][0].transcript;
        setTranscript(speechResult);
        handleUserInput(speechResult);
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
        if (event.error === 'not-allowed') {
          alert('Microphone permission denied. Please enable microphone access.');
        }
      };
    }

    // Initialize Speech Synthesis
    synthRef.current = window.speechSynthesis;

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      if (synthRef.current) {
        synthRef.current.cancel();
      }
    };
  }, []);

  const startListening = () => {
    if (recognitionRef.current && !isListening && !isSpeaking) {
      setIsListening(true);
      recognitionRef.current.start();
    }
  };

  const stopListening = () => {
    if (recognitionRef.current && isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    }
  };

  const speak = (text) => {
    if (synthRef.current) {
      synthRef.current.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.9;
      utterance.pitch = 1;
      utterance.volume = 1;
      
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => {
        setIsSpeaking(false);
        // Auto start listening after AI finishes speaking
        setTimeout(() => {
          if (isOpen) {
            startListening();
          }
        }, 500);
      };
      
      synthRef.current.speak(utterance);
    }
  };

  const addToConversation = (message, isUser = false) => {
    setConversation(prev => [...prev, { message, isUser, timestamp: Date.now() }]);
  };

  const callGPTAPI = async (userMessage) => {
    const systemPrompt = `You are a professional Indian bank loan officer AI.
Extract structured loan data from the user's message.

Return JSON only in this format:

{
  "name": "",
  "monthlyIncome": "",
  "employmentType": "",
  "loanAmount": "",
  "purpose": "",
  "tenure": ""
}

If any field is missing, leave it empty.
Convert Indian spoken number formats like:
- two lakh → 200000
- 3 lakhs → 300000
- twenty thousand → 20000
- 25k → 25000
- 2.5 lakh → 250000

Return only valid JSON.`;

    try {
      // Replace with your OpenAI API key
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.REACT_APP_OPENAI_API_KEY}`
        },
        body: JSON.stringify({
          model: 'gpt-3.5-turbo',
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userMessage }
          ],
          max_tokens: 200,
          temperature: 0.1
        })
      });

      const data = await response.json();
      const extractedData = JSON.parse(data.choices[0].message.content);
      return extractedData;
    } catch (error) {
      console.error('GPT API Error:', error);
      return null;
    }
  };

  const handleUserInput = async (userMessage) => {
    setIsProcessing(true);
    addToConversation(userMessage, true);

    // Handle confirmation responses
    if (loanData.confirmationStatus) {
      if (userMessage.toLowerCase().includes('yes') || userMessage.toLowerCase().includes('confirm')) {
        await submitLoanApplication();
        setIsProcessing(false);
        return;
      } else if (userMessage.toLowerCase().includes('no') || userMessage.toLowerCase().includes('change')) {
        const response = "Which field would you like to change? You can say name, income, loan amount, purpose, or tenure.";
        addToConversation(response);
        speak(response);
        setLoanData(prev => ({ ...prev, confirmationStatus: false }));
        setIsProcessing(false);
        return;
      }
    }

    // Extract data using GPT
    const extractedData = await callGPTAPI(userMessage);
    
    if (extractedData) {
      // Merge extracted data with existing loan data
      const updatedLoanData = { ...loanData };
      Object.keys(extractedData).forEach(key => {
        if (extractedData[key] && extractedData[key].trim() !== '') {
          updatedLoanData[key] = extractedData[key];
        }
      });
      setLoanData(updatedLoanData);

      // Check for missing required fields
      const requiredFields = ['name', 'monthlyIncome', 'employmentType', 'loanAmount', 'purpose', 'tenure'];
      const missingFields = requiredFields.filter(field => !updatedLoanData[field]);

      if (missingFields.length > 0) {
        const fieldQuestions = {
          name: "May I know your full name?",
          monthlyIncome: "What is your monthly income?",
          employmentType: "What is your employment type? Are you salaried or self-employed?",
          loanAmount: "How much loan amount do you need?",
          purpose: "What is the purpose of this loan?",
          tenure: "How many months do you want the loan for?"
        };
        
        const question = fieldQuestions[missingFields[0]];
        addToConversation(question);
        speak(question);
      } else {
        // All fields collected, ask for confirmation
        const confirmationMessage = `Here are your loan details:
Name: ${updatedLoanData.name}
Monthly Income: ₹${updatedLoanData.monthlyIncome}
Employment: ${updatedLoanData.employmentType}
Loan Amount: ₹${updatedLoanData.loanAmount}
Purpose: ${updatedLoanData.purpose}
Tenure: ${updatedLoanData.tenure} months

Shall I submit this application?`;
        
        addToConversation(confirmationMessage);
        speak(confirmationMessage);
        setLoanData(prev => ({ ...prev, confirmationStatus: true }));
      }
    } else {
      const errorResponse = "I didn't understand that. Could you please repeat your loan requirement?";
      addToConversation(errorResponse);
      speak(errorResponse);
    }

    setIsProcessing(false);
  };

  const submitLoanApplication = async () => {
    try {
      const response = await fetch('/api/apply-loan', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: loanData.name,
          monthlyIncome: parseInt(loanData.monthlyIncome),
          employmentType: loanData.employmentType,
          loanAmount: parseInt(loanData.loanAmount),
          purpose: loanData.purpose,
          tenure: parseInt(loanData.tenure)
        })
      });

      if (response.ok) {
        const successMessage = "Your loan application has been submitted successfully. You will receive a confirmation email shortly.";
        addToConversation(successMessage);
        speak(successMessage);
        
        // Reset loan data
        setLoanData({
          name: '',
          monthlyIncome: '',
          employmentType: '',
          loanAmount: '',
          purpose: '',
          tenure: '',
          confirmationStatus: false
        });
      } else {
        throw new Error('Application submission failed');
      }
    } catch (error) {
      const errorMessage = "Sorry, there was an error submitting your application. Please try again later.";
      addToConversation(errorMessage);
      speak(errorMessage);
    }
  };

  const openAssistant = () => {
    setIsOpen(true);
    const welcomeMessage = "Hello, I am your AI Loan Officer. Tell me your loan requirement.";
    addToConversation(welcomeMessage);
    speak(welcomeMessage);
  };

  const closeAssistant = () => {
    setIsOpen(false);
    stopListening();
    if (synthRef.current) {
      synthRef.current.cancel();
    }
    setConversation([]);
    setLoanData({
      name: '',
      monthlyIncome: '',
      employmentType: '',
      loanAmount: '',
      purpose: '',
      tenure: '',
      confirmationStatus: false
    });
  };

  return (
    <>
      {/* Floating Action Button */}
      <button className="voice-assistant-fab" onClick={openAssistant}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" stroke="currentColor" strokeWidth="2"/>
          <path d="M19 10v2a7 7 0 0 1-14 0v-2" stroke="currentColor" strokeWidth="2"/>
          <line x1="12" y1="19" x2="12" y2="23" stroke="currentColor" strokeWidth="2"/>
          <line x1="8" y1="23" x2="16" y2="23" stroke="currentColor" strokeWidth="2"/>
        </svg>
      </button>

      {/* Modal */}
      {isOpen && (
        <div className="voice-assistant-modal">
          <div className="voice-assistant-content">
            <div className="voice-assistant-header">
              <h3>AI Loan Officer</h3>
              <button className="close-btn" onClick={closeAssistant}>×</button>
            </div>

            <div className="conversation-area">
              {conversation.map((msg, index) => (
                <div key={index} className={`message ${msg.isUser ? 'user' : 'ai'}`}>
                  <div className="message-content">
                    {msg.message}
                  </div>
                </div>
              ))}
              
              {isProcessing && (
                <div className="message ai">
                  <div className="message-content processing">
                    <div className="typing-dots">
                      <span></span>
                      <span></span>
                      <span></span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="voice-controls">
              {transcript && (
                <div className="transcript">
                  <span>You said: "{transcript}"</span>
                </div>
              )}
              
              <div className="control-buttons">
                <button 
                  className={`mic-btn ${isListening ? 'listening' : ''}`}
                  onClick={isListening ? stopListening : startListening}
                  disabled={isSpeaking || isProcessing}
                >
                  {isListening ? (
                    <div className="listening-animation">
                      <div className="pulse"></div>
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                        <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" stroke="currentColor" strokeWidth="2"/>
                        <path d="M19 10v2a7 7 0 0 1-14 0v-2" stroke="currentColor" strokeWidth="2"/>
                      </svg>
                    </div>
                  ) : (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                      <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" stroke="currentColor" strokeWidth="2"/>
                      <path d="M19 10v2a7 7 0 0 1-14 0v-2" stroke="currentColor" strokeWidth="2"/>
                    </svg>
                  )}
                </button>
                
                <span className="status-text">
                  {isSpeaking ? 'AI Speaking...' : 
                   isListening ? 'Listening...' : 
                   isProcessing ? 'Processing...' : 
                   'Click to speak'}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default VoiceLoanAssistant;