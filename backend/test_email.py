"""
Email System Test Script
Run this to verify SendGrid configuration before using in production
"""

from dotenv import load_dotenv
import os

# Load environment variables
load_dotenv()

# Validate before importing email service
print("=" * 50)
print("Environment Variables Check:")
print(f"SendGrid Key Loaded: {bool(os.getenv('SENDGRID_API_KEY'))}")
print(f"Sender Email Loaded: {bool(os.getenv('SENDER_EMAIL'))}")
if not os.getenv('SENDGRID_API_KEY'):
    print("\n❌ ERROR: SENDGRID_API_KEY not found in .env file")
    print("Please create .env file with your SendGrid credentials")
    exit(1)
print("=" * 50 + "\n")

from email_service import send_approval_email, send_rejection_email

def test_approval_email():
    """Test approval email"""
    print("Testing Approval Email...")
    result = send_approval_email(
        name="Test User",
        email="test@example.com",  # Replace with your test email
        loan_amount=500000,
        emi=15000.50,
        tenure=36
    )
    
    if result:
        print("✓ Approval email sent successfully!")
    else:
        print("✗ Approval email failed. Check configuration.")

def test_rejection_email():
    """Test rejection email"""
    print("\nTesting Rejection Email...")
    result = send_rejection_email(
        name="Test User",
        email="test@example.com"  # Replace with your test email
    )
    
    if result:
        print("✓ Rejection email sent successfully!")
    else:
        print("✗ Rejection email failed. Check configuration.")

if __name__ == "__main__":
    print("=" * 50)
    print("EMAIL NOTIFICATION SYSTEM TEST (SendGrid)")
    print("=" * 50)
    print("\nMake sure you have:")
    print("1. Created .env file with SendGrid credentials")
    print("2. Replaced test@example.com with your email")
    print("3. Verified sender email in SendGrid dashboard")
    print("\n" + "=" * 50 + "\n")
    
    # Run tests
    test_approval_email()
    test_rejection_email()
    
    print("\n" + "=" * 50)
    print("Check your email inbox (and spam folder)")
    print("=" * 50)
