"""
Email Notification Service for Loan Status Updates
Sends professional HTML emails using SendGrid API
"""

from sendgrid import SendGridAPIClient
from sendgrid.helpers.mail import Mail
import os

def send_email(to_email: str, subject: str, html_content: str):
    """Send HTML email using SendGrid API"""
    try:
        # Validate API key is loaded
        api_key = os.getenv("SENDGRID_API_KEY")
        sender_email = os.getenv("SENDER_EMAIL")
        
        if not api_key:
            print("❌ SendGrid API key not loaded from .env")
            return False
        
        if not sender_email:
            print("❌ Sender email not loaded from .env")
            return False
        
        print(f"SendGrid Key Loaded: {bool(api_key)}")
        
        message = Mail(
            from_email=sender_email,
            to_emails=to_email,
            subject=subject,
            html_content=html_content
        )
        
        sg = SendGridAPIClient(api_key)
        response = sg.send(message)
        print(f"✓ Email sent to {to_email}")
        return True
    except Exception as e:
        error_msg = str(e)
        if "401" in error_msg or "Unauthorized" in error_msg:
            print("❌ Invalid or expired SendGrid API key")
        print(f"✗ Email error: {error_msg}")
        return False

def send_approval_email(name: str, email: str, loan_amount: int, emi: float, tenure: int):
    """Send loan approval email"""
    subject = "Loan Approved – AgenticAI Loans"
    
    html_content = f"""
    <!DOCTYPE html>
    <html>
    <head>
        <style>
            body {{ font-family: Arial, sans-serif; line-height: 1.6; color: #333; }}
            .container {{ max-width: 600px; margin: 0 auto; padding: 20px; background: #f9f9f9; }}
            .header {{ background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }}
            .content {{ background: white; padding: 30px; border-radius: 0 0 10px 10px; }}
            .details {{ background: #f0f4ff; padding: 20px; border-radius: 8px; margin: 20px 0; }}
            .detail-row {{ padding: 10px 0; border-bottom: 1px solid #e0e0e0; }}
            .detail-label {{ font-weight: bold; color: #555; }}
            .detail-value {{ color: #333; margin-top: 5px; }}
            .footer {{ text-align: center; color: #777; font-size: 12px; margin-top: 20px; padding-top: 20px; border-top: 1px solid #e0e0e0; }}
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1>🎉 Loan Approved!</h1>
            </div>
            <div class="content">
                <p>Dear <strong>{name}</strong>,</p>
                
                <p>Congratulations! We are pleased to inform you that your loan application has been <strong>approved</strong>.</p>
                
                <div class="details">
                    <h3 style="margin-top: 0; color: #667eea;">Loan Details</h3>
                    <div class="detail-row">
                        <div class="detail-label">Loan Amount:</div>
                        <div class="detail-value">₹{loan_amount:,}</div>
                    </div>
                    <div class="detail-row">
                        <div class="detail-label">Monthly EMI:</div>
                        <div class="detail-value">₹{emi:,.2f}</div>
                    </div>
                    <div class="detail-row" style="border-bottom: none;">
                        <div class="detail-label">Tenure:</div>
                        <div class="detail-value">{tenure} months</div>
                    </div>
                </div>
                
                <p><strong>You can download your sanction letter from your dashboard.</strong></p>
                
                <p>If you have any questions, please feel free to contact our support team.</p>
                
                <p>Best regards,<br>
                <strong>AgenticAI Loans Team</strong></p>
            </div>
            <div class="footer">
                <p>📞 Helpline: 1800-123-4567 | 📧 support@agenticai.com</p>
                <p>This is an automated email. Please do not reply.</p>
            </div>
        </div>
    </body>
    </html>
    """
    
    return send_email(email, subject, html_content)

def send_rejection_email(name: str, email: str):
    """Send loan rejection email"""
    subject = "Loan Application Update – AgenticAI Loans"
    
    html_content = f"""
    <!DOCTYPE html>
    <html>
    <head>
        <style>
            body {{ font-family: Arial, sans-serif; line-height: 1.6; color: #333; }}
            .container {{ max-width: 600px; margin: 0 auto; padding: 20px; background: #f9f9f9; }}
            .header {{ background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }}
            .content {{ background: white; padding: 30px; border-radius: 0 0 10px 10px; }}
            .footer {{ text-align: center; color: #777; font-size: 12px; margin-top: 20px; padding-top: 20px; border-top: 1px solid #e0e0e0; }}
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1>Loan Application Update</h1>
            </div>
            <div class="content">
                <p>Dear <strong>{name}</strong>,</p>
                
                <p>Thank you for applying with <strong>AgenticAI Loans</strong>.</p>
                
                <p>We regret to inform you that your loan application has not been approved at this time.</p>
                
                <p>We encourage you to review your application details and consider reapplying in the future.</p>
                
                <p>If you have any questions or need clarification, please contact our support team.</p>
                
                <p>Best regards,<br>
                <strong>AgenticAI Loans Team</strong></p>
            </div>
            <div class="footer">
                <p>📞 Helpline: 1800-123-4567 | 📧 support@agenticai.com</p>
                <p>This is an automated email. Please do not reply.</p>
            </div>
        </div>
    </body>
    </html>
    """
    
    return send_email(email, subject, html_content)

