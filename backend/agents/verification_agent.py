"""
VERIFICATION AGENT
Role: Validate user inputs and data integrity
This is a Worker Agent in the Agentic AI architecture
"""

import re
from datetime import datetime

def verify_user_data(name: str, dob: str, phone: str, email: str):
    """
    Verify user data format and validity
    """
    errors = []
    
    # Name validation
    if not name or len(name) < 3:
        errors.append("Name must be at least 3 characters")
    
    # DOB validation (format: DD/MM/YYYY)
    try:
        dob_date = datetime.strptime(dob, "%d/%m/%Y")
        age = (datetime.now() - dob_date).days // 365
        if age < 18:
            errors.append("Applicant must be at least 18 years old")
        if age > 70:
            errors.append("Applicant must be under 70 years old")
    except:
        errors.append("Invalid date format. Use DD/MM/YYYY")
    
    # Phone validation
    if not re.match(r'^[6-9]\d{9}$', phone):
        errors.append("Invalid phone number. Must be 10 digits starting with 6-9")
    
    # Email validation
    if not re.match(r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$', email):
        errors.append("Invalid email format")
    
    return {
        "verified": len(errors) == 0,
        "errors": errors
    }
