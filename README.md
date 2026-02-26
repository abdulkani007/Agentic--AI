# 🤖 Agentic AI Conversational Loan Approval System

A complete full-stack **conversational** loan approval system using **Agentic AI Architecture** with Master-Worker Agent pattern.

## 🏗️ Architecture

### Master Agent
- **Role**: Orchestrates the entire conversational workflow
- **Location**: `backend/agents/master_agent.py`
- **Responsibilities**: 
  - Controls step-by-step conversation flow
  - Manages conversation state
  - Coordinates all worker agents
  - Makes final decisions

### Worker Agents

1. **Sales Agent** (`sales_agent.py`)
   - Generates 3 loan options based on user requirements
   - Calculates EMI, interest rates, and tenure
   - Provides personalized recommendations

2. **Verification Agent** (`verification_agent.py`)
   - Validates user data (name, DOB, phone, email)
   - Ensures data integrity and format compliance
   - Age verification (18-70 years)

3. **Underwriting Agent** (`underwriting_agent.py`)
   - Evaluates loan eligibility using business rules
   - Credit score assessment
   - EMI-to-income ratio analysis
   - Makes approval/rejection decisions

4. **Document Collection Agent** (`document_agent.py`)
   - Handles file uploads (Aadhaar, PAN, Passbook, Income Certificate)
   - Validates file formats
   - Stores documents securely

5. **Sanction Letter Generator** (`sanction_generator.py`)
   - Generates professional PDF sanction letters
   - Includes company branding and digital signature
   - Creates downloadable loan documents

## 📋 Tech Stack

- **Backend**: Python FastAPI
- **Frontend**: React (Conversational UI)
- **Database**: MongoDB (local)
- **PDF Generation**: reportlab
- **File Upload**: FastAPI multipart
- **HTTP Client**: axios
- **CORS**: Enabled

## 🚀 Setup Instructions

### Prerequisites
- Python 3.8+
- Node.js 16+
- MongoDB running on localhost:27017

### Backend Setup

```bash
cd backend
pip install -r requirements.txt

# Configure email notifications (optional)
cp .env.example .env
# Edit .env with your email credentials

uvicorn main:app --reload
```

Backend runs on: `http://localhost:8000`

**Email Setup (Optional):** See [EMAIL_QUICK_START.md](EMAIL_QUICK_START.md) for email notification configuration.

### Frontend Setup

```bash
cd frontend
npm install
npm start
```

Frontend runs on: `http://localhost:3000`

## 💬 Conversational Flow

The chatbot follows this sequential flow:

1. **Name** - "What is your full name?"
2. **Date of Birth** - "What is your date of birth? (DD/MM/YYYY)"
3. **Loan Purpose** - "What is the purpose of this loan?"
4. **Loan Amount** - "How much loan amount do you need?"
5. **Monthly Income** - "What is your monthly income?"
6. **Employment Type** - "What is your employment type?"
7. **Loan Options** - Sales Agent generates 3 options
8. **Option Selection** - User selects preferred option
9. **Phone Number** - "What is your phone number?"
10. **Email** - "What is your email address?"
11. **Document Upload** - Upload Aadhaar, PAN, Passbook, Income Certificate
12. **Final Decision** - Underwriting Agent evaluates and approves/rejects
13. **Email Notification** - Automatic approval/rejection email sent

## 📊 Database

**Database**: `loan_ai`  
**Collections**: 
- `customers` - 10 pre-seeded customers with credit scores
- `applications` - Stores all loan applications

## 🎯 Underwriting Rules

1. Credit score < 700 → **REJECT**
2. Loan amount ≤ pre_limit → **APPROVE** instantly
3. Loan amount ≤ 2 × pre_limit:
   - Calculate EMI
   - Approve if EMI ≤ 50% of monthly income
4. Loan amount > 2 × pre_limit → **REJECT**

## 🔌 API Endpoints

### Start Conversation
```
POST /start-chat
```

### Process User Input
```
POST /next-step
Body: { "session_id": "...", "user_input": "..." }
```

