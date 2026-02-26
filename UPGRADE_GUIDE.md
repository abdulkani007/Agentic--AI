# 🚀 Agentic AI Loan System - Upgrade Guide

## New Features Added

### ✅ 1. Chatbot Widget with Voice
- Floating chatbot in Dashboard
- Text-to-Speech responses using browser API
- Conversational loan inquiry
- Step-by-step data collection

### ✅ 2. Admin Panel
- View all loan applications
- Document review system
- Status management
- User management

### ✅ 3. Document Review Workflow
- Pending Review status
- Request Reupload with comments
- Approve/Reject applications
- User notifications

### ✅ 4. Role-Based Access
- User role: Regular dashboard
- Admin role: Admin panel
- Automatic routing based on role

### ✅ 5. Application Status System
- Draft
- Pending Review
- Reupload Required
- Approved
- Rejected

---

## 📊 Firestore Structure

### Users Collection
```javascript
users/
  {uid}/
    uid: string
    name: string
    email: string
    role: "user" | "admin"  // NEW
    createdAt: timestamp
```

### Applications Collection
```javascript
applications/
  {application_id}/
    user_id: string
    name: string
    email: string
    phone: string
    dob: string
    loan_purpose: string
    loan_amount: number
    monthly_income: number
    employment_type: string
    selected_option: object
    documents: {
      aadhaar: string,
      pan: string,
      passbook: string,
      income: string
    }
    status: "Draft" | "Pending Review" | "Reupload Required" | "Approved" | "Rejected"
    admin_comment: string
    createdAt: timestamp
    updatedAt: timestamp
```

---

## 🔐 Role-Based Routing

### User Flow
1. Login → Check role
2. If role = "user" → Dashboard
3. If role = "admin" → Admin Panel

### Setting Admin Role
Manually update in Firestore:
```javascript
// In Firestore Console
users/{uid}/role = "admin"
```

---

## 🤖 Chatbot Features

### Voice Synthesis
Uses browser's `window.speechSynthesis` API:
```javascript
const speak = (text) => {
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = 1.0;
  utterance.pitch = 1.0;
  window.speechSynthesis.speak(utterance);
};
```

### Conversation Flow
1. Greet user by name
2. Ask loan purpose
3. Ask loan amount
4. Ask monthly income
5. Generate 3 loan options
6. User selects option
7. Redirect to Apply Loan page

---

## 👨‍💼 Admin Panel Features

### View Applications
- List all applications
- Filter by status
- Click to view details

### Document Review
- View uploaded documents
- Open documents in new tab
- Verify authenticity

### Status Actions
1. **Approve** - Mark as approved
2. **Request Reupload** - Add comment, set status to "Reupload Required"
3. **Reject** - Add reason, mark as rejected

---

## 📋 Document Review Workflow

### Step 1: User Uploads Documents
```
Status: Draft → Pending Review
```

### Step 2: Admin Reviews
Admin opens application and views documents

### Step 3A: Documents OK
```
Admin clicks "Approve"
Status: Pending Review → Approved
```

### Step 3B: Documents Need Reupload
```
Admin enters comment
Admin clicks "Request Reupload"
Status: Pending Review → Reupload Required
User sees comment in dashboard
User reuploads documents
Status: Reupload Required → Pending Review
```

### Step 3C: Reject Application
```
Admin enters rejection reason
Admin clicks "Reject"
Status: Pending Review → Rejected
```

---

## 🎯 Status Transition Logic

```
Draft
  ↓ (user uploads documents)
Pending Review
  ↓ (admin reviews)
  ├→ Approved (documents OK)
  ├→ Reupload Required (documents need fix)
  │   ↓ (user reuploads)
  │   Pending Review (back to review)
  └→ Rejected (application denied)
```

---

## 🔌 New Backend Endpoints

### Generate Sanction Letter
```
GET /generate-sanction/{application_id}

Response:
{
  "pdf_url": "/download/sanction_xxx.pdf"
}
```

Used when user clicks "Generate Sanction Letter" after approval.

---

## 🎨 UI Components

### New Files Created
```
frontend/src/
├── components/
│   ├── ChatBotWidget.jsx
│   └── ChatBotWidget.css
├── pages/
│   ├── AdminDashboard.jsx
│   └── AdminDashboard.css
```

### Updated Files
```
- firebase.js (added role field)
- ProtectedRoute.jsx (role-based routing)
- Dashboard.jsx (added chatbot widget)
- App.js (added admin route)
- main.py (added generate-sanction endpoint)
```

---

## 🧪 Testing Guide

### Test User Flow
1. Sign up as regular user
2. Login → Redirected to Dashboard
3. Click chatbot icon (bottom right)
4. Chat with bot (voice enabled)
5. Apply for loan
6. Upload documents
7. Status shows "Pending Review"

### Test Admin Flow
1. Set role to "admin" in Firestore
2. Login → Redirected to Admin Panel
3. View all applications
4. Click on application
5. View documents
6. Test actions:
   - Approve
   - Request Reupload
   - Reject

### Test Reupload Flow
1. Admin requests reupload with comment
2. User sees comment in dashboard
3. User clicks "Reupload Documents"
4. User uploads new documents
5. Status returns to "Pending Review"
6. Admin reviews again

---

## 🔧 Configuration

### Enable Voice in Browser
- Chrome: Allowed by default
- Firefox: Allowed by default
- Safari: May need permission

### Create Admin User
```javascript
// In Firestore Console
1. Go to users collection
2. Find your user document
3. Edit document
4. Add field: role = "admin"
5. Save
```

---

## 📱 Responsive Design

All new components are mobile-responsive:
- Chatbot widget adapts to screen size
- Admin panel has mobile layout
- Status badges scale properly

---

## 🚨 Important Notes

1. **Voice Synthesis**: Works in modern browsers, may not work in older versions
2. **Admin Role**: Must be set manually in Firestore
3. **Document Storage**: Files stored in `backend/uploads/`
4. **Status Updates**: Real-time via Firestore
5. **PDF Generation**: Uses reportlab library

---

## 🎉 Features Summary

✅ Floating chatbot with voice
✅ Admin panel with document review
✅ Role-based authentication
✅ Status management system
✅ Reupload workflow
✅ Sanction letter generation
✅ Professional fintech UI
✅ Mobile responsive
✅ Real-time updates

---

## 📞 Next Steps

1. Install dependencies: `npm install`
2. Set admin role in Firestore
3. Test chatbot voice
4. Test admin panel
5. Test document review workflow

Your banking-grade loan processing system is ready! 🏦
