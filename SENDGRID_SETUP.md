# 📧 SendGrid Email Setup Guide

## Why SendGrid?

✅ **No SMTP connection issues** (fixes WinError 10060)  
✅ **Better deliverability** than Gmail SMTP  
✅ **Professional email service**  
✅ **Easy API integration**  
✅ **Free tier available** (100 emails/day)  

---

## Quick Setup (5 minutes)

### Step 1: Install SendGrid

```bash
cd backend
pip install sendgrid
```

### Step 2: Create SendGrid Account

1. Go to: https://sendgrid.com
2. Sign up for free account
3. Verify your email address

### Step 3: Get API Key

1. Login to SendGrid dashboard
2. Go to **Settings** → **API Keys**
3. Click **Create API Key**
4. Name: "LoanAI System"
5. Permission: **Full Access** (or at least "Mail Send")
6. Click **Create & View**
7. **Copy the API key** (you won't see it again!)

### Step 4: Verify Sender Email

1. Go to **Settings** → **Sender Authentication**
2. Click **Verify a Single Sender**
3. Fill in your details:
   - From Name: "LoanAI Team"
   - From Email: your_email@example.com
   - Reply To: same email
   - Company Address: your address
4. Click **Create**
5. Check your email and click verification link

### Step 5: Configure .env File

Create `backend/.env`:

```env
SENDGRID_API_KEY=SG.xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
SENDER_EMAIL=your_verified_email@example.com
```

### Step 6: Test Email System

```bash
cd backend
python test_email.py
```

Replace `test@example.com` in the script with your email address.

### Step 7: Restart Backend

```bash
uvicorn main:app --reload
```

---

## How It Works

### Approval Email Flow

```
Admin Approves Loan
    ↓
Backend: /update-status
    ↓
SendGrid API: send_approval_email()
    ↓
User receives email ✓
```

### Rejection Email Flow

```
Admin Rejects Loan
    ↓
Backend: /update-status
    ↓
SendGrid API: send_rejection_email()
    ↓
User receives email ✓
```

---

## Email Templates

### ✅ Approval Email

**Subject:** 🎉 Your Loan Application Has Been Approved

**Includes:**
- Customer name
- Loan amount
- Monthly EMI
- Tenure
- Interest rate
- Sanction letter download link

### ❌ Rejection Email

**Subject:** Loan Application Update

**Includes:**
- Customer name
- Rejection reason
- Reapply instructions

---

## Testing

### Test Approval Email

1. Create loan application
2. Go to Admin Dashboard
3. Click "Approve"
4. Check email inbox

### Test Rejection Email

1. Create loan application
2. Go to Admin Dashboard
3. Click "Reject" with reason
4. Check email inbox

---

## Troubleshooting

### Issue: "Unauthorized"

**Solution:**
- Verify SENDGRID_API_KEY is correct
- Check API key has "Mail Send" permission
- Regenerate API key if needed

### Issue: "Sender email not verified"

**Solution:**
- Go to SendGrid → Sender Authentication
- Verify your sender email
- Check verification email in inbox/spam

### Issue: Email not received

**Solution:**
- Check spam/junk folder
- Verify recipient email is correct
- Check SendGrid dashboard for delivery status

---

## SendGrid Dashboard

Monitor your emails:
1. Go to **Activity** → **Email Activity**
2. See delivery status, opens, clicks
3. Debug any issues

---

## Free Tier Limits

- **100 emails/day** for free
- Upgrade for more volume
- Perfect for testing and small deployments

---

## Production Recommendations

1. **Domain Authentication** - Verify your domain (not just email)
2. **Dedicated IP** - For high volume
3. **Webhooks** - Track delivery events
4. **Templates** - Use SendGrid dynamic templates
5. **Monitoring** - Set up alerts for failures

---

## API Code

```python
from sendgrid import SendGridAPIClient
from sendgrid.helpers.mail import Mail

message = Mail(
    from_email=os.getenv("SENDER_EMAIL"),
    to_emails=recipient_email,
    subject=subject,
    html_content=html_content
)

sg = SendGridAPIClient(os.getenv("SENDGRID_API_KEY"))
response = sg.send(message)
```

---

## Support

- 📚 SendGrid Docs: https://docs.sendgrid.com
- 💬 SendGrid Support: https://support.sendgrid.com
- 📧 LoanAI Support: support@agenticai.com

---

**Setup Complete! 🎉**

Your email system now uses SendGrid API instead of SMTP.
No more connection errors!
