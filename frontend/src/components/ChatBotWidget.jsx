import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import "./ChatBotWidget.css";

function ChatBotWidget() {
  const navigate = useNavigate();
  const { currentUser } = useAuth();

  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [currentStepIndex, setCurrentStepIndex] = useState(-1);
  const [applicationData, setApplicationData] = useState({});
  const [hasStarted, setHasStarted] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  const steps = [
    { key: "name", question: "Please tell me your full name." },
    { key: "category", question: "What is your category? SC, ST, BCM, MBC, OBC, OC or General?" },
    { key: "city", question: "Which city do you live in?" },
    { key: "state", question: "Which state are you from?" },
    { key: "loanAmount", question: "How much loan amount do you need?" },
    { key: "monthlyIncome", question: "What is your monthly income?" },
    { key: "tenure", question: "What loan tenure do you prefer? 6, 12, 24 or 36 months?" }
  ];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (isOpen && !hasStarted && messages.length === 0) {
      setHasStarted(true);
      setTimeout(() => {
        addBotMessage("Hello 👋 Welcome to LoanAI. I'm Aletra, your AI Loan Assistant. How can I assist you today?");
      }, 300);
    }
  }, [isOpen, hasStarted, messages.length]);

  const addBotMessage = (text) => {
    setMessages(prev => [...prev, { sender: "bot", text, timestamp: new Date() }]);
  };

  const addUserMessage = (text) => {
    setMessages(prev => [...prev, { sender: "user", text, timestamp: new Date() }]);
  };

  const handleIntent = (userInput) => {
    const lower = userInput.toLowerCase().trim();

    // Greetings
    if (["hi", "hello", "hey", "hii", "helo", "good morning", "good evening"].some(g => lower.includes(g))) {
      return "Hello 👋 Welcome to LoanAI. I'm here to help you with loan applications, EMI calculations, interest rates, and more. What would you like to know?";
    }

    // Loan explanation
    if ((lower.includes("loan") || lower.includes("what")) && (lower.includes("what") || lower.includes("about") || lower.includes("tell") || lower.includes("explain"))) {
      return `💼 **Personal Loan Information**\n\n💰 **Loan Amount:** ₹10,000 – ₹1,00,000\n⏱️ **Tenure Options:** 6, 12, 24, 36 months\n📊 **Interest Rate:** 8% - 16% (varies by tenure)\n💳 **EMI:** Calculated monthly based on amount & tenure\n📄 **Documents:** Aadhaar, PAN, Bank Passbook, Income Proof\n⚡ **Quick Approval:** Get approved in 24-48 hours\n\nType **\"apply\"** to start your application now!`;
    }

    // Interest rate
    if (lower.includes("interest") || lower.includes("rate")) {
      return "📊 **Interest Rates by Tenure:**\n\n🔹 6 months: 8% - 10% p.a.\n🔹 12 months: 10% - 12% p.a.\n🔹 24 months: 12% - 14% p.a.\n🔹 36 months: 14% - 16% p.a.\n\n💡 Final rate depends on your credit score and income profile.\n\nType **\"apply\"** to get your personalized rate!";
    }

    // EMI
    if (lower.includes("emi")) {
      return "💳 **EMI (Equated Monthly Installment)**\n\nEMI is calculated based on:\n✅ Loan amount\n✅ Interest rate\n✅ Tenure period\n\n📌 **Example:**\n₹50,000 loan @ 12% for 12 months\n= ₹4,442/month\n\n🧮 Want to calculate your EMI? Type **\"apply\"** to get started!";
    }

    // Documents
    if (lower.includes("document") || lower.includes("paper") || lower.includes("proof") || lower.includes("required")) {
      return "📄 **Required Documents:**\n\n✅ Aadhaar Card (ID Proof)\n✅ PAN Card (Tax ID)\n✅ Bank Passbook (Last 3 months)\n✅ Income Certificate / Salary Slip\n✅ Recent Passport Photo\n\n📱 All documents can be uploaded digitally!\n\nReady to apply? Type **\"apply\"**";
    }

    // Eligibility
    if (lower.includes("eligib") || lower.includes("qualify") || lower.includes("criteria")) {
      return "✅ **Eligibility Criteria:**\n\n👤 Age: 18 - 65 years\n💵 Monthly Income: ₹15,000+\n📊 Credit Score: 650+ (preferred)\n🆔 Valid ID Proof (Aadhaar/PAN)\n🏦 Active Bank Account\n\n💡 Meet the criteria? Type **\"apply\"** to check your eligibility!";
    }

    // How to apply
    if ((lower.includes("how") || lower.includes("process")) && lower.includes("apply")) {
      return "🚀 **Application Process:**\n\n**Option 1: AI Guided Mode** (Recommended)\nI'll ask you questions step-by-step and help you apply.\n\n**Option 2: Manual Mode**\nFill the form at your own pace.\n\n⚡ Takes only 5 minutes!\n\nType **\"apply\"** to start now!";
    }

    // Tenure
    if (lower.includes("tenure") || lower.includes("duration") || lower.includes("period")) {
      return "⏱️ **Loan Tenure Options:**\n\n🔹 6 months - Short term\n🔹 12 months - Most popular\n🔹 24 months - Medium term\n🔹 36 months - Long term\n\n💡 Longer tenure = Lower EMI but higher total interest\n\nType **\"apply\"** to choose your tenure!";
    }

    // Status check
    if (lower.includes("status") || lower.includes("track") || lower.includes("application")) {
      return "📊 To check your application status, please visit the Dashboard after logging in.\n\nNeed help with a new application? Type **\"apply\"**";
    }

    // Apply loan
    if (lower.includes("apply") || lower.includes("start") || lower.includes("begin")) {
      setCurrentStepIndex(0);
      return "Great! Let's start your loan application. 🚀\n\n" + steps[0].question;
    }

    // Default
    return "I'm here to help with loan applications! 💼\n\nYou can ask me about:\n\n💰 Loan details & amounts\n📊 Interest rates\n💳 EMI calculations\n📄 Required documents\n✅ Eligibility criteria\n🚀 Application process\n\nOr simply type **\"apply\"** to start your application!";
  };

  const handleSend = () => {
    if (!input.trim()) return;

    const userMessage = input.trim();
    addUserMessage(userMessage);
    setInput("");

    // If in application mode
    if (currentStepIndex >= 0 && currentStepIndex < steps.length) {
      handleApplicationStep(userMessage);
      return;
    }

    // If in confirmation mode
    if (currentStepIndex === steps.length) {
      handleConfirmation(userMessage);
      return;
    }

    // Normal chat mode - show typing indicator
    setIsTyping(true);
    setTimeout(() => {
      const response = handleIntent(userMessage);
      setIsTyping(false);
      addBotMessage(response);
    }, 800);
  };

  const handleApplicationStep = (answer) => {
    const stepKey = steps[currentStepIndex].key;
    
    setApplicationData(prev => ({
      ...prev,
      [stepKey]: answer
    }));

    const nextIndex = currentStepIndex + 1;
    
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      if (nextIndex < steps.length) {
        setCurrentStepIndex(nextIndex);
        addBotMessage(steps[nextIndex].question);
      } else {
        setCurrentStepIndex(steps.length);
        showSummary();
      }
    }, 600);
  };

  const handleConfirmation = async (answer) => {
    const lower = answer.toLowerCase();
    
    if (lower.includes('confirm') || lower.includes('yes')) {
      addBotMessage('✅ Perfect! Saving your application...');
      
      // Save application to backend first
      try {
        const response = await axios.post(`http://localhost:8000/save-application`, {
          user_id: currentUser?.uid || 'guest',
          name: applicationData.name,
          category: applicationData.category,
          city: applicationData.city,
          state: applicationData.state,
          place: applicationData.place || '',
          pincode: applicationData.pincode || '',
          occupation: applicationData.occupation || 'Not specified',
          phone: currentUser?.phoneNumber || '',
          email: currentUser?.email || '',
          loan_purpose: applicationData.loanPurpose || 'Personal',
          loan_amount: parseInt(applicationData.loanAmount) || 0,
          monthly_income: parseInt(applicationData.monthlyIncome) || 0,
          employment_type: 'Not specified',
          selected_option: {
            option_id: 1,
            tenure_months: parseInt(applicationData.tenure) || 12,
            interest_rate: 10,
            emi: Math.round((parseInt(applicationData.loanAmount) || 0) / (parseInt(applicationData.tenure) || 12))
          },
          status: 'Draft',
          documents: {},
          admin_comment: ''
        });

        if (response.data.success) {
          // Store application with application_id
          const savedData = {
            ...applicationData,
            application_id: response.data.application_id,
            userId: currentUser?.uid || 'guest'
          };
          localStorage.setItem('loanApplication', JSON.stringify(savedData));
          
          addBotMessage('✅ Application saved! Redirecting you to document upload...');
          setTimeout(() => {
            navigate('/upload');
          }, 1500);
        } else {
          addBotMessage('❌ Error saving application. Please try again.');
        }
      } catch (error) {
        console.error('Error saving application:', error);
        addBotMessage('❌ Error saving application. Please try again.');
      }
    } else if (lower.includes('edit') || lower.includes('change')) {
      setCurrentStepIndex(0);
      setApplicationData({});
      setTimeout(() => {
        addBotMessage("No problem! Let's start over. " + steps[0].question);
      }, 500);
    } else {
      addBotMessage('Please type **CONFIRM** to continue or **EDIT** to make changes.');
    }
  };

  const showSummary = () => {
    const summary = `✅ **Application Summary**\n\n👤 **Name:** ${applicationData.name}\n📋 **Category:** ${applicationData.category}\n🏙️ **City:** ${applicationData.city}\n📍 **State:** ${applicationData.state}\n💰 **Loan Amount:** ₹${applicationData.loanAmount}\n💵 **Monthly Income:** ₹${applicationData.monthlyIncome}\n⏱️ **Tenure:** ${applicationData.tenure} months\n\nPlease review your details carefully.\n\nType **CONFIRM** to proceed or **EDIT** to make changes.`;
    
    addBotMessage(summary);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <>
      {!isOpen && (
        <button className="chatbot-toggle" onClick={() => setIsOpen(true)}>
          <div className="toggle-icon">💬</div>
          <div className="toggle-pulse"></div>
        </button>
      )}

      {isOpen && (
        <div className="chatbot-widget">
          <div className="chatbot-header">
            <div className="header-content">
              <div className="ai-avatar-header">🤖</div>
              <div className="header-text">
                <h3>Aletra</h3>
                <span className="status-indicator">● Online</span>
              </div>
            </div>
            <button className="close-btn" onClick={() => setIsOpen(false)}>✕</button>
          </div>

          <div className="chatbot-messages">
            {messages.map((msg, index) => (
              <div key={index} className={`chat-message ${msg.sender} fade-in`}>
                {msg.sender === "bot" && <div className="ai-avatar">🤖</div>}
                <div className="message-bubble">
                  {msg.text.split('\n').map((line, i) => (
                    <span key={i}>
                      {line}
                      {i < msg.text.split('\n').length - 1 && <br />}
                    </span>
                  ))}
                </div>
              </div>
            ))}
            
            {isTyping && (
              <div className="chat-message bot fade-in">
                <div className="ai-avatar">🤖</div>
                <div className="message-bubble typing-indicator">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>

          <div className="chat-input-container">
            <input
              type="text"
              className="chat-input"
              placeholder="Type your message..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
            />
            <button className="send-button" onClick={handleSend} disabled={!input.trim()}>
              <span className="send-icon">➤</span>
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export default ChatBotWidget;
