"""
DOCUMENT COLLECTION AGENT
Role: Handle document uploads and validation
This is a Worker Agent in the Agentic AI architecture
"""

import os
from fastapi import UploadFile

UPLOAD_DIR = "uploads"
ALLOWED_EXTENSIONS = {".pdf", ".jpg", ".jpeg", ".png"}

def save_document(file: UploadFile, customer_id: str, doc_type: str):
    """
    Save uploaded document to local storage
    
    Args:
        file: Uploaded file
        customer_id: Unique customer identifier
        doc_type: Type of document (aadhaar, pan, passbook, income)
    
    Returns:
        File path if successful, None otherwise
    """
    
    # Create uploads directory if not exists
    os.makedirs(UPLOAD_DIR, exist_ok=True)
    
    # Validate file extension
    file_ext = os.path.splitext(file.filename)[1].lower()
    if file_ext not in ALLOWED_EXTENSIONS:
        return None
    
    # Generate filename
    filename = f"{customer_id}_{doc_type}{file_ext}"
    filepath = os.path.join(UPLOAD_DIR, filename)
    
    # Save file
    try:
        with open(filepath, "wb") as f:
            f.write(file.file.read())
        return filepath
    except Exception as e:
        print(f"Error saving file: {e}")
        return None

def validate_documents(documents: dict):
    """
    Validate that all required documents are uploaded
    
    Required: aadhaar, pan, passbook, income
    """
    required_docs = ["aadhaar", "pan", "passbook", "income"]
    missing = [doc for doc in required_docs if doc not in documents or not documents[doc]]
    
    return {
        "valid": len(missing) == 0,
        "missing": missing
    }