### Select Loan Option
```
POST /select-option
Body: { "session_id": "...", "option_id": 1 }
```

### Upload Documents
```
POST /upload-documents
Form Data: session_id, aadhaar, pan, passbook, income
```

### Download Sanction Letter
```
GET /download/{filename}
```

## 📁 Project Structure

```
loan-agentic-ai/
├── backend/
│   ├── main.py                    # FastAPI app with CORS
│   ├── database.py                # MongoDB connection
│   ├── email_service.py           # Email notification system
│   ├── requirements.txt           # Dependencies
│   ├── .env.example               # Email config template
│   ├── test_email.py              # Email testing script
│   ├── uploads/                   # Uploaded documents & PDFs
│   └── agents/
│       ├── master_agent.py        # Main orchestrator
│       ├── sales_agent.py         # Loan options generator
│       ├── verification_agent.py  # Data validator
│       ├── underwriting_agent.py  # Eligibility evaluator
│       ├── document_agent.py      # File upload handler
│       └── sanction_generator.py  # PDF generator
│
└── frontend/
    ├── package.json
    ├── public/
    │   └── index.html
    └── src/
        ├── App.js                 # Main component
        ├── Chat.jsx               # Conversational UI
        ├── Chat.css               # Modern dark theme
        ├── index.js
        └── index.css
```

## 🎨 Features

✅ **Conversational AI Interface** - Step-by-step chatbot flow  
✅ **Master-Worker Agentic AI Architecture**  
✅ **3 Personalized Loan Options** - Different tenures and EMIs  
✅ **Document Upload System** - Aadhaar, PAN, Passbook, Income  
✅ **Real-time Eligibility Evaluation**  
✅ **Professional PDF Sanction Letters**  
✅ **Automatic Email Notifications** - Approval/Rejection emails  
✅ **Modern Dark-Themed UI** - Chat bubbles with animations  
✅ **MongoDB Integration** - Persistent storage  
✅ **CORS-Enabled API**  
✅ **Error Handling** - Comprehensive validation  
✅ **Production-Ready Code**  

## 🔥 Why This is Agentic AI

1. **Autonomous Agents**: Each agent operates independently with specific responsibilities
2. **Master Orchestration**: Master Agent controls workflow without knowing implementation details
3. **Modularity**: Agents can be modified/replaced without affecting others
4. **Scalability**: New agents can be added easily (e.g., Credit Bureau Agent, SMS Agent)
5. **Decision Making**: Each agent makes decisions within its domain
6. **Loose Coupling**: Agents communicate through well-defined interfaces
7. **Conversational Flow**: Master Agent manages complex multi-step conversations

## 🧪 Testing

1. Start the conversation
2. Enter your details step-by-step
3. Review 3 loan options generated by Sales Agent
4. Select your preferred option
5. Upload required documents
6. Get instant approval/rejection decision
7. Download sanction letter if approved

## 📝 Sample Test Data

Use these names to get pre-seeded credit scores:
- **Rajesh Kumar** - Credit: 750, Pre-limit: ₹200,000
- **Amit Patel** - Credit: 820, Pre-limit: ₹300,000
- **Sneha Reddy** - Credit: 650, Pre-limit: ₹100,000 (will be rejected)

## 📄 Document Requirements

Upload any of these formats:
- PDF (.pdf)
- Images (.jpg, .jpeg, .png)

Required documents:
1. Aadhaar Card
2. PAN Card
3. Bank Passbook
4. Income Certificate

## 🎯 Key Highlights

- **No Import Errors** - All imports are relative to backend root
- **CORS Enabled** - Frontend can communicate with backend
- **File Upload Working** - FastAPI multipart implementation
- **PDF Generation Working** - Professional sanction letters
- **Conversational Flow** - Natural chatbot experience
- **Presentation Ready** - Impressive UI and architecture

## 📞 Support

For queries: support@agenticai.com  
Helpline: 1800-123-4567

---

**Built with ❤️ using Agentic AI Architecture**
