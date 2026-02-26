"""
UNDERWRITING AGENT
Role: Evaluate loan eligibility based on business rules
This is a Worker Agent in the Agentic AI architecture
"""

def evaluate_loan_eligibility(loan_amount: int, monthly_income: int, emi: float, credit_score: int, pre_limit: int):
    """
    Underwriting Logic:
    1) Credit score < 700 → Reject
    2) Loan amount <= pre_limit → Approve instantly
    3) Loan amount <= 2 × pre_limit:
       - EMI <= 50% salary → Approve
       - Otherwise Reject
    4) Loan amount > 2 × pre_limit → Reject
    """
    
    # Rule 1: Credit score check
    if credit_score < 700:
        return {
            "approved": False,
            "reason": "Credit score below 700. Minimum required: 700",
            "credit_score": credit_score
        }
    
    # Rule 2: Within pre-approved limit
    if loan_amount <= pre_limit:
        return {
            "approved": True,
            "reason": "Loan amount within pre-approved limit",
            "credit_score": credit_score
        }
    
    # Rule 3: Up to 2x pre-limit with EMI check
    if loan_amount <= 2 * pre_limit:
        max_emi = monthly_income * 0.5  # 50% of income
        if emi <= max_emi:
            return {
                "approved": True,
                "reason": "EMI within 50% of monthly income",
                "credit_score": credit_score
            }
        else:
            return {
                "approved": False,
                "reason": f"EMI (₹{emi:,.0f}) exceeds 50% of income (₹{max_emi:,.0f})",
                "credit_score": credit_score
            }
    
    # Rule 4: Exceeds 2x pre-limit
    return {
        "approved": False,
        "reason": f"Loan amount exceeds 2x pre-approved limit (₹{2*pre_limit:,})",
        "credit_score": credit_score
    }
