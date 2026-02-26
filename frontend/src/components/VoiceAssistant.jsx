import React, { useState, useEffect, useRef } from 'react';
import './VoiceAssistant.css';

const VoiceAssistant = () => {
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
    tenure: ''
  });
  const [isProcessing, setIsProcessing] = useState(false);

  const recognitionRef = useRef(null);
  const synthRef = useRef(null);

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

      recognitionRef.current.onend = () => setIsListening(false);
      recognitionRef.current.onerror = (event) => {
        console.error('Speech error:', event.error);
        setIsListening(false);
      };
    }

    synthRef.current = window.speechSynthesis;
    return () => {
      if (recognitionRef.current) recognitionRef.current.stop();
      if (synthRef.current) synthRef.current.cancel();
    };
  }, []);

  const startListening = () => {
    if (recognitionRef.current && !isListening && !isSpeaking) {
      setIsListening(true);
      recognitionRef.current.start();
    }
  };

  const speak = (text) => {
    if (synthRef.current) {
      synthRef.current.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.9;
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => {
        setIsSpeaking(false);
        setTimeout(() => {
          if (isOpen) startListening();
        }, 500);
      };
      synthRef.current.speak(utterance);
    }
  };

  const addMessage = (message, isUser = false) => {
    setConversation(prev => [...prev, { message, isUser, id: Date.now() }]);
  };

  const extractLoanData = (userMessage, currentData) => {
    const msg = userMessage.toLowerCase();
    const updatedData = { ...currentData };
    
    // Extract name
    if (msg.includes('my name is') || msg.includes('i am') || msg.includes('name is')) {
      const nameMatch = msg.match(/(?:my name is|i am|name is)\s+([a-zA-Z\s]+)/i);
      if (nameMatch) updatedData.name = nameMatch[1].trim();
    }
    
    // Extract loan amount with Indian number conversion
    const amountPatterns = [
      { pattern: /(\d+(?:\.\d+)?)\s*crore/i, multiplier: 10000000 },
      { pattern: /(\d+(?:\.\d+)?)\s*lakhs?/i, multiplier: 100000 },
      { pattern: /(\d+)\s*k/i, multiplier: 1000 },
      { pattern: /(\d+)\s*thousand/i, multiplier: 1000 },
      { pattern: /(?:loan|amount|need|want).*?(\d+)/i, multiplier: 1 }
    ];
    
    for (const { pattern, multiplier } of amountPatterns) {
      const match = msg.match(pattern);
      if (match && !updatedData.loanAmount) {
        updatedData.loanAmount = (parseFloat(match[1]) * multiplier).toString();
        break;
      }
    }
    
    // Extract monthly income
    const incomePatterns = [
      { pattern: /(?:salary|income|earn).*?(\d+)\s*k/i, multiplier: 1000 },
      { pattern: /(?:salary|income|earn).*?(\d+)\s*thousand/i, multiplier: 1000 },
      { pattern: /(?:salary|income|earn).*?(\d+)\s*lakhs?/i, multiplier: 100000 },
      { pattern: /(?:salary|income|earn).*?(\d+)/i, multiplier: 1 }
    ];
    
    for (const { pattern, multiplier } of incomePatterns) {
      const match = msg.match(pattern);
      if (match && !updatedData.monthlyIncome) {
        updatedData.monthlyIncome = (parseInt(match[1]) * multiplier).toString();
        break;
      }
    }
    
    // Extract employment type
    if (msg.includes('salaried') || msg.includes('job') || msg.includes('employee')) {
      updatedData.employmentType = 'Salaried';
    } else if (msg.includes('self employed') || msg.includes('business') || msg.includes('freelance')) {
      updatedData.employmentType = 'Self-employed';
    }
    
    // Extract purpose
    if (msg.includes('personal') || msg.includes('family')) {
      updatedData.purpose = 'Personal';
    } else if (msg.includes('business') || msg.includes('startup')) {
      updatedData.purpose = 'Business';
    } else if (msg.includes('home') || msg.includes('house') || msg.includes('property')) {
      updatedData.purpose = 'Home';
    } else if (msg.includes('education') || msg.includes('study')) {
      updatedData.purpose = 'Education';
    }
    
    // Extract tenure
    const tenureMatch = msg.match(/(\d+)\s*(?:months?|years?)/i);
    if (tenureMatch && !updatedData.tenure) {
      const value = parseInt(tenureMatch[1]);
      const unit = tenureMatch[0].toLowerCase();
      updatedData.tenure = unit.includes('year') ? (value * 12).toString() : value.toString();
    }
    
    return updatedData;
  };

  const getNextQuestion = (data) => {
    if (!data.name) return "What is your full name?";
    if (!data.monthlyIncome) return "What is your monthly income?";
    if (!data.employmentType) return "Are you salaried or self-employed?";
    if (!data.loanAmount) return "How much loan amount do you need?";
    if (!data.purpose) return "What is the purpose of this loan?";
    if (!data.tenure) return "How many months do you want the loan for?";
    return null;
  };

  const isComplete = (data) => {
    return data.name && data.monthlyIncome && data.employmentType && 
           data.loanAmount && data.purpose && data.tenure;
  };

  const handleUserInput = async (userMessage) => {
    setIsProcessing(true);
    addMessage(userMessage, true);

    // Extract data from user message
    const extractedData = extractLoanData(userMessage, loanData);
    setLoanData(extractedData);

    // Check if all fields are complete
    if (isComplete(extractedData)) {
      const confirmMsg = `Here are your loan details:
Name: ${extractedData.name}
Monthly Income: ₹${extractedData.monthlyIncome}
Employment: ${extractedData.employmentType}
Loan Amount: ₹${extractedData.loanAmount}
Purpose: ${extractedData.purpose}
Tenure: ${extractedData.tenure} months

Shall I submit your loan application?`;
      
      addMessage(confirmMsg);
      speak(confirmMsg);
    } else {
      // Ask for the next missing field
      const nextQuestion = getNextQuestion(extractedData);
      if (nextQuestion) {
        addMessage(nextQuestion);
        speak(nextQuestion);
      }
    }

    setIsProcessing(false);
  };

  const openAssistant = () => {
    setIsOpen(true);
    const welcomeMsg = "Hello, I am your AI Loan Officer. Tell me your loan requirement.";
    addMessage(welcomeMsg);
    speak(welcomeMsg);
  };

  const closeAssistant = () => {
    setIsOpen(false);
    if (recognitionRef.current) recognitionRef.current.stop();
    if (synthRef.current) synthRef.current.cancel();
    setConversation([]);
    setLoanData({
      name: '', monthlyIncome: '', employmentType: '', 
      loanAmount: '', purpose: '', tenure: ''
    });
  };

  return (
    <>
      <button className="voice-fab" onClick={openAssistant}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" stroke="currentColor" strokeWidth="2"/>
          <path d="M19 10v2a7 7 0 0 1-14 0v-2" stroke="currentColor" strokeWidth="2"/>
        </svg>
      </button>

      {isOpen && (
        <div className="voice-modal">
          <div className="voice-content">
            <div className="voice-header">
              <h3>AI Loan Officer</h3>
              <button onClick={closeAssistant}>×</button>
            </div>

            <div className="voice-chat">
              {conversation.map((msg) => (
                <div key={msg.id} className={`msg ${msg.isUser ? 'user' : 'ai'}`}>
                  {msg.message}
                </div>
              ))}
              
              {isProcessing && (
                <div className="msg ai">
                  <div className="typing">
                    <span></span><span></span><span></span>
                  </div>
                </div>
              )}
            </div>

            <div className="voice-controls">
              {transcript && <div className="transcript">"{transcript}"</div>}
              
              <button 
                className={`mic-btn ${isListening ? 'active' : ''}`}
                onClick={startListening}
                disabled={isSpeaking || isProcessing}
              >
                {isListening ? '🎤 Listening...' : '🎤 Speak'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default VoiceAssistant;