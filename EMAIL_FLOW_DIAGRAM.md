# 📊 Email Notification System - Flow Diagram

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                     LOAN APPROVAL WORKFLOW                       │
└─────────────────────────────────────────────────────────────────┘

┌──────────────┐
│   User       │
│   Applies    │
│   for Loan   │
└──────┬───────┘
       │
       ▼
┌──────────────────┐
│  Upload          │
│  Documents       │
└──────┬───────────┘
       │
       ▼
┌──────────────────────────────────────────────────────────────┐
│  MongoDB: Application Status = "Pending Review"              │
└──────────────────────────────────────────────────────────────┘
       │
       ▼
┌──────────────────┐
│  Admin Reviews   │
│  Application     │
└──────┬───────────┘
       │
       ├─────────────────────┬─────────────────────┐
       │                     │                     │
       ▼                     ▼                     ▼
┌─────────────┐      ┌─────────────┐      ┌─────────────┐
│  APPROVE    │      │  REJECT     │      │  REUPLOAD   │
└─────┬───────┘      └─────┬───────┘      └─────┬───────┘
      │                    │                     │
      ▼                    ▼                     ▼
┌─────────────────────────────────────────────────────────┐
│  POST /update-status                                     │
│  {                                                       │
│    "application_id": "uuid",                            │
│    "status": "Approved" / "Rejected",                   │
│    "admin_comment": "reason"                            │
│  }                                                       │
└─────────────────────────────────────────────────────────┘
      │
      ▼
┌─────────────────────────────────────────────────────────┐
│  1. Update MongoDB                                       │
│     applications_collection.update_one(...)             │
└─────────────────────────────────────────────────────────┘
      │
      ▼
┌─────────────────────────────────────────────────────────┐
│  2. Fetch Application Details                           │
│     - User email                                         │
│     - User name                                          │
│     - Loan details                                       │
└─────────────────────────────────────────────────────────┘
      │
      ├─────────────────────┬─────────────────────┐
      │                     │                     │
      ▼                     ▼                     ▼
┌─────────────┐      ┌─────────────┐      ┌─────────────┐
│  Approved   │      │  Rejected   │      │  Other      │
└─────┬───────┘      └─────┬───────┘      └─────┬───────┘
      │                    │                     │
      ▼                    ▼                     │
┌─────────────────┐  ┌─────────────────┐        │
│ send_approval_  │  │ send_rejection_ │        │
│ email()         │  │ email()         │        │
└─────┬───────────┘  └─────┬───────────┘        │
      │                    │                     │
      ▼                    ▼                     │
┌─────────────────────────────────────────────────────────┐
│  3. Email Service (email_service.py)                    │
│     - Create HTML email                                  │
│     - Connect to SMTP server                            │
│     - Send email                                         │
│     - Log result                                         │
└─────────────────────────────────────────────────────────┘
      │
      ├─────────────────────┬─────────────────────┐
      │                     │                     │
      ▼                     ▼                     ▼
┌─────────────┐      ┌─────────────┐      ┌─────────────┐
│  Success    │      │  Failed     │      │  No Email   │
│  ✓ Sent     │      │  ✗ Error    │      │  (Skip)     │
└─────┬───────┘      └─────┬───────┘      └─────┬───────┘
      │                    │                     │
      └────────────────────┴─────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────┐
│  4. Return Response                                      │
│     { "success": true, "message": "Status updated" }    │
└─────────────────────────────────────────────────────────┘
      │
      ▼
┌─────────────────────────────────────────────────────────┐
│  User Receives Email                                     │
│  - Approval: Download sanction letter                   │
│  - Rejection: View reason and reapply                   │
└─────────────────────────────────────────────────────────┘
```

---

## Approval Email Flow

```
┌─────────────────────────────────────────────────────────────┐
│  APPROVAL EMAIL GENERATION                                   │
└─────────────────────────────────────────────────────────────┘

Admin Approves
      │
      ▼
Extract Data:
  ├─ name: "Rajesh Kumar"
  ├─ email: "rajesh@example.com"
  ├─ loan_amount: 500000
  ├─ emi: 15000.50
  ├─ tenure: 36
  └─ interest_rate: 10.5
      │
      ▼
Generate Sanction Link:
  "http://localhost:8000/generate-sanction/{app_id}"
      │
      ▼
Create HTML Email:
  ┌─────────────────────────────────────────┐
  │ 🎉 Congratulations! Loan Approved       │
  ├─────────────────────────────────────────┤
  │ Dear Rajesh Kumar,                      │
  │                                         │
  │ Loan Details:                           │
  │ • Amount: ₹5,00,000                     │
  │ • EMI: ₹15,000.50                       │
  │ • Tenure: 36 months                     │
  │ • Rate: 10.5%                           │
  │                                         │
  │ [Download Sanction Letter]              │
  └─────────────────────────────────────────┘
      │
      ▼
Send via SMTP:
  smtp.gmail.com:587
  STARTTLS encryption
      │
      ▼
User Receives Email ✓
```

---

## Rejection Email Flow

```
┌─────────────────────────────────────────────────────────────┐
│  REJECTION EMAIL GENERATION                                  │
└─────────────────────────────────────────────────────────────┘

Admin Rejects
      │
      ▼
Extract Data:
  ├─ name: "Sneha Reddy"
  ├─ email: "sneha@example.com"
  └─ reason: "Credit score below 700"
      │
      ▼
Create HTML Email:
  ┌─────────────────────────────────────────┐
  │ Loan Application Update                 │
  ├─────────────────────────────────────────┤
  │ Dear Sneha Reddy,                       │
  │                                         │
  │ We regret to inform you that your      │
  │ application was not approved.           │
  │                                         │
  │ Reason:                                 │
  │ Credit score below 700                  │
  │                                         │
  │ You may reapply after improving your   │
  │ credit score.                           │
  └─────────────────────────────────────────┘
      │
      ▼
Send via SMTP:
  smtp.gmail.com:587
  STARTTLS encryption
      │
      ▼
User Receives Email ✓
```

---

## Error Handling Flow

```
┌─────────────────────────────────────────────────────────────┐
│  ERROR HANDLING (NON-BLOCKING)                               │
└─────────────────────────────────────────────────────────────┘

Update Status Request
      │
      ▼
┌─────────────────────┐
│ Update Database     │ ← Always succeeds
└─────┬───────────────┘
      │
      ▼
┌─────────────────────┐
│ Try: Send Email     │
└─────┬───────────────┘
      │
      ├─────────────────────┬─────────────────────┐
      │                     │                     │
      ▼                     ▼                     ▼
┌─────────────┐      ┌─────────────┐      ┌─────────────┐
│  Success    │      │  SMTP Error │      │  Auth Error │
│  ✓ Sent     │      │  ✗ Log it   │      │  ✗ Log it   │
└─────┬───────┘      └─────┬───────┘      └─────┬───────┘
      │                    │                     │
      └────────────────────┴─────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────┐
│  Catch Exception:                                        │
│  print(f"Email failed: {error}")                        │
│  # Status update still succeeds                         │
└─────────────────────────────────────────────────────────┘
      │
      ▼
Return Success Response
(Status updated regardless of email)
```

---

## Component Interaction

```
┌─────────────────────────────────────────────────────────────┐
│  SYSTEM COMPONENTS                                           │
└─────────────────────────────────────────────────────────────┘

┌──────────────┐
│ Admin Panel  │
│ (Frontend)   │
└──────┬───────┘
       │ HTTP PATCH
       │ /update-status
       ▼
┌──────────────────────┐
│ FastAPI Backend      │
│ (main.py)            │
│                      │
│ ┌────────────────┐   │
│ │ update_status()│   │
│ └────────┬───────┘   │
│          │           │
│          ▼           │
│ ┌────────────────┐   │
│ │ MongoDB Update │   │
│ └────────┬───────┘   │
│          │           │
│          ▼           │
│ ┌────────────────┐   │
│ │ Email Service  │───┼──→ email_service.py
│ └────────────────┘   │
└──────────────────────┘
       │
       ▼
┌──────────────────────┐
│ SMTP Server          │
│ (Gmail)              │
└──────┬───────────────┘
       │
       ▼
┌──────────────────────┐
│ User Email Inbox     │
└──────────────────────┘
```

---

## Configuration Flow

```
┌─────────────────────────────────────────────────────────────┐
│  CONFIGURATION LOADING                                       │
└─────────────────────────────────────────────────────────────┘

Application Startup
      │
      ▼
┌─────────────────────┐
│ main.py             │
│ load_dotenv()       │
└─────┬───────────────┘
      │
      ▼
┌─────────────────────┐
│ Read .env file      │
│ EMAIL_HOST          │
│ EMAIL_PORT          │
│ EMAIL_USER          │
│ EMAIL_PASSWORD      │
└─────┬───────────────┘
      │
      ▼
┌─────────────────────┐
│ Set Environment     │
│ Variables           │
└─────┬───────────────┘
      │
      ▼
┌─────────────────────┐
│ email_service.py    │
│ reads os.getenv()   │
└─────────────────────┘
```

---

## Data Flow

```
Application Data (MongoDB)
      │
      ├─ application_id: "uuid-123"
      ├─ user_id: "firebase-uid"
      ├─ name: "Rajesh Kumar"
      ├─ email: "rajesh@example.com"
      ├─ loan_amount: 500000
      ├─ status: "Pending Review" → "Approved"
      └─ selected_option:
            ├─ emi: 15000.50
            ├─ tenure_months: 36
            └─ interest_rate: 10.5
      │
      ▼
Email Template Variables
      │
      ├─ {name} = "Rajesh Kumar"
      ├─ {email} = "rajesh@example.com"
      ├─ {loan_amount} = 500000
      ├─ {emi} = 15000.50
      ├─ {tenure} = 36
      ├─ {interest_rate} = 10.5
      └─ {sanction_link} = "http://..."
      │
      ▼
HTML Email (Rendered)
      │
      ▼
SMTP Delivery
      │
      ▼
User Inbox
```

---

## Security Flow

```
┌─────────────────────────────────────────────────────────────┐
│  SECURITY MEASURES                                           │
└─────────────────────────────────────────────────────────────┘

Credentials Storage:
  .env file (gitignored)
      │
      ▼
Environment Variables:
  os.getenv("EMAIL_USER")
  os.getenv("EMAIL_PASSWORD")
      │
      ▼
SMTP Connection:
  STARTTLS encryption
  Port 587 (secure)
      │
      ▼
Authentication:
  Gmail App Password
  (not account password)
      │
      ▼
Email Delivery:
  Encrypted in transit
```

---

**Visual Guide Complete! 📊**
