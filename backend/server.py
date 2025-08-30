from fastapi import FastAPI, APIRouter, HTTPException, UploadFile, File, Form, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timedelta
import hashlib
import jwt
import base64
from enum import Enum

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI(title="Community Mangrove Watch API", version="1.0.0")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# JWT Configuration
JWT_SECRET = "mangrove_watch_secret_key_2024"
JWT_ALGORITHM = "HS256"
security = HTTPBearer()

# Enums
class IncidentType(str, Enum):
    ILLEGAL_CUTTING = "illegal_cutting"
    POLLUTION = "pollution"
    LAND_RECLAMATION = "land_reclamation"
    DUMPING = "dumping"
    OTHER = "other"

class IncidentSeverity(str, Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    CRITICAL = "critical"

class IncidentStatus(str, Enum):
    PENDING = "pending"
    VERIFIED = "verified"
    INVESTIGATING = "investigating"
    RESOLVED = "resolved"

class UserRole(str, Enum):
    CITIZEN = "citizen"
    AUTHORITY = "authority"
    ADMIN = "admin"

# Models
class User(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    username: str
    email: str
    password_hash: str
    role: UserRole = UserRole.CITIZEN
    points: int = 0
    badges: List[str] = Field(default_factory=list)
    profile_image: Optional[str] = None
    location: Optional[str] = None
    reports_count: int = 0
    trees_protected: int = 0
    area_monitored: float = 0.0
    created_at: datetime = Field(default_factory=datetime.utcnow)
    last_active: datetime = Field(default_factory=datetime.utcnow)

class UserCreate(BaseModel):
    username: str
    email: str
    password: str
    role: UserRole = UserRole.CITIZEN
    location: Optional[str] = None

class UserLogin(BaseModel):
    email: str
    password: str

class Incident(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    type: IncidentType
    severity: IncidentSeverity
    status: IncidentStatus = IncidentStatus.PENDING
    title: str
    description: str
    location_lat: float
    location_lng: float
    location_name: Optional[str] = None
    images: List[str] = Field(default_factory=list)
    reported_at: datetime = Field(default_factory=datetime.utcnow)
    verified_at: Optional[datetime] = None
    verified_by: Optional[str] = None
    tags: List[str] = Field(default_factory=list)
    impact_area: Optional[float] = None
    trees_affected: Optional[int] = None

class IncidentCreate(BaseModel):
    type: IncidentType
    severity: IncidentSeverity
    title: str
    description: str
    location_lat: float
    location_lng: float
    location_name: Optional[str] = None
    tags: List[str] = Field(default_factory=list)
    impact_area: Optional[float] = None
    trees_affected: Optional[int] = None

class Badge(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    description: str
    icon: str
    requirement: int
    category: str

class LeaderboardEntry(BaseModel):
    user_id: str
    username: str
    points: int
    reports_count: int
    badges_count: int
    rank: int

# Utility Functions
def hash_password(password: str) -> str:
    return hashlib.sha256(password.encode()).hexdigest()

def verify_password(password: str, hashed: str) -> bool:
    return hash_password(password) == hashed

def create_jwt_token(user_id: str, email: str) -> str:
    payload = {
        "user_id": user_id,
        "email": email,
        "exp": datetime.utcnow() + timedelta(days=7)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)) -> str:
    try:
        payload = jwt.decode(credentials.credentials, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        return payload["user_id"]
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.JWTError:
        raise HTTPException(status_code=401, detail="Invalid token")

async def award_points_and_badges(user_id: str, incident_type: IncidentType, severity: IncidentSeverity):
    # Points based on incident type and severity
    points_map = {
        IncidentSeverity.LOW: 10,
        IncidentSeverity.MEDIUM: 20,
        IncidentSeverity.HIGH: 35,
        IncidentSeverity.CRITICAL: 50
    }
    
    points = points_map[severity]
    
    # Bonus points for specific incident types
    if incident_type in [IncidentType.ILLEGAL_CUTTING, IncidentType.LAND_RECLAMATION]:
        points += 10
    
    # Update user points and stats
    user = await db.users.find_one({"id": user_id}, {"_id": 0})
    if user:
        new_points = user["points"] + points
        new_reports = user["reports_count"] + 1
        
        # Calculate environmental impact
        trees_saved = 5 if severity in [IncidentSeverity.HIGH, IncidentSeverity.CRITICAL] else 2
        area_monitored = 0.1 if severity == IncidentSeverity.CRITICAL else 0.05
        
        # Award badges
        badges = user.get("badges", [])
        
        # First Report Badge
        if new_reports == 1 and "first_reporter" not in badges:
            badges.append("first_reporter")
        
        # Reporter Badges
        if new_reports >= 5 and "active_guardian" not in badges:
            badges.append("active_guardian")
        if new_reports >= 10 and "environmental_hero" not in badges:
            badges.append("environmental_hero")
        if new_reports >= 25 and "mangrove_protector" not in badges:
            badges.append("mangrove_protector")
        
        # Points Badges
        if new_points >= 100 and "century_reporter" not in badges:
            badges.append("century_reporter")
        if new_points >= 500 and "conservation_champion" not in badges:
            badges.append("conservation_champion")
        
        await db.users.update_one(
            {"id": user_id},
            {
                "$set": {
                    "points": new_points,
                    "reports_count": new_reports,
                    "badges": badges,
                    "trees_protected": user.get("trees_protected", 0) + trees_saved,
                    "area_monitored": user.get("area_monitored", 0) + area_monitored,
                    "last_active": datetime.utcnow()
                }
            }
        )

# Authentication Routes
@api_router.post("/auth/register")
async def register_user(user_data: UserCreate):
    # Check if user exists
    existing_user = await db.users.find_one({"email": user_data.email}, {"_id": 0})
    if existing_user:
        raise HTTPException(status_code=400, detail="User already exists")
    
    # Create user
    user = User(
        username=user_data.username,
        email=user_data.email,
        password_hash=hash_password(user_data.password),
        role=user_data.role,
        location=user_data.location
    )
    
    await db.users.insert_one(user.dict())
    
    # Create JWT token
    token = create_jwt_token(user.id, user.email)
    
    return {
        "message": "User registered successfully",
        "token": token,
        "user": {
            "id": user.id,
            "username": user.username,
            "email": user.email,
            "role": user.role,
            "points": user.points
        }
    }

@api_router.post("/auth/login")
async def login_user(login_data: UserLogin):
    user = await db.users.find_one({"email": login_data.email}, {"_id": 0})
    if not user or not verify_password(login_data.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    # Update last active
    await db.users.update_one(
        {"email": login_data.email},
        {"$set": {"last_active": datetime.utcnow()}}
    )
    
    token = create_jwt_token(user["id"], user["email"])
    
    return {
        "token": token,
        "user": {
            "id": user["id"],
            "username": user["username"],
            "email": user["email"],
            "role": user["role"],
            "points": user["points"],
            "badges": user.get("badges", [])
        }
    }

# User Profile Routes
@api_router.get("/user/profile")
async def get_user_profile(current_user_id: str = Depends(get_current_user)):
    user = await db.users.find_one({"id": current_user_id}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Get user's recent incidents
    recent_incidents = await db.incidents.find(
        {"user_id": current_user_id}, {"_id": 0}
    ).sort("reported_at", -1).limit(5).to_list(5)
    
    return {
        "user": {
            "id": user["id"],
            "username": user["username"],
            "email": user["email"],
            "role": user["role"],
            "points": user["points"],
            "badges": user.get("badges", []),
            "reports_count": user.get("reports_count", 0),
            "trees_protected": user.get("trees_protected", 0),
            "area_monitored": user.get("area_monitored", 0),
            "location": user.get("location"),
            "created_at": user["created_at"],
            "last_active": user["last_active"]
        },
        "recent_incidents": recent_incidents
    }

@api_router.put("/user/profile")
async def update_user_profile(
    username: Optional[str] = None,
    location: Optional[str] = None,
    current_user_id: str = Depends(get_current_user)
):
    update_data = {}
    if username:
        update_data["username"] = username
    if location:
        update_data["location"] = location
    
    if update_data:
        await db.users.update_one(
            {"id": current_user_id},
            {"$set": update_data}
        )
    
    return {"message": "Profile updated successfully"}

# Incident Routes
@api_router.post("/incidents")
async def create_incident(
    incident_data: IncidentCreate,
    current_user_id: str = Depends(get_current_user)
):
    incident = Incident(
        user_id=current_user_id,
        **incident_data.dict()
    )
    
    await db.incidents.insert_one(incident.dict())
    
    # Award points and badges
    await award_points_and_badges(current_user_id, incident_data.type, incident_data.severity)
    
    return {"message": "Incident reported successfully", "incident_id": incident.id}

@api_router.post("/incidents/{incident_id}/upload-image")
async def upload_incident_image(
    incident_id: str,
    image_data: str = Form(...),
    current_user_id: str = Depends(get_current_user)
):
    # Find incident
    incident = await db.incidents.find_one({"id": incident_id, "user_id": current_user_id}, {"_id": 0})
    if not incident:
        raise HTTPException(status_code=404, detail="Incident not found")
    
    # Add image to incident
    images = incident.get("images", [])
    images.append(image_data)
    
    await db.incidents.update_one(
        {"id": incident_id},
        {"$set": {"images": images}}
    )
    
    return {"message": "Image uploaded successfully"}

@api_router.get("/incidents")
async def get_incidents(
    page: int = 1,
    limit: int = 20,
    status: Optional[IncidentStatus] = None,
    type: Optional[IncidentType] = None
):
    skip = (page - 1) * limit
    query = {}
    
    if status:
        query["status"] = status
    if type:
        query["type"] = type
    
    incidents = await db.incidents.find(query, {"_id": 0}).sort("reported_at", -1).skip(skip).limit(limit).to_list(limit)
    total = await db.incidents.count_documents(query)
    
    # Get user information for each incident
    for incident in incidents:
        user = await db.users.find_one({"id": incident["user_id"]}, {"_id": 0})
        incident["reporter"] = user["username"] if user else "Unknown"
    
    return {
        "incidents": incidents,
        "total": total,
        "page": page,
        "pages": (total + limit - 1) // limit
    }

@api_router.get("/incidents/map")
async def get_incidents_for_map():
    incidents = await db.incidents.find({}, {"_id": 0}).to_list(1000)
    
    map_data = []
    for incident in incidents:
        map_data.append({
            "id": incident["id"],
            "lat": incident["location_lat"],
            "lng": incident["location_lng"],
            "type": incident["type"],
            "severity": incident["severity"],
            "status": incident["status"],
            "title": incident["title"],
            "reported_at": incident["reported_at"]
        })
    
    return map_data

# Gamification Routes
@api_router.get("/leaderboard")
async def get_leaderboard(period: str = "all"):
    # Calculate date filter based on period
    date_filter = {}
    if period == "daily":
        date_filter = {"last_active": {"$gte": datetime.utcnow() - timedelta(days=1)}}
    elif period == "weekly":
        date_filter = {"last_active": {"$gte": datetime.utcnow() - timedelta(days=7)}}
    elif period == "monthly":
        date_filter = {"last_active": {"$gte": datetime.utcnow() - timedelta(days=30)}}
    
    users = await db.users.find(date_filter, {"_id": 0}).sort("points", -1).limit(50).to_list(50)
    
    leaderboard = []
    for i, user in enumerate(users):
        leaderboard.append(LeaderboardEntry(
            user_id=user["id"],
            username=user["username"],
            points=user["points"],
            reports_count=user.get("reports_count", 0),
            badges_count=len(user.get("badges", [])),
            rank=i + 1
        ))
    
    return leaderboard

@api_router.get("/badges")
async def get_available_badges():
    badges = [
        {"id": "first_reporter", "name": "First Reporter", "description": "Submitted your first incident report", "icon": "🏆", "requirement": 1, "category": "milestone"},
        {"id": "active_guardian", "name": "Active Guardian", "description": "Submitted 5 incident reports", "icon": "🛡️", "requirement": 5, "category": "reports"},
        {"id": "environmental_hero", "name": "Environmental Hero", "description": "Submitted 10 incident reports", "icon": "🌱", "requirement": 10, "category": "reports"},
        {"id": "mangrove_protector", "name": "Mangrove Protector", "description": "Submitted 25 incident reports", "icon": "🌳", "requirement": 25, "category": "reports"},
        {"id": "century_reporter", "name": "Century Reporter", "description": "Earned 100 points", "icon": "💯", "requirement": 100, "category": "points"},
        {"id": "conservation_champion", "name": "Conservation Champion", "description": "Earned 500 points", "icon": "👑", "requirement": 500, "category": "points"}
    ]
    return badges

# Statistics Routes
@api_router.get("/stats/dashboard")
async def get_dashboard_stats(current_user_id: str = Depends(get_current_user)):
    user = await db.users.find_one({"id": current_user_id}, {"_id": 0})
    
    # Personal stats
    user_stats = {
        "points": user.get("points", 0),
        "reports_count": user.get("reports_count", 0),
        "badges_count": len(user.get("badges", [])),
        "trees_protected": user.get("trees_protected", 0),
        "area_monitored": user.get("area_monitored", 0)
    }
    
    # Global stats
    total_users = await db.users.count_documents({})
    total_incidents = await db.incidents.count_documents({})
    verified_incidents = await db.incidents.count_documents({"status": "verified"})
    
    # Recent activity
    recent_incidents = await db.incidents.find({}, {"_id": 0}).sort("reported_at", -1).limit(5).to_list(5)
    
    global_stats = {
        "total_users": total_users,
        "total_incidents": total_incidents,
        "verified_incidents": verified_incidents,
        "protection_rate": (verified_incidents / total_incidents * 100) if total_incidents > 0 else 0
    }
    
    return {
        "user_stats": user_stats,
        "global_stats": global_stats,
        "recent_activity": recent_incidents
    }

@api_router.get("/stats/authority")
async def get_authority_stats():
    # Incident statistics
    total_incidents = await db.incidents.count_documents({})
    pending_incidents = await db.incidents.count_documents({"status": "pending"})
    verified_incidents = await db.incidents.count_documents({"status": "verified"})
    resolved_incidents = await db.incidents.count_documents({"status": "resolved"})
    
    # Incident types distribution
    incident_types = {}
    for incident_type in IncidentType:
        count = await db.incidents.count_documents({"type": incident_type})
        incident_types[incident_type.value] = count
    
    # Severity distribution
    severity_dist = {}
    for severity in IncidentSeverity:
        count = await db.incidents.count_documents({"severity": severity})
        severity_dist[severity.value] = count
    
    # Monthly trends
    monthly_incidents = []
    for i in range(12):
        start_date = datetime.utcnow().replace(day=1, hour=0, minute=0, second=0, microsecond=0) - timedelta(days=30*i)
        end_date = start_date + timedelta(days=30)
        count = await db.incidents.count_documents({
            "reported_at": {"$gte": start_date, "$lt": end_date}
        })
        monthly_incidents.append({"month": start_date.strftime("%B"), "count": count})
    
    # Active users
    active_users = await db.users.count_documents({
        "last_active": {"$gte": datetime.utcnow() - timedelta(days=30)}
    })
    
    return {
        "incident_stats": {
            "total": total_incidents,
            "pending": pending_incidents,
            "verified": verified_incidents,
            "resolved": resolved_incidents
        },
        "incident_types": incident_types,
        "severity_distribution": severity_dist,
        "monthly_trends": monthly_incidents[:6],  # Last 6 months
        "active_users": active_users,
        "response_rate": (resolved_incidents / total_incidents * 100) if total_incidents > 0 else 0
    }

# Authority Routes
@api_router.put("/incidents/{incident_id}/verify")
async def verify_incident(
    incident_id: str,
    verified: bool = True,
    current_user_id: str = Depends(get_current_user)
):
    # Check if user is authority
    user = await db.users.find_one({"id": current_user_id}, {"_id": 0})
    if user["role"] not in ["authority", "admin"]:
        raise HTTPException(status_code=403, detail="Insufficient permissions")
    
    status = "verified" if verified else "pending"
    update_data = {
        "status": status,
        "verified_by": current_user_id,
        "verified_at": datetime.utcnow()
    }
    
    await db.incidents.update_one(
        {"id": incident_id},
        {"$set": update_data}
    )
    
    return {"message": f"Incident {'verified' if verified else 'marked as pending'}"}

# Basic Routes
@api_router.get("/")
async def root():
    return {"message": "Community Mangrove Watch API is running", "version": "1.0.0"}

@api_router.get("/health")
async def health_check():
    return {"status": "healthy", "timestamp": datetime.utcnow()}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()