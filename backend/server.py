from fastapi import FastAPI, APIRouter, HTTPException, Header
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from supabase import create_client, Client
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional
import uuid
from datetime import datetime, timedelta
import httpx
from seed_data import seed_router

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# Supabase connection
SUPABASE_URL = os.getenv('SUPABASE_URL', 'https://phidvdsfmtetcsqwmfnv.supabase.co')
SUPABASE_KEY = os.getenv('SUPABASE_KEY', 'sb_publishable_3txPu7Wjj_vlawCZEUyV8Q_Cg8W7fOA')
supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)

# Create the main app
app = FastAPI(title="KyraQuest API", version="1.0.0")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# ==================== Models ====================

class User(BaseModel):
    id: Optional[str] = None
    privy_id: str
    wallet_address: Optional[str] = None
    email: Optional[str] = None
    username: Optional[str] = None
    xp: int = 0
    streak_count: int = 0
    trust_level: str = "bronze"
    last_checkin_date: Optional[str] = None

class QuestCreate(BaseModel):
    name: str
    description: Optional[str] = None
    reward_type: str
    reward_amount: str
    latitude: float
    longitude: float
    qr_code: str
    rarity: str = "common"
    expires_at: Optional[str] = None
    max_claims: int = 100

class QuestClaim(BaseModel):
    user_id: str
    quest_id: str
    qr_code: str

class DailyCheckIn(BaseModel):
    user_id: str

class SpinReward(BaseModel):
    user_id: str

# ==================== Routes ====================

@api_router.get("/")
async def root():
    return {"message": "KyraQuest API v1.0.0"}

@api_router.get("/health")
async def health_check():
    return {"status": "healthy", "timestamp": datetime.utcnow().isoformat()}

# ==================== User Routes ====================

@api_router.post("/users")
async def create_user(user: User):
    """Create a new user"""
    try:
        # Check if user already exists
        existing = supabase.table("users").select("*").eq("privy_id", user.privy_id).execute()
        if existing.data and len(existing.data) > 0:
            return {"message": "User already exists", "user": existing.data[0]}
        
        # Create new user
        user_data = user.dict(exclude={'id'})
        user_data['created_at'] = datetime.utcnow().isoformat()
        user_data['updated_at'] = datetime.utcnow().isoformat()
        
        result = supabase.table("users").insert(user_data).execute()
        return {"message": "User created", "user": result.data[0]}
    except Exception as e:
        logger.error(f"Error creating user: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/users/{user_id}")
async def get_user(user_id: str):
    """Get user by ID"""
    try:
        result = supabase.table("users").select("*").eq("id", user_id).execute()
        if not result.data:
            raise HTTPException(status_code=404, detail="User not found")
        return result.data[0]
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error getting user: {e}")
        raise HTTPException(status_code=500, detail=str(e))

# ==================== Quest Routes ====================

@api_router.get("/quests")
async def get_quests(
    latitude: Optional[float] = None,
    longitude: Optional[float] = None,
    radius: Optional[float] = 10.0,  # km
    is_active: bool = True
):
    """Get all active quests, optionally filtered by location"""
    try:
        query = supabase.table("quests").select("*")
        
        if is_active:
            query = query.eq("is_active", True)
        
        # TODO: Add location-based filtering using PostGIS or similar
        # For now, return all quests
        result = query.order("created_at", desc=True).execute()
        return result.data
    except Exception as e:
        logger.error(f"Error getting quests: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/quests/{quest_id}")
