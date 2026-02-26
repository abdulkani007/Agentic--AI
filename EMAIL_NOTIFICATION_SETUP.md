# 📧 Email Notification System - Setup Guide

## Overview

Automatic email notifications are sent when admin changes loan application status:
- ✅ **Approved** → Professional approval email with loan details
- ❌ **Rejected** → Polite rejection email with reason

## Features

✅ HTML formatted professional emails  
✅ Non-blocking (doesn't crash server if email fails)  
✅ Includes loan details (amount, EMI, tenure, interest rate)  
✅ Sanction letter download link for approved loans  
✅ Custom rejection reasons  
✅ Error logging  

---

## Setup Instructions

### Step 1: Install Dependencies

```bash
cd backend
pip install -r requirements.txt
```

This installs `python-dotenv` for environment variable management.

### Step 2: Configure Email Credentials

#### Option A: Gmail SMTP (Recommended for Testing)

1. **Enable 2-Step Verification** on your Google Account:
   - Go to: https://myaccount.google.com/security
   - Enable "2-Step Verification"

2. **Generate App Password**:
   - Go to: https://myaccount.google.com/apppasswords
   - Select "Mail" and "Other (Custom name)"
   - Name it: "LoanAI System"
   - Copy the 16-character password

3. **Create `.env` file** in `backend/` directory:

```env
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASSWORD=your_16_char_app_password
```

#### Option B: SendGrid (Production)

1. Sign up at: https://sendgrid.com
2. Generate API key
3. Update `email_service.py` to use SendGrid API

### Step 3: Load Environment Variables

Update `backend/main.py` to load `.env` file:

```python
from dotenv import load_dotenv
load_dotenv()  # Add at the top after imports
```

### Step 4: Test Email System

Run the backend:

```bash
uvicorn main:app --reload
```

---

## How It Works

### Approval Email Flow

1. Admin approves loan in Admin Dashboard
2. System updates status to "Approved" in MongoDB
3. Email service fetches:
   - User email from application
   - Loan amount, EMI, tenure, interest rate
   - Generates sanction letter link
4. Sends HTML email with:
   - Congratulations message
   - Loan details table
   - Download button for sanction letter
   - Contact information

### Rejection Email Flow

1. Admin rejects loan with reason
2. System updates status to "Rejected"
3. Email service sends:
   - Polite rejection message
   - Admin's rejection reason
   - Reapply instructions
   - Support contact info

---

## Email Templates

### Approval Email

**Subject:** 🎉 Congratulations! Your Loan is Approved

**Content:**
- Personalized greeting
- Loan details (Amount, EMI, Tenure, Interest Rate)
- Sanction letter download button
- Contact information

### Rejection Email

**Subject:** Loan Application Update

**Content:**
- Polite rejection message
- Reason for rejection
- Reapply instructions
- Support contact

---

## API Integration

### Update Status Endpoint

```http
PATCH /update-status
Content-Type: application/json

{
  "application_id": "uuid-here",
  "status": "Approved",  // or "Rejected"
  "admin_comment": "Optional comment"
}
```

**Response:**

```json
{
  "success": true,
  "message": "Status updated successfully"
}
```

**Email Trigger Logic:**

```python
if status == "Approved":
    send_approval_email(...)
elif status == "Rejected":
    send_rejection_email(...)
```

---

## Error Handling

✅ **Non-blocking**: Email failures don't crash the API  
✅ **Try-catch wrapper**: Errors are logged but status update succeeds  
✅ **Logging**: All email errors printed to console  

```python
try:
    send_approval_email(...)
except Exception as email_error:
    print(f"Email notification failed: {str(email_error)}")
    # Status update still succeeds
```

---

## Testing

### Test Approval Email

1. Create a loan application
2. Upload documents
3. Go to Admin Dashboard
4. Approve the application
5. Check user's email inbox

### Test Rejection Email

1. Create a loan application
2. Go to Admin Dashboard
3. Reject with reason: "Credit score below threshold"
4. Check user's email inbox

---

## Troubleshooting

### Email Not Sending

**Issue:** "Authentication failed"  
**Solution:** 
- Verify Gmail App Password is correct
- Ensure 2-Step Verification is enabled
- Check EMAIL_USER and EMAIL_PASSWORD in .env

**Issue:** "Connection refused"  
**Solution:**
- Check EMAIL_HOST and EMAIL_PORT
- Ensure firewall allows SMTP (port 587)

**Issue:** "Email not received"  
**Solution:**
- Check spam/junk folder
- Verify recipient email is correct in application
- Check console logs for errors

### Debug Mode

Enable detailed logging in `email_service.py`:

```python
import logging
logging.basicConfig(level=logging.DEBUG)
```

---

## Production Recommendations

1. **Use SendGrid or AWS SES** instead of Gmail SMTP
2. **Store credentials in secure vault** (AWS Secrets Manager, Azure Key Vault)
3. **Add email queue** (Celery, RabbitMQ) for async processing
4. **Track email delivery** with webhooks
5. **Add unsubscribe link** for compliance
6. **Use email templates service** (SendGrid Dynamic Templates)

---

## File Structure

```
backend/
├── email_service.py          # Email sending logic
├── main.py                    # Updated with email integration
├── .env                       # Email credentials (gitignored)
├── .env.example              # Template for credentials
└── requirements.txt          # Added python-dotenv
```

---

## Security Notes

⚠️ **Never commit `.env` file to Git**  
⚠️ **Use app passwords, not account passwords**  
⚠️ **Rotate credentials regularly**  
⚠️ **Use environment variables in production**  

---

## Support

For issues or questions:
- 📧 Email: support@agenticai.com
- 📞 Helpline: 1800-123-4567

---

**Built with ❤️ using Agentic AI Architecture**
