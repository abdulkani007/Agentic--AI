"""
AGENTIC AI CONVERSATIONAL LOAN SYSTEM - MAIN API
FastAPI backend with Master-Worker Agent architecture
"""
from dotenv import load_dotenv
import os

# Load environment variables FIRST
load_dotenv()

# Validate environment variables loaded
print("=" * 50)
print("Environment Variables Check:")
print(f"SendGrid Key Loaded: {bool(os.getenv('SENDGRID_API_KEY'))}")
print(f"Sender Email Loaded: {bool(os.getenv('SENDER_EMAIL'))}")
print("=" * 50)

from fastapi import FastAPI, HTTPException, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from database import seed_customers
from agents.master_agent import start_conversation, process_user_input, finalize_application
from agents.document_agent import save_document
import uuid

app = FastAPI(title="Agentic AI Conversational Loan System")

# Enable CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Seed database on startup
@app.on_event("startup")
def startup_event():
    seed_customers()
    os.makedirs("uploads", exist_ok=True)

# Mount static files for uploads
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

# Request models
class StartChatRequest(BaseModel):
    pass

class NextStepRequest(BaseModel):
    session_id: str
    user_input: str

class SelectOptionRequest(BaseModel):
    session_id: str
    option_id: int

@app.get("/")
def home():
    return {
        "message": "Agentic AI Conversational Loan System",
        "version": "2.0",
        "architecture": "Master-Worker Agent Pattern with Conversational Flow"
    }

@app.post("/start-chat")
def start_chat():
    """
    Initialize a new conversation session
    Master Agent creates a new conversation state
    """
    session_id = str(uuid.uuid4())
    response = start_conversation(session_id)
    return response

@app.post("/next-step")
def next_step(request: NextStepRequest):
    """
    Process user input and move to next step
    Master Agent orchestrates the flow and calls appropriate Worker Agents
    """
    try:
        response = process_user_input(request.session_id, request.user_input)
        return response
    except Exception as e:
        print(f"Error in next_step: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/select-option")
def select_option(request: SelectOptionRequest):
    """
    Handle loan option selection
    Master Agent transitions from show_options to select_option step
    """
    try:
        response = process_user_input(request.session_id, str(request.option_id))
        return response
    except Exception as e:
        print(f"Error in select_option: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/upload-documents")
async def upload_documents(
    application_id: str = Form(None),
    session_id: str = Form(None),
    user_id: str = Form(None),
    aadhaar: UploadFile = File(...),
    pan: UploadFile = File(...),
    passbook: UploadFile = File(...),
    income: UploadFile = File(...)
):
    """
    Handle document uploads
    Saves files and returns paths in format: /uploads/filename.ext
    """
    try:
        os.makedirs("uploads", exist_ok=True)
        
        identifier = application_id or session_id
        
        if not identifier:
            return {
                "success": False,
                "message": "Missing application_id or session_id"
            }
        
        allowed_extensions = [".pdf", ".jpg", ".jpeg", ".png"]
        documents = {}
        
        for doc_type, file in [("aadhaar", aadhaar), ("pan", pan), ("passbook", passbook), ("income", income)]:
            file_ext = os.path.splitext(file.filename)[1].lower()
            if file_ext not in allowed_extensions:
                return {
                    "success": False,
                    "message": f"Invalid file format for {doc_type}. Allowed: PDF, JPG, PNG"
                }
            
            unique_filename = f"{uuid.uuid4()}{file_ext}"
            filepath = os.path.join("uploads", unique_filename)
            
            with open(filepath, "wb") as f:
                content = await file.read()
                f.write(content)
            
            documents[doc_type] = f"/uploads/{unique_filename}"
        
        if application_id:
            return {
                "success": True,
                "message": "Documents uploaded successfully",
                "documents": documents
            }
        
        if session_id:
            result = finalize_application(session_id, documents)
            return {
                "success": True,
                "message": "Documents uploaded successfully",
                "result": result
            }
        
    except Exception as e:
        print(f"Upload error: {str(e)}")
        import traceback
        traceback.print_exc()
        return {
            "success": False,
            "message": str(e)
        }