async def get_quest(quest_id: str):
    """Get quest by ID"""
    try:
        result = supabase.table("quests").select("*").eq("id", quest_id).execute()
        if not result.data:
            raise HTTPException(status_code=404, detail="Quest not found")
        return result.data[0]
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error getting quest: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.post("/quests")
async def create_quest(quest: QuestCreate):
    """Create a new quest (admin only in production)"""
    try:
        quest_data = quest.dict()
        quest_data['is_active'] = True
        quest_data['current_claims'] = 0
        quest_data['created_at'] = datetime.utcnow().isoformat()
        quest_data['updated_at'] = datetime.utcnow().isoformat()
        
        result = supabase.table("quests").insert(quest_data).execute()
        return {"message": "Quest created", "quest": result.data[0]}
    except Exception as e:
        logger.error(f"Error creating quest: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.post("/quests/verify-qr")
async def verify_qr_code(qr_code: str):
    """Verify a QR code and return quest info"""
    try:
        result = supabase.table("quests").select("*").eq("qr_code", qr_code).eq("is_active", True).execute()
        if not result.data:
            raise HTTPException(status_code=404, detail="Quest not found or inactive")
        
        quest = result.data[0]
        
        # Check if quest is expired
        if quest.get('expires_at'):
            expires_at = datetime.fromisoformat(quest['expires_at'].replace('Z', '+00:00'))
            if expires_at < datetime.utcnow():
                raise HTTPException(status_code=400, detail="Quest has expired")
        
        # Check if max claims reached
        if quest['current_claims'] >= quest['max_claims']:
            raise HTTPException(status_code=400, detail="Quest max claims reached")
        
        return quest
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error verifying QR code: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.post("/quests/claim")
async def claim_quest(claim: QuestClaim):
    """Claim a quest reward"""
    try:
        # Verify QR code
        quest_result = supabase.table("quests").select("*").eq("id", claim.quest_id).eq("qr_code", claim.qr_code).execute()
        if not quest_result.data:
            raise HTTPException(status_code=404, detail="Invalid quest or QR code")
        
        quest = quest_result.data[0]
        
        # Check if user already claimed this quest
        existing_claim = supabase.table("user_quests").select("*").eq("user_id", claim.user_id).eq("quest_id", claim.quest_id).execute()
        if existing_claim.data:
            raise HTTPException(status_code=400, detail="Quest already claimed")
        
        # Create user_quest record
        user_quest_data = {
            "user_id": claim.user_id,
            "quest_id": claim.quest_id,
            "status": "claimed",
            "claimed_at": datetime.utcnow().isoformat(),
            "transaction_hash": f"mock_tx_{uuid.uuid4().hex[:16]}"  # Mock transaction for MVP
        }
        supabase.table("user_quests").insert(user_quest_data).execute()
        
        # Create reward record
        reward_data = {
            "user_id": claim.user_id,
            "quest_id": claim.quest_id,
            "type": quest['reward_type'],
            "name": quest['name'],
            "amount": quest['reward_amount'],
            "claimed_at": datetime.utcnow().isoformat()
        }
        reward_result = supabase.table("rewards").insert(reward_data).execute()
        
        # Update quest claims count
        new_claims = quest['current_claims'] + 1
        supabase.table("quests").update({"current_claims": new_claims}).eq("id", claim.quest_id).execute()
        
        # Update user XP
        user_result = supabase.table("users").select("*").eq("id", claim.user_id).execute()
        if user_result.data:
            user = user_result.data[0]
            new_xp = user['xp'] + 50  # Award 50 XP per quest
            supabase.table("users").update({"xp": new_xp}).eq("id", claim.user_id).execute()
        
        return {
            "message": "Quest claimed successfully",
            "reward": reward_result.data[0],
            "transaction_hash": user_quest_data["transaction_hash"]
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error claiming quest: {e}")
        raise HTTPException(status_code=500, detail=str(e))

# ==================== User Activity Routes ====================

@api_router.post("/users/daily-checkin")
async def daily_checkin(checkin: DailyCheckIn):
    """Record daily check-in"""
    try:
        today = datetime.utcnow().date().isoformat()
        
        # Check if already checked in today
        existing = supabase.table("daily_checkins").select("*").eq("user_id", checkin.user_id).eq("checkin_date", today).execute()
        if existing.data:
            raise HTTPException(status_code=400, detail="Already checked in today")
        
        # Get user's current streak
        user_result = supabase.table("users").select("*").eq("id", checkin.user_id).execute()
        if not user_result.data:
            raise HTTPException(status_code=404, detail="User not found")
        
        user = user_result.data[0]
        new_streak = user['streak_count'] + 1
        
        # Create check-in record
        checkin_data = {
            "user_id": checkin.user_id,
            "checkin_date": today,
            "streak_count": new_streak,
            "reward_xp": 10
        }
        supabase.table("daily_checkins").insert(checkin_data).execute()
        
        # Update user streak and XP
        new_xp = user['xp'] + 10
        supabase.table("users").update({
            "streak_count": new_streak,
            "xp": new_xp,
            "last_checkin_date": today
        }).eq("id", checkin.user_id).execute()
        
        return {
            "message": "Check-in successful",
            "streak": new_streak,
            "xp_earned": 10
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error during check-in: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.post("/users/spin")
async def spin_wheel(spin: SpinReward):
    """Spin the wheel for random reward"""
    try:
        import random
        
        # Random reward generation
        reward_types = ["xp", "token", "nft"]
        reward_type = random.choice(reward_types)
        
        if reward_type == "xp":
            reward_amount = str(random.choice([10, 25, 50, 100]))
        elif reward_type == "token":
            reward_amount = str(random.choice([1, 5, 10]))
        else:  # nft
            reward_amount = "1"
        
        # Create spin record
        spin_data = {
            "user_id": spin.user_id,
            "reward_type": reward_type,
            "reward_amount": reward_amount,
            "spin_date": datetime.utcnow().isoformat()
        }
        supabase.table("spin_rewards").insert(spin_data).execute()
        
        # Create reward
        reward_data = {
            "user_id": spin.user_id,
            "type": reward_type,
            "name": f"Spin Reward - {reward_amount} {reward_type.upper()}",
            "amount": reward_amount,
            "claimed_at": datetime.utcnow().isoformat()
        }
        reward_result = supabase.table("rewards").insert(reward_data).execute()
        
        # Update user XP if XP reward
        if reward_type == "xp":
            user_result = supabase.table("users").select("*").eq("id", spin.user_id).execute()
            if user_result.data:
                user = user_result.data[0]
                new_xp = user['xp'] + int(reward_amount)
                supabase.table("users").update({"xp": new_xp}).eq("id", spin.user_id).execute()
        
        return {
            "message": "Spin successful",
            "reward": reward_result.data[0]
        }
    except Exception as e:
        logger.error(f"Error during spin: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/users/{user_id}/inventory")
async def get_user_inventory(user_id: str):
    """Get user's inventory"""
    try:
        result = supabase.table("rewards").select("*").eq("user_id", user_id).order("claimed_at", desc=True).execute()
        return result.data
    except Exception as e:
        logger.error(f"Error getting inventory: {e}")
        raise HTTPException(status_code=500, detail=str(e))

# Include the router in the main app
app.include_router(api_router)
app.include_router(seed_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)
