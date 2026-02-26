"""
SALES AGENT
Role: Generate loan options with EMI, interest rate, and tenure
This is a Worker Agent in the Agentic AI architecture
"""

def generate_loan_options(loan_amount: int, monthly_income: int):
    """
    Generate 3 loan options based on requested amount and income
    
    Options:
    1. Short-term (6 months) - Higher EMI, Lower interest
    2. Medium-term (12 months) - Balanced
    3. Long-term (24 months) - Lower EMI, Higher interest
    """
    
    options = []
    
    # Option 1: 6 months - 9% interest
    tenure_6 = 6
    interest_6 = 9.0
    monthly_rate_6 = interest_6 / 12 / 100
    emi_6 = (loan_amount * monthly_rate_6 * (1 + monthly_rate_6)**tenure_6) / ((1 + monthly_rate_6)**tenure_6 - 1)
    
    options.append({
        "option_id": 1,
        "tenure_months": tenure_6,
        "interest_rate": interest_6,
        "emi": round(emi_6, 2),
        "total_payable": round(emi_6 * tenure_6, 2),
        "description": "Short-term - Quick repayment"
    })
    
    # Option 2: 12 months - 10% interest
    tenure_12 = 12
    interest_12 = 10.0
    monthly_rate_12 = interest_12 / 12 / 100
    emi_12 = (loan_amount * monthly_rate_12 * (1 + monthly_rate_12)**tenure_12) / ((1 + monthly_rate_12)**tenure_12 - 1)
    
    options.append({
        "option_id": 2,
        "tenure_months": tenure_12,
        "interest_rate": interest_12,
        "emi": round(emi_12, 2),
        "total_payable": round(emi_12 * tenure_12, 2),
        "description": "Medium-term - Balanced EMI"
    })
    
    # Option 3: 24 months - 12% interest
    tenure_24 = 24
    interest_24 = 12.0
    monthly_rate_24 = interest_24 / 12 / 100
    emi_24 = (loan_amount * monthly_rate_24 * (1 + monthly_rate_24)**tenure_24) / ((1 + monthly_rate_24)**tenure_24 - 1)
    
    options.append({
        "option_id": 3,
        "tenure_months": tenure_24,
        "interest_rate": interest_24,
        "emi": round(emi_24, 2),
        "total_payable": round(emi_24 * tenure_24, 2),
        "description": "Long-term - Lower EMI"
    })
    
    return options