@app.post("/upload-documents-web")
async def upload_documents_web(
    user_id: str = Form(...),
    aadhaar: UploadFile = File(...),
    pan: UploadFile = File(...),
    bank: UploadFile = File(...),
    income: UploadFile = File(...)
):
    """
    Handle document uploads (Web App flow)
    Allows resubmission if status is RESUBMIT_REQUIRED
    """
    try:
        from database import applications_collection, get_application_by_user
        from datetime import datetime
        
        application = get_application_by_user(user_id)
        
        if not application:
            return {
                "success": False,
                "message": "Application not found"
            }
        
        current_status = application.get("status", "")
        
        if current_status in ["Approved", "Rejected"]:
            return {
                "success": False,
                "message": "Application already finalized. Cannot resubmit."
            }
        
        os.makedirs("uploads", exist_ok=True)
        
        allowed_extensions = [".pdf", ".jpg", ".jpeg", ".png"]
        documents = {}
        
        for doc_type, file in [("aadhaar", aadhaar), ("pan", pan), ("bank", bank), ("income", income)]:
            file_ext = os.path.splitext(file.filename)[1].lower()
            if file_ext not in allowed_extensions:
                return {
                    "success": False,
                    "message": f"Invalid file format for {doc_type}. Allowed: PDF, JPG, PNG"
                }
            
            unique_filename = f"{uuid.uuid4()}{file_ext}"
            filepath = os.path.join("uploads", unique_filename)
            
            with open(filepath, "wb") as f:
                content = await file.read()
                f.write(content)
            
            documents[doc_type] = f"/uploads/{unique_filename}"
        
        is_resubmit = current_status == "Reupload Required"
        new_status = "Pending Review"
        
        update_data = {
            "documents": documents,
            "status": new_status,
            "updatedAt": datetime.now().isoformat()
        }
        
        if is_resubmit:
            update_data["resubmitted_at"] = datetime.now().isoformat()
        
        applications_collection.update_one(
            {"user_id": user_id},
            {"$set": update_data}
        )
        
        if is_resubmit:
            try:
                from email_service import send_resubmit_confirmation_email
                send_resubmit_confirmation_email(
                    name=application.get("name", "User"),
                    email=application.get("email"),
                    application_id=application.get("application_id")
                )
            except Exception as email_error:
                print(f"Email notification failed: {str(email_error)}")
        
        return {
            "success": True,
            "message": "Application resubmitted successfully" if is_resubmit else "Documents uploaded successfully",
            "documents": documents,
            "result": {
                "status": new_status,
                "application_id": application.get("application_id"),
                "application_data": {
                    "name": application.get("name", "User"),
                    "loan_amount": application.get("loan_amount", 0)
                }
            }
        }
        
    except Exception as e:
        print(f"Upload error (web): {str(e)}")
        import traceback
        traceback.print_exc()
        return {
            "success": False,
            "message": str(e)
        }

@app.get("/download/{filename}")
def download_pdf(filename: str):
    """Download sanction letter PDF"""
    filepath = os.path.join("uploads", filename)
    
    if not os.path.exists(filepath):
        raise HTTPException(status_code=404, detail="File not found")
    
    return FileResponse(
        filepath,
        media_type="application/pdf",
        filename=filename
    )

@app.get("/generate-sanction/{application_id}")
def generate_sanction(application_id: str):
    """
    Generate sanction letter for approved application
    Fetches real application data from MongoDB
    """
    try:
        from agents.sanction_generator import generate_sanction_letter
        from database import get_application_by_id
        
        # Fetch application from MongoDB
        application = get_application_by_id(application_id)
        
        if not application:
            return {
                "success": False,
                "message": "Application not found"
            }
        
        # Check if application is approved
        if application.get("status") != "Approved":
            return {
                "success": False,
                "message": "Application is not approved yet"
            }
        
        # Extract selected option and calculate total_payable if missing
        selected_option = application.get("selected_option", {})
        if "total_payable" not in selected_option:
            emi = selected_option.get("emi", 0)
            tenure = selected_option.get("tenure_months", 0)
            selected_option["total_payable"] = emi * tenure
        
        # Extract application data for sanction letter
        application_data = {
            "name": application.get("name", "N/A"),
            "dob": application.get("dob", "N/A"),
            "phone": application.get("phone", "N/A"),
            "email": application.get("email", "N/A"),
            "loan_amount": application.get("loan_amount", 0),
            "loan_purpose": application.get("loan_purpose", "N/A"),
            "selected_option": selected_option
        }
        
        # Generate PDF
        filename = generate_sanction_letter(application_data, application_id)
        
        return {
            "success": True,
            "pdf_url": f"/download/{filename}"
        }
        
    except Exception as e:
        print(f"Generate sanction error: {str(e)}")
        import traceback
        traceback.print_exc()
        return {
            "success": False,
            "message": str(e)
        }

@app.get("/applications")
def get_applications():
    """
    Get active loan applications for admin panel (non-deleted only)
    Returns list of applications from MongoDB
    """
    try:
        from database import applications_collection
        apps = list(applications_collection.find({"is_deleted": {"$ne": True}}, {"_id": 0}))
        return {"success": True, "applications": apps}
    except Exception as e:
        return {"success": False, "message": str(e)}

