"""
MASTER AGENT
Role: Orchestrate the entire conversational loan application workflow
This is the Main Controller in the Agentic AI architecture

Conversational Flow:
1. Collect user information (name, dob, purpose, amount, income, employment)
2. Call Sales Agent → Generate 3 loan options
3. User selects option
4. Call Document Agent → Collect documents
5. Call Verification Agent → Validate data
6. Call Underwriting Agent → Evaluate eligibility
7. If approved → Call Sanction Generator
8. Return final response

This demonstrates Agentic AI because:
- Master Agent controls the workflow without knowing implementation details
- Each Worker Agent operates independently with specific responsibilities
- Agents can be modified/replaced without affecting the Master
- Scalable: New agents can be added easily (e.g., Credit Bureau Agent)
"""

from agents.sales_agent import generate_loan_options
from agents.verification_agent import verify_user_data
from agents.underwriting_agent import evaluate_loan_eligibility
from agents.sanction_generator import generate_sanction_letter
from database import get_customer_by_name, save_application

class ConversationState:
    """Manages the state of the conversation"""
    
    STEPS = [
        "name",
        "dob",
        "loan_purpose",
        "loan_amount",
        "monthly_income",
        "employment_type",
        "show_options",
        "select_option",
        "phone",
        "email",
        "documents",
        "complete"
    ]
    
    def __init__(self):
        self.current_step = 0
        self.data = {}
    
    def get_current_step(self):
        return self.STEPS[self.current_step]
    
    def next_step(self):
        if self.current_step < len(self.STEPS) - 1:
            self.current_step += 1
        return self.get_current_step()
    
    def set_data(self, key, value):
        self.data[key] = value

# Global conversation states (in production, use Redis or session management)
conversations = {}

def start_conversation(session_id: str):
    """Initialize a new conversation"""
    conversations[session_id] = ConversationState()
    return {
        "session_id": session_id,
        "step": "name",
        "message": "Hello! I'm your AI Loan Assistant. 👋\n\nLet's start your loan application.\n\nWhat is your full name?",
        "type": "question"
    }

