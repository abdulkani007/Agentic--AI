from pymongo import MongoClient
from datetime import datetime

# MongoDB connection
client = MongoClient("mongodb://localhost:27017/")
db = client["loan_ai"]
customers_collection = db["customers"]
applications_collection = db["applications"]

def seed_customers():
    """Seed database with 10 dummy customers with credit scores"""
    if customers_collection.count_documents({}) > 0:
        return
    
    dummy_customers = [
        {"customer_id": 1001, "name": "Rajesh Kumar", "city": "Mumbai", "credit_score": 750, "pre_limit": 200000, "salary": 50000},
        {"customer_id": 1002, "name": "Priya Sharma", "city": "Delhi", "credit_score": 680, "pre_limit": 150000, "salary": 45000},
        {"customer_id": 1003, "name": "Amit Patel", "city": "Ahmedabad", "credit_score": 820, "pre_limit": 300000, "salary": 80000},
        {"customer_id": 1004, "name": "Sneha Reddy", "city": "Hyderabad", "credit_score": 650, "pre_limit": 100000, "salary": 35000},
        {"customer_id": 1005, "name": "Vikram Singh", "city": "Bangalore", "credit_score": 780, "pre_limit": 250000, "salary": 70000},
        {"customer_id": 1006, "name": "Anita Desai", "city": "Pune", "credit_score": 720, "pre_limit": 180000, "salary": 55000},
        {"customer_id": 1007, "name": "Rahul Verma", "city": "Chennai", "credit_score": 690, "pre_limit": 120000, "salary": 40000},
        {"customer_id": 1008, "name": "Kavita Joshi", "city": "Jaipur", "credit_score": 800, "pre_limit": 280000, "salary": 75000},
        {"customer_id": 1009, "name": "Suresh Nair", "city": "Kochi", "credit_score": 670, "pre_limit": 140000, "salary": 42000},
        {"customer_id": 1010, "name": "Deepa Menon", "city": "Kolkata", "credit_score": 760, "pre_limit": 220000, "salary": 60000}
    ]
    
    customers_collection.insert_many(dummy_customers)
    print("✓ Database seeded with 10 customers")

def save_application(application_data):
    """
    Save loan application to database
    Includes application_id for tracking
    """
    import uuid
    application_data["application_id"] = str(uuid.uuid4())
    application_data["created_at"] = datetime.now()
    result = applications_collection.insert_one(application_data)
    return application_data["application_id"]

def get_customer_by_name(name: str):
    """Find customer by name (mock credit score lookup)"""
    return customers_collection.find_one({"name": {"$regex": name, "$options": "i"}}, {"_id": 0})

def update_application_documents(user_id: str, documents: dict):
    """
    Update application with uploaded documents
    Sets status to 'Pending Review'
    """
    result = applications_collection.update_one(
        {"user_id": user_id, "status": "Draft"},
        {
            "$set": {
                "documents": documents,
                "status": "Pending Review",
                "updatedAt": datetime.now().isoformat()
            }
        }
    )
    return result.modified_count > 0

def get_application_by_user(user_id: str):
    """Get latest application by user_id"""
    return applications_collection.find_one(
        {"user_id": user_id},
        {"_id": 0},
        sort=[("created_at", -1)]
    )

def get_application_by_id(application_id: str):
    """Get application by application_id"""
    return applications_collection.find_one(
        {"application_id": application_id},
        {"_id": 0}
    )
