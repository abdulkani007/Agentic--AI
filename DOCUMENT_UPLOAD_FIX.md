# Document Upload Error Fix

## Problem
Upload page showed: "Error uploading documents. Please try again."

## Root Causes
1. Backend `/upload-documents` endpoint only accepted `session_id` (old chatbot flow)
2. New flow uses `application_id` but endpoint didn't support it
3. Missing error handling and validation
4. No console logging for debugging

## Solution Implemented

### 1. Frontend Changes (UploadDocuments.jsx)

#### Added Validation:
```javascript
const application_id = applicationData?.application_id;

if (!application_id) {
  alert('Application session expired. Please apply again.');
  navigate('/ai-mode');
  return;
}
```

#### Added Console Logging:
```javascript
console.log('Uploading documents for application:', application_id);
console.log('Upload response:', uploadResponse.data);
console.log('Update response:', updateResponse.data);
console.log('Submit response:', submitResponse.data);
```

#### Improved Error Handling:
```javascript
catch (error) {
  console.error('Error in upload process:', error);
  console.error('Error details:', error.response?.data);
  alert(error.response?.data?.message || 'Error uploading documents...');
}
```

#### Better Flow Control:
- Check response success at each step
- Return early on failure
- Clear error messages

### 2. Backend Changes (main.py)

#### Updated `/upload-documents` Endpoint:
```python
@app.post("/upload-documents")
async def upload_documents(
    application_id: str = Form(None),  # NEW: Support application_id
    session_id: str = Form(None),      # OLD: Keep for backward compatibility
    user_id: str = Form(None),
    aadhaar: UploadFile = File(...),
    pan: UploadFile = File(...),
    passbook: UploadFile = File(...),
    income: UploadFile = File(...)
):
```

#### Dual Flow Support:
```python
# Use application_id if provided, otherwise use session_id
identifier = application_id or session_id

if not identifier:
    return {"success": False, "message": "Missing application_id or session_id"}

# Save documents...

# If using application_id (new flow)
if application_id:
    return {
        "success": True,
        "message": "Documents uploaded successfully",
        "documents": documents
    }

# If using session_id (old chatbot flow)
if session_id:
    result = finalize_application(session_id, documents)
    return {
        "success": True,
        "message": "Documents uploaded successfully",
        "result": result
    }
```

## Complete Upload Flow

```
1. User clicks "Submit Application"
2. Validate application_id exists
   - If not: Show "Application session expired"
   - Redirect to /ai-mode

3. Create FormData with:
   - application_id
   - aadhaar file
   - pan file
   - passbook file
   - income file

4. POST /upload-documents
   - Backend saves files
   - Returns success with documents object

5. POST /update-application
   - Update documents field
   - Set status = "Documents Uploaded"

6. POST /submit-application
   - Validate documents exist
   - Validate status = "Documents Uploaded"
   - Set status = "Submitted"
   - Return result

7. Navigate to /status
   - Show success page
```

## Error Messages

### Frontend:
- "Please upload all required documents" - Missing files
- "Application session expired. Please apply again." - No application_id
- Specific backend error messages displayed

### Backend:
- "Missing application_id or session_id" - No identifier
- "Invalid file format for {doc_type}" - Wrong file type
- "Incomplete Application: Please upload all required documents" - No documents
- "Cannot submit. Current status: {status}" - Wrong status

## Testing Checklist

✅ Application_id is saved after chatbot confirmation
✅ Application_id is retrieved from localStorage
✅ All 4 documents are uploaded
✅ Documents are saved to uploads folder
✅ Application status updated to "Documents Uploaded"
✅ Application status updated to "Submitted"
✅ User redirected to status page
✅ No error alerts shown
✅ Console logs show successful flow

## Result
✅ Upload works correctly
✅ No error alerts
✅ Application status properly updated
✅ Final submit succeeds
✅ User sees success page
