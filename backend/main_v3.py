"""
AGENTIC AI LOAN LIFECYCLE SYSTEM - MAIN API
Complete session-based loan processing with document management
"""

from fastapi import FastAPI, HTTPException, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from pydantic import BaseModel
from typing import Optional, Dict
from datetime import datetime
import os
import uuid

app = FastAPI(title="Agentic AI Loan Lifecycle System")

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# MongoDB connection
from pymongo import MongoClient
client = MongoClient("mongodb://localhost:27017/")
db = client["loan_ai"]
applications_collection = db["applications"]

@app.on_event("startup")
def startup_event():
    os.makedirs("uploads", exist_ok=True)

# ==================== REQUEST MODELS ====================

class CreateApplicationRequest(BaseModel):
    user_id: str
    mode: str  # "manual" or "ai"

class SaveStepRequest(BaseModel):
    application_id: str
    step_data: Dict
    step_type: str  # "personal", "financial", "loan"

class UpdateDocumentStatusRequest(BaseModel):
    application_id: str
    document_type: str
    status: str
    admin_comment: Optional[str] = ""

class UpdateApplicationStatusRequest(BaseModel):
    application_id: str
    overall_status: str
    admin_comment: Optional[str] = ""

# ==================== ENDPOINTS ====================

@app.get("/")
def home():
    return {
        "message": "Agentic AI Loan Lifecycle System",
        "version": "3.0",
        "features": ["Session Management", "Document Tracking", "Voice/Chat AI"]
    }

@app.post("/create-application")
def create_application(request: CreateApplicationRequest):
    """
    Create new loan application session
    Initializes application with Draft status
    """
    try:
        application_id = str(uuid.uuid4())
        
        application = {
            "application_id": application_id,
            "user_id": request.user_id,
            "mode": request.mode,
            "personal_details": {},
            "financial_details": {},
            "loan_details": {},
            "documents": {
                "aadhaar": {"file_url": None, "status": "Pending", "admin_comment": ""},
                "pan": {"file_url": None, "status": "Pending", "admin_comment": ""},
                "bank_passbook": {"file_url": None, "status": "Pending", "admin_comment": ""},
                "income_certificate": {"file_url": None, "status": "Pending", "admin_comment": ""}
            },
            "overall_status": "Draft",
            "createdAt": datetime.now().isoformat(),
            "updatedAt": datetime.now().isoformat()
        }
        
        applications_collection.insert_one(application)
        
        return {
            "success": True,
            "application_id": application_id,
            "message": "Application session created"
        }
    except Exception as e:
        return {"success": False, "message": str(e)}

@app.post("/save-step")
def save_step(request: SaveStepRequest):
    """
    Save step data to application session
    Allows editing before final submission
    """
    try:
        field_map = {
            "personal": "personal_details",
            "financial": "financial_details",
            "loan": "loan_details"
        }
        
        field = field_map.get(request.step_type)
        if not field:
            return {"success": False, "message": "Invalid step type"}
        
        result = applications_collection.update_one(
            {"application_id": request.application_id},
            {
                "$set": {
                    field: request.step_data,
                    "updatedAt": datetime.now().isoformat()
                }
            }
        )
        
        if result.modified_count > 0:
            return {"success": True, "message": "Step saved"}
        else:
            return {"success": False, "message": "Application not found"}
    except Exception as e:
        return {"success": False, "message": str(e)}

@app.post("/upload-document")
async def upload_document(
    application_id: str = Form(...),
    document_type: str = Form(...),
    file: UploadFile = File(...)
):
    """
    Upload individual document to application session
    Updates document status to 'Uploaded'
    """
    try:
        os.makedirs("uploads", exist_ok=True)
        
        # Validate file extension
        allowed_extensions = {".pdf", ".jpg", ".jpeg", ".png"}
        file_ext = os.path.splitext(file.filename)[1].lower()
        if file_ext not in allowed_extensions:
            return {"success": False, "message": "Invalid file format"}
        
        # Save file
        filename = f"{application_id}_{document_type}{file_ext}"
        filepath = os.path.join("uploads", filename)
        
        with open(filepath, "wb") as f:
            f.write(await file.read())
        
        # Update application
        result = applications_collection.update_one(
            {"application_id": application_id},
            {
                "$set": {
                    f"documents.{document_type}.file_url": filepath,
                    f"documents.{document_type}.status": "Uploaded",
                    "updatedAt": datetime.now().isoformat()
                }
            }
        )
        
        if result.modified_count > 0:
            return {
                "success": True,
                "message": f"{document_type} uploaded successfully",
                "file_url": filepath
            }
        else:
            return {"success": False, "message": "Application not found"}
    except Exception as e:
        return {"success": False, "message": str(e)}