@app.get("/applications/history")
def get_applications_history():
    """
    Get deleted applications history for admin panel
    Returns list of soft-deleted applications sorted by deleted_at descending
    """
    try:
        from database import applications_collection
        apps = list(applications_collection.find(
            {"is_deleted": True}, 
            {"_id": 0}
        ).sort("deleted_at", -1))
        return {"success": True, "applications": apps}
    except Exception as e:
        return {"success": False, "message": str(e)}

class RemoveApplicationRequest(BaseModel):
    application_id: str

@app.patch("/applications/remove")
def remove_application(request: RemoveApplicationRequest):
    """
    Soft delete application (set is_deleted = true)
    """
    try:
        from database import applications_collection
        from datetime import datetime
        
        result = applications_collection.update_one(
            {"application_id": request.application_id},
            {
                "$set": {
                    "is_deleted": True,
                    "deleted_at": datetime.now().isoformat()
                }
            }
        )
        
        if result.modified_count > 0:
            return {"success": True, "message": "Application removed successfully"}
        else:
            return {"success": False, "message": "Application not found"}
    except Exception as e:
        return {"success": False, "message": str(e)}

@app.patch("/applications/restore")
def restore_application(request: RemoveApplicationRequest):
    """
    Restore soft-deleted application (set is_deleted = false)
    """
    try:
        from database import applications_collection
        
        result = applications_collection.update_one(
            {"application_id": request.application_id},
            {
                "$set": {
                    "is_deleted": False,
                    "deleted_at": None
                }
            }
        )
        
        if result.modified_count > 0:
            return {"success": True, "message": "Application restored successfully"}
        else:
            return {"success": False, "message": "Application not found"}
    except Exception as e:
        return {"success": False, "message": str(e)}

class SaveApplicationRequest(BaseModel):
    user_id: str
    name: str
    category: str = ""
    city: str = ""
    state: str = ""
    place: str = ""
    pincode: str = ""
    occupation: str = ""
    dob: str = ""
    phone: str
    email: str
    loan_purpose: str
    loan_amount: int
    monthly_income: int
    employment_type: str
    selected_option: dict
    status: str = "Draft"
    documents: dict = {}
    admin_comment: str = ""

@app.post("/save-application")
def save_application_endpoint(request: SaveApplicationRequest):
    """
    Save loan application (Web App flow)
    Creates application with Draft status
    """
    try:
        from database import applications_collection
        from datetime import datetime
        import uuid
        
        application_data = request.dict()
        application_data["application_id"] = str(uuid.uuid4())
        application_data["created_at"] = datetime.now().isoformat()
        application_data["updatedAt"] = datetime.now().isoformat()
        application_data["is_deleted"] = False
        application_data["deleted_at"] = None
        
        result = applications_collection.insert_one(application_data)
        
        return {
            "success": True,
            "message": "Application saved successfully",
            "application_id": application_data["application_id"]
        }
    except Exception as e:
        print(f"Save application error: {str(e)}")
        import traceback
        traceback.print_exc()
        return {"success": False, "message": str(e)}

class UpdateApplicationRequest(BaseModel):
    application_id: str
    documents: dict = None
    status: str = None

@app.post("/update-application")
def update_application_endpoint(request: UpdateApplicationRequest):
    """
    Update application documents and status
    Used after document upload to update application
    """
    try:
        from database import applications_collection
        from datetime import datetime
        
        update_data = {"updatedAt": datetime.now().isoformat()}
        
        if request.documents is not None:
            update_data["documents"] = request.documents
        
        if request.status is not None:
            update_data["status"] = request.status
        
        result = applications_collection.update_one(
            {"application_id": request.application_id},
            {"$set": update_data}
        )
        
        if result.modified_count > 0:
            return {
                "success": True,
                "message": "Application updated successfully"
            }
        else:
            return {"success": False, "message": "Application not found"}
    except Exception as e:
        print(f"Update application error: {str(e)}")
        return {"success": False, "message": str(e)}

class SubmitApplicationRequest(BaseModel):
    application_id: str

