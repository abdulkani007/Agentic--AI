"""
SANCTION LETTER GENERATOR AGENT
Role: Generate professional PDF sanction letter for approved loans
This is a Worker Agent in the Agentic AI architecture
"""

from reportlab.lib.pagesizes import letter
from reportlab.pdfgen import canvas
from reportlab.lib.units import inch
from reportlab.lib.colors import HexColor
import os
from datetime import datetime

def generate_sanction_letter(application_data: dict, customer_id: str):
    """
    Generate professional PDF sanction letter with company branding
    
    Returns:
        Filename of generated PDF
    """
    
    filename = f"sanction_{customer_id}.pdf"
    filepath = os.path.join("uploads", filename)
    
    # Create uploads directory if not exists
    os.makedirs("uploads", exist_ok=True)
    
    # Generate reference number
    ref_number = f"LOAN/AGT/{customer_id}/{datetime.now().strftime('%Y%m%d%H%M')}"
    
    # Create PDF
    c = canvas.Canvas(filepath, pagesize=letter)
    width, height = letter
    
    # Header with company branding
    c.setFillColor(HexColor("#1e3c72"))
    c.rect(0, height - 1.2*inch, width, 1.2*inch, fill=True, stroke=False)
    
    c.setFillColor(HexColor("#ffffff"))
    c.setFont("Helvetica-Bold", 24)
    c.drawString(1*inch, height - 0.8*inch, "🏦 AGENTIC AI FINANCE")
    
    c.setFont("Helvetica", 10)
    c.drawString(1*inch, height - 1*inch, "AI-Powered Loan Solutions | www.agenticai.com")
    
    # Title
    c.setFillColor(HexColor("#000000"))
    c.setFont("Helvetica-Bold", 18)
    c.drawString(1*inch, height - 1.8*inch, "LOAN SANCTION LETTER")
    
    # Reference and Date
    c.setFont("Helvetica", 10)
    c.drawString(1*inch, height - 2.1*inch, f"Reference No: {ref_number}")
    c.drawString(1*inch, height - 2.3*inch, f"Date: {datetime.now().strftime('%d %B %Y')}")
    
    # Customer Details Section
    c.setFont("Helvetica-Bold", 12)
    c.drawString(1*inch, height - 2.8*inch, "Applicant Details:")
    
    c.setFont("Helvetica", 11)
    y_pos = height - 3.1*inch
    c.drawString(1*inch, y_pos, f"Name: {application_data['name']}")
    y_pos -= 0.2*inch
    c.drawString(1*inch, y_pos, f"Date of Birth: {application_data['dob']}")
    y_pos -= 0.2*inch
    c.drawString(1*inch, y_pos, f"Phone: {application_data['phone']}")
    y_pos -= 0.2*inch
    c.drawString(1*inch, y_pos, f"Email: {application_data['email']}")
    
    # Loan Details Section
    y_pos -= 0.5*inch
    c.setFont("Helvetica-Bold", 12)
    c.drawString(1*inch, y_pos, "Loan Details:")
    
    selected_option = application_data['selected_option']
    y_pos -= 0.3*inch
    c.setFont("Helvetica", 11)
    c.drawString(1*inch, y_pos, f"Loan Amount: ₹{application_data['loan_amount']:,}")
    y_pos -= 0.2*inch
    c.drawString(1*inch, y_pos, f"Interest Rate: {selected_option['interest_rate']}% per annum")
    y_pos -= 0.2*inch
    c.drawString(1*inch, y_pos, f"Monthly EMI: ₹{selected_option['emi']:,.2f}")
    y_pos -= 0.2*inch
    c.drawString(1*inch, y_pos, f"Tenure: {selected_option['tenure_months']} months")
    y_pos -= 0.2*inch
    c.drawString(1*inch, y_pos, f"Total Payable: ₹{selected_option['total_payable']:,.2f}")
    y_pos -= 0.2*inch
    c.drawString(1*inch, y_pos, f"Loan Purpose: {application_data['loan_purpose']}")
    
    # Approval Message
    y_pos -= 0.5*inch
    c.setFillColor(HexColor("#4CAF50"))
    c.setFont("Helvetica-Bold", 14)
    c.drawString(1*inch, y_pos, "✓ CONGRATULATIONS! YOUR LOAN HAS BEEN APPROVED")
    
    # Terms and Conditions
    y_pos -= 0.5*inch
    c.setFillColor(HexColor("#000000"))
    c.setFont("Helvetica-Bold", 11)
    c.drawString(1*inch, y_pos, "Terms & Conditions:")
    
    y_pos -= 0.25*inch
    c.setFont("Helvetica", 9)
    terms = [
        "• Loan disbursement within 48 hours of document verification",
        "• EMI auto-debit from registered bank account",
        "• Prepayment allowed after 3 months with no charges",
        "• Late payment penalty: 2% per month on overdue amount"
    ]
    for term in terms:
        c.drawString(1*inch, y_pos, term)
        y_pos -= 0.18*inch
    
    # Digital Signature Footer
    y_pos = 1.5*inch
    c.setFont("Helvetica-Bold", 10)
    c.drawString(1*inch, y_pos, "Authorized Signatory")
    y_pos -= 0.2*inch
    c.setFont("Helvetica", 9)
    c.drawString(1*inch, y_pos, "Agentic AI Finance Ltd.")
    
    # Footer
    c.setFont("Helvetica", 8)
    c.drawString(1*inch, 0.8*inch, "This is a system-generated document. No physical signature required.")
    c.drawString(1*inch, 0.6*inch, "For queries: support@agenticai.com | Helpline: 1800-123-4567")
    
    c.save()
    
    return filename
