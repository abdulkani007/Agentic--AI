# ✅ UPLOAD DOCUMENTS ENDPOINT - FIXED

## Problem
Backend console showed: `Upload error: 'name'`
- Endpoint was trying to access `data["name"]` from multipart form
- Incorrect handling of file uploads

## Solution

### Two Upload Endpoints Created

#### 1. `/upload-documents` (Chatbot Flow)
- Uses `session_id` from conversation state
- Calls `finalize_application()` from master_agent
- Returns underwriting decision

#### 2. `/upload-documents-web` (Web App Flow)
- Uses `user_id` from Firebase auth
- Updates MongoDB application directly
- Sets status to "Pending Review"

---

## Backend Changes

### File: `backend/main.py`

**Added Endpoints:**

1. **POST /save-application**
   - Saves application with "Draft" status
   - Returns application_id

2. **POST /upload-documents-web**
   - Accepts: user_id, aadhaar, pan, bank, income
   - Validates file extensions
   - Generates unique filenames with UUID
   - Updates MongoDB with document URLs
   - Sets status to "Pending Review"

**Key Features:**
- Proper FormData handling with `Form()` and `File()`
- UUID-based unique filenames
- Automatic uploads folder creation
- Detailed error logging with traceback
- Returns proper JSON responses

---

### File: `backend/database.py`

**Added Functions:**

```python
def update_application_documents(user_id, documents):
    # Updates Draft application with documents
    # Sets status to "Pending Review"

def get_application_by_user(user_id):
    # Gets latest application by user_id
```

---

## Frontend Changes

### File: `frontend/src/pages/ApplyLoan.jsx`

**Updated `handleSubmit()`:**
- Calls `/save-application` endpoint
- Saves application to MongoDB with "Draft" status
- Stores application_id in localStorage

### File: `frontend/src/pages/UploadDocuments.jsx`

**Updated `handleUpload()`:**
- Detects flow type (userId vs sessionId)
- Calls appropriate endpoint
- Handles both web app and chatbot flows

---

## Flow Diagram

### Web App Flow
```
User fills form → Save to MongoDB (Draft) → Upload docs → Update MongoDB (Pending Review) → Status page
```

### Chatbot Flow
```
User chats → Session state → Upload docs → Finalize application → Status page
```

---

## File Upload Details

**Allowed Extensions:** .pdf, .jpg, .jpeg, .png

**Filename Format:** `{user_id}_{doc_type}_{uuid}{extension}`

**Storage:** `uploads/` folder (auto-created)

**URL Format:** `/uploads/{filename}`

---

## Testing

1. **Web App**: Fill form → Upload docs → Should show "Pending Review"
2. **Chatbot**: Chat flow → Upload docs → Should show "Pending Review"
3. **Admin**: View applications → See document links → Click to view

---

**All upload issues fixed! ✅**