def send_resubmit_request_email(name: str, email: str, reason: str):
    """Send resubmission request email"""
    subject = "Action Required: Please Resubmit Your Loan Application"
    
    html_content = f"""
    <!DOCTYPE html>
    <html>
    <head>
        <style>
            body {{ font-family: Arial, sans-serif; line-height: 1.6; color: #333; }}
            .container {{ max-width: 600px; margin: 0 auto; padding: 20px; background: #f9f9f9; }}
            .header {{ background: linear-gradient(135deg, #F59E0B 0%, #F97316 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }}
            .content {{ background: white; padding: 30px; border-radius: 0 0 10px 10px; }}
            .reason-box {{ background: #FFF7ED; padding: 20px; border-left: 4px solid #F59E0B; border-radius: 8px; margin: 20px 0; }}
            .footer {{ text-align: center; color: #777; font-size: 12px; margin-top: 20px; padding-top: 20px; border-top: 1px solid #e0e0e0; }}
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1>🔔 Resubmission Required</h1>
            </div>
            <div class="content">
                <p>Dear <strong>{name}</strong>,</p>
                
                <p>Your loan application requires additional information or updated documents.</p>
                
                <div class="reason-box">
                    <h3 style="margin-top: 0; color: #F59E0B;">Reason for Resubmission:</h3>
                    <p style="margin: 0;">{reason}</p>
                </div>
                
                <p><strong>Please login to your account and resubmit the required documents.</strong></p>
                
                <p>If you have any questions, please contact our support team.</p>
                
                <p>Thank you for your cooperation.</p>
                
                <p>Best regards,<br>
                <strong>AgenticAI Loans Team</strong></p>
            </div>
            <div class="footer">
                <p>📞 Helpline: 1800-123-4567 | 📧 support@agenticai.com</p>
                <p>This is an automated email. Please do not reply.</p>
            </div>
        </div>
    </body>
    </html>
    """
    
    return send_email(email, subject, html_content)

def send_resubmit_confirmation_email(name: str, email: str, application_id: str):
    """Send resubmission confirmation email"""
    subject = "Loan Application Resubmitted Successfully"
    
    html_content = f"""
    <!DOCTYPE html>
    <html>
    <head>
        <style>
            body {{ font-family: Arial, sans-serif; line-height: 1.6; color: #333; }}
            .container {{ max-width: 600px; margin: 0 auto; padding: 20px; background: #f9f9f9; }}
            .header {{ background: linear-gradient(135deg, #10B981 0%, #34D399 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }}
            .content {{ background: white; padding: 30px; border-radius: 0 0 10px 10px; }}
            .info-box {{ background: #ECFDF5; padding: 20px; border-left: 4px solid #10B981; border-radius: 8px; margin: 20px 0; }}
            .footer {{ text-align: center; color: #777; font-size: 12px; margin-top: 20px; padding-top: 20px; border-top: 1px solid #e0e0e0; }}
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1>✓ Application Resubmitted</h1>
            </div>
            <div class="content">
                <p>Dear <strong>{name}</strong>,</p>
                
                <p>We have successfully received your resubmitted loan application.</p>
                
                <div class="info-box">
                    <h3 style="margin-top: 0; color: #10B981;">Application Details:</h3>
                    <p style="margin: 0;"><strong>Application ID:</strong> {application_id}</p>
                    <p style="margin: 10px 0 0 0;"><strong>Status:</strong> Under Review</p>
                </div>
                
                <p>Our team will review your application shortly and get back to you.</p>
                
                <p>Thank you for your patience.</p>
                
                <p>Best regards,<br>
                <strong>AgenticAI Loans Team</strong></p>
            </div>
            <div class="footer">
                <p>📞 Helpline: 1800-123-4567 | 📧 support@agenticai.com</p>
                <p>This is an automated email. Please do not reply.</p>
            </div>
        </div>
    </body>
    </html>
    """
    
    return send_email(email, subject, html_content)