@app.patch("/update-document-status")
def update_document_status(request: UpdateDocumentStatusRequest):
    """
    Admin updates individual document status
    Used for requesting reupload of specific document
    """
    try:
        result = applications_collection.update_one(
            {"application_id": request.application_id},
            {
                "$set": {
                    f"documents.{request.document_type}.status": request.status,
                    f"documents.{request.document_type}.admin_comment": request.admin_comment,
                    "updatedAt": datetime.now().isoformat()
                }
            }
        )
        
        if result.modified_count > 0:
            return {"success": True, "message": "Document status updated"}
        else:
            return {"success": False, "message": "Application not found"}
    except Exception as e:
        return {"success": False, "message": str(e)}

@app.patch("/update-application-status")
def update_application_status(request: UpdateApplicationStatusRequest):
    """
    Admin updates overall application status
    Triggers workflow transitions
    """
    try:
        result = applications_collection.update_one(
            {"application_id": request.application_id},
            {
                "$set": {
                    "overall_status": request.overall_status,
                    "admin_comment": request.admin_comment,
                    "updatedAt": datetime.now().isoformat()
                }
            }
        )
        
        if result.modified_count > 0:
            return {"success": True, "message": "Application status updated"}
        else:
            return {"success": False, "message": "Application not found"}
    except Exception as e:
        return {"success": False, "message": str(e)}

@app.get("/applications")
def get_applications():
    """
    Get all applications for admin panel
    """
    try:
        apps = list(applications_collection.find({}, {"_id": 0}))
        return {"success": True, "applications": apps}
    except Exception as e:
        return {"success": False, "message": str(e)}

@app.get("/application/{application_id}")
def get_application(application_id: str):
    """
    Get specific application by ID
    Used by both user and admin
    """
    try:
        app = applications_collection.find_one(
            {"application_id": application_id},
            {"_id": 0}
        )
        
        if app:
            return {"success": True, "application": app}
        else:
            return {"success": False, "message": "Application not found"}
    except Exception as e:
        return {"success": False, "message": str(e)}

@app.get("/user-application/{user_id}")
def get_user_application(user_id: str):
    """
    Get user's current application session
    """
    try:
        app = applications_collection.find_one(
            {"user_id": user_id},
            {"_id": 0},
            sort=[("createdAt", -1)]
        )
        
        if app:
            return {"success": True, "application": app}
        else:
            return {"success": False, "message": "No application found"}
    except Exception as e:
        return {"success": False, "message": str(e)}

@app.get("/generate-sanction/{application_id}")
def generate_sanction(application_id: str):
    """
    Generate sanction letter for approved application
    """
    try:
        app = applications_collection.find_one({"application_id": application_id})
        
        if not app:
            return {"success": False, "message": "Application not found"}
        
        if app.get("overall_status") != "Approved":
            return {"success": False, "message": "Application not approved"}
        
        # Generate PDF using reportlab
        from reportlab.lib.pagesizes import letter
        from reportlab.pdfgen import canvas
        from reportlab.lib.units import inch
        
        filename = f"sanction_{application_id}.pdf"
        filepath = os.path.join("uploads", filename)
        
        c = canvas.Canvas(filepath, pagesize=letter)
        width, height = letter
        
        # Header
        c.setFont("Helvetica-Bold", 20)
        c.drawString(1*inch, height - 1*inch, "LOAN SANCTION LETTER")
        
        # Details
        c.setFont("Helvetica", 11)
        y = height - 2*inch
        
        personal = app.get("personal_details", {})
        loan = app.get("loan_details", {})
        
        c.drawString(1*inch, y, f"Name: {personal.get('name', 'N/A')}")
        y -= 0.3*inch
        c.drawString(1*inch, y, f"Loan Amount: ₹{loan.get('amount', 'N/A')}")
        y -= 0.3*inch
        c.drawString(1*inch, y, f"Purpose: {loan.get('purpose', 'N/A')}")
        y -= 0.3*inch
        c.drawString(1*inch, y, f"Reference: {application_id}")
        y -= 0.3*inch
        c.drawString(1*inch, y, f"Date: {datetime.now().strftime('%d-%m-%Y')}")
        
        y -= 0.6*inch
        c.setFont("Helvetica-Bold", 12)
        c.drawString(1*inch, y, "Status: APPROVED")
        
        c.save()
        
        return {
            "success": True,
            "pdf_url": f"/download/{filename}"
        }
    except Exception as e:
        return {"success": False, "message": str(e)}

@app.get("/download/{filename}")
def download_file(filename: str):
    """Download uploaded file or generated PDF"""
    filepath = os.path.join("uploads", filename)
    
    if not os.path.exists(filepath):
        raise HTTPException(status_code=404, detail="File not found")
    
    return FileResponse(filepath, filename=filename)