@app.post("/submit-application")
def submit_application_endpoint(request: SubmitApplicationRequest):
    """
    Submit application for final processing
    Validates documents are uploaded and updates status to Submitted
    """
    try:
        from database import applications_collection, get_application_by_id
        from datetime import datetime
        
        # Get application
        application = get_application_by_id(request.application_id)
        
        if not application:
            return {"success": False, "message": "Application not found"}
        
        # Check if documents are uploaded
        documents = application.get("documents", {})
        if not documents or len(documents) == 0:
            return {
                "success": False,
                "message": "Incomplete Application: Please upload all required documents"
            }
        
        # Check if status is Documents Uploaded
        current_status = application.get("status", "")
        if current_status != "Documents Uploaded":
            return {
                "success": False,
                "message": f"Cannot submit. Current status: {current_status}"
            }
        
        # Update status to Submitted
        result = applications_collection.update_one(
            {"application_id": request.application_id},
            {
                "$set": {
                    "status": "Submitted",
                    "submitted_at": datetime.now().isoformat(),
                    "updatedAt": datetime.now().isoformat()
                }
            }
        )
        
        if result.modified_count > 0:
            # Get updated application
            updated_app = get_application_by_id(request.application_id)
            
            return {
                "success": True,
                "message": "Application submitted successfully",
                "result": {
                    "status": "Submitted",
                    "application_id": request.application_id,
                    "application_data": {
                        "name": updated_app.get("name", "User"),
                        "loan_amount": updated_app.get("loan_amount", 0)
                    }
                }
            }
        else:
            return {"success": False, "message": "Failed to update application"}
    except Exception as e:
        print(f"Submit application error: {str(e)}")
        import traceback
        traceback.print_exc()
        return {"success": False, "message": str(e)}

class UpdateStatusRequest(BaseModel):
    application_id: str
    status: str
    admin_comment: str = ""
    resubmit_reason: str = ""

@app.patch("/update-status")
def update_status(request: UpdateStatusRequest):
    """
    Update application status by admin (PATCH method)
    Handles: Approve, Reject, Request Reupload
    Sends email notification automatically to user's login email
    """
    try:
        from database import applications_collection, get_application_by_id
        from datetime import datetime
        from email_service import send_approval_email, send_rejection_email, send_resubmit_request_email
        
        # Get application before update to fetch user details
        application = get_application_by_id(request.application_id)
        
        if not application:
            return {"success": False, "message": "Application not found"}
        
        # Prepare update data
        update_data = {
            "status": request.status,
            "admin_comment": request.admin_comment,
            "updatedAt": datetime.now().isoformat()
        }
        
        # Add resubmit-specific fields
        if request.status == "Reupload Required":
            update_data["resubmit_reason"] = request.resubmit_reason or request.admin_comment
            update_data["resubmit_requested_at"] = datetime.now().isoformat()
        
        # Update status in database
        result = applications_collection.update_one(
            {"application_id": request.application_id},
            {"$set": update_data}
        )
        
        if result.modified_count > 0:
            # Send email notification automatically (non-blocking)
            try:
                user_email = application.get("email")
                user_name = application.get("name", "User")
                
                if user_email:
                    if request.status.lower() == "approved":
                        # Extract loan details
                        loan_amount = application.get("loan_amount", 0)
                        selected_option = application.get("selected_option", {})
                        emi = selected_option.get("emi", 0)
                        tenure = selected_option.get("tenure_months", 0)
                        
                        send_approval_email(
                            name=user_name,
                            email=user_email,
                            loan_amount=loan_amount,
                            emi=emi,
                            tenure=tenure
                        )
                    
                    elif request.status.lower() == "rejected":
                        send_rejection_email(
                            name=user_name,
                            email=user_email
                        )
                    
                    elif request.status == "Reupload Required":
                        send_resubmit_request_email(
                            name=user_name,
                            email=user_email,
                            reason=request.resubmit_reason or request.admin_comment
                        )
            except Exception as email_error:
                # Log email error but don't fail the status update
                print(f"Email notification failed: {str(email_error)}")
            
            return {"success": True, "message": "Status updated successfully"}
        else:
            return {"success": False, "message": "Application not found"}
    except Exception as e:
        return {"success": False, "message": str(e)}

@app.get("/application/{user_id}")
def get_application_by_user_id(user_id: str):
    """
    Get latest application by user_id
    Used by user status page to fetch fresh data
    """
    try:
        from database import get_application_by_user
        
        application = get_application_by_user(user_id)
        
        if application:
            return {
                "success": True,
                "application": application
            }
        else:
            return {
                "success": False,
                "message": "No application found for this user"
            }
    except Exception as e:
        print(f"Get application error: {str(e)}")
        import traceback
        traceback.print_exc()
        return {"success": False, "message": str(e)}

@app.get("/user-applications/{user_id}")
def get_user_applications(user_id: str):
    """
    Get all applications by user_id (non-deleted only)
    Used by My Loans page to display all user's loan applications
    """
    try:
        from database import applications_collection
        
        apps = list(applications_collection.find(
            {"user_id": user_id, "is_deleted": {"$ne": True}},
            {"_id": 0}
        ).sort("created_at", -1))
        
        return {
            "success": True,
            "applications": apps
        }
    except Exception as e:
        print(f"Get user applications error: {str(e)}")
        import traceback
        traceback.print_exc()
        return {"success": False, "message": str(e), "applications": []}