def process_user_input(session_id: str, user_input: str):
    """
    Master Agent processes user input and orchestrates worker agents
    """
    
    if session_id not in conversations:
        return {"error": "Session not found. Please start a new conversation."}
    
    state = conversations[session_id]
    current_step = state.get_current_step()
    
    # Process based on current step
    if current_step == "name":
        state.set_data("name", user_input)
        state.next_step()
        return {
            "step": "dob",
            "message": f"Nice to meet you, {user_input}! 😊\n\nWhat is your date of birth?\n(Format: DD/MM/YYYY)",
            "type": "question"
        }
    
    elif current_step == "dob":
        state.set_data("dob", user_input)
        state.next_step()
        return {
            "step": "loan_purpose",
            "message": "What is the purpose of this loan?\n\n(e.g., Business expansion, Home renovation, Education, Medical emergency)",
            "type": "question"
        }
    
    elif current_step == "loan_purpose":
        state.set_data("loan_purpose", user_input)
        state.next_step()
        return {
            "step": "loan_amount",
            "message": "How much loan amount do you need?\n\n(Enter amount in ₹)",
            "type": "question"
        }
    
    elif current_step == "loan_amount":
        try:
            loan_amount = int(user_input)
            state.set_data("loan_amount", loan_amount)
            state.next_step()
            return {
                "step": "monthly_income",
                "message": "What is your monthly income?\n\n(Enter amount in ₹)",
                "type": "question"
            }
        except:
            return {
                "step": "loan_amount",
                "message": "Please enter a valid amount (numbers only)",
                "type": "error"
            }
    
    elif current_step == "monthly_income":
        try:
            monthly_income = int(user_input)
            state.set_data("monthly_income", monthly_income)
            state.next_step()
            return {
                "step": "employment_type",
                "message": "What is your employment type?\n\n(e.g., Salaried, Self-employed, Business owner)",
                "type": "question"
            }
        except:
            return {
                "step": "monthly_income",
                "message": "Please enter a valid amount (numbers only)",
                "type": "error"
            }
    
    elif current_step == "employment_type":
        state.set_data("employment_type", user_input)
        state.next_step()
        
        # WORKER AGENT: Sales Agent generates loan options
        loan_amount = state.data["loan_amount"]
        monthly_income = state.data["monthly_income"]
        options = generate_loan_options(loan_amount, monthly_income)
        state.set_data("loan_options", options)
        
        return {
            "step": "show_options",
            "message": "Great! Based on your requirements, here are 3 loan options:",
            "type": "options",
            "options": options
        }
    
    elif current_step == "show_options":
        # Transition from show_options to select_option when user clicks button
        state.next_step()
        # Now process the option selection
        try:
            option_id = int(user_input)
            options = state.data["loan_options"]
            selected = next((opt for opt in options if opt["option_id"] == option_id), None)
            
            if not selected:
                return {
                    "step": "select_option",
                    "message": "Invalid option. Please select 1, 2, or 3",
                    "type": "error"
                }
            
            state.set_data("selected_option", selected)
            state.next_step()
            
            return {
                "step": "phone",
                "message": f"Excellent choice! ✓\n\nYou selected:\n• Tenure: {selected['tenure_months']} months\n• EMI: ₹{selected['emi']:,.2f}\n• Interest: {selected['interest_rate']}%\n\nNow, let's collect your contact details.\n\nWhat is your phone number?",
                "type": "question"
            }
        except:
            return {
                "step": "select_option",
                "message": "Please enter option number (1, 2, or 3)",
                "type": "error"
            }
    
    elif current_step == "select_option":
        try:
            option_id = int(user_input)
            options = state.data["loan_options"]
            selected = next((opt for opt in options if opt["option_id"] == option_id), None)
            
            if not selected:
                return {
                    "step": "select_option",
                    "message": "Invalid option. Please select 1, 2, or 3",
                    "type": "error"
                }
            
            state.set_data("selected_option", selected)
            state.next_step()
            
            return {
                "step": "phone",
                "message": f"Excellent choice! ✓\n\nYou selected:\n• Tenure: {selected['tenure_months']} months\n• EMI: ₹{selected['emi']:,.2f}\n• Interest: {selected['interest_rate']}%\n\nNow, let's collect your contact details.\n\nWhat is your phone number?",
                "type": "question"
            }
        except:
            return {
                "step": "select_option",
                "message": "Please enter option number (1, 2, or 3)",
                "type": "error"
            }
    
    elif current_step == "phone":
        state.set_data("phone", user_input)
        state.next_step()
        return {
            "step": "email",
            "message": "What is your email address?",
            "type": "question"
        }
    
    elif current_step == "email":
        state.set_data("email", user_input)
        
        # WORKER AGENT: Verification Agent validates data
        verification = verify_user_data(
            state.data["name"],
            state.data["dob"],
            state.data["phone"],
            state.data["email"]
        )
        
        if not verification["verified"]:
            return {
                "step": "email",
                "message": f"Verification failed:\n" + "\n".join(verification["errors"]),
                "type": "error"
            }
        
        state.next_step()
        return {
            "step": "documents",
            "message": "Perfect! ✓\n\nNow, please upload the following documents:\n\n1. Aadhaar Card\n2. PAN Card\n3. Bank Passbook\n4. Income Certificate\n\nUse the upload interface below.",
            "type": "document_request"
        }
    
    return {"error": "Invalid step"}

def finalize_application(session_id: str, documents: dict):
    """
    Final step: Save application with 'Pending Review' status
    
    STATUS LIFECYCLE:
    1. User submits → 'Pending Review' (waiting for admin)
    2. Admin reviews → 'Approved' / 'Rejected' / 'Reupload Required'
    3. If reupload → back to 'Pending Review'
    
    NOTE: Underwriting is NOT run automatically.
    Admin must manually approve/reject in admin panel.
    """
    
    if session_id not in conversations:
        return {"error": "Session not found"}
    
    state = conversations[session_id]
    
    # Check if customer exists in database (for credit score reference)
    customer = get_customer_by_name(state.data["name"])
    
    if not customer:
        credit_score = 720  # Default for new customers
        pre_limit = 150000
    else:
        credit_score = customer["credit_score"]
        pre_limit = customer["pre_limit"]
    
    selected_option = state.data["selected_option"]
    
    # Save application with 'Pending Review' status
    application_data = {
        **state.data,
        "documents": documents,
        "credit_score": credit_score,
        "pre_limit": pre_limit,
        "status": "Pending Review",  # Initial status
        "admin_comment": ""
    }
    
    app_id = save_application(application_data)
    
    # Return pending status (no auto-approval/rejection)
    return {
        "step": "complete",
        "status": "Pending Review",
        "application_id": app_id,
        "application_data": {
            "name": state.data["name"],
            "loan_amount": state.data["loan_amount"],
            "emi": selected_option["emi"],
            "tenure": selected_option["tenure_months"],
            "interest_rate": selected_option["interest_rate"]
        }
    }
