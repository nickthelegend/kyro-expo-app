from fastapi import APIRouter
from supabase import create_client
import os
from datetime import datetime, timedelta
from dotenv import load_dotenv

load_dotenv()

seed_router = APIRouter(prefix="/api/seed")

SUPABASE_URL = os.getenv('SUPABASE_URL', 'https://phidvdsfmtetcsqwmfnv.supabase.co')
SUPABASE_KEY = os.getenv('SUPABASE_KEY', 'sb_publishable_3txPu7Wjj_vlawCZEUyV8Q_Cg8W7fOA')
supabase = create_client(SUPABASE_URL, SUPABASE_KEY)

# Sample quest data
SAMPLE_QUESTS = [
    {
        "name": "Welcome Quest",
        "description": "Complete your first quest and earn MNT tokens!",
        "reward_type": "token",
        "reward_amount": "5",
        "latitude": 40.7128,
        "longitude": -74.0060,
        "qr_code": "QUEST_WELCOME_001",
        "rarity": "common",
        "expires_at": (datetime.utcnow() + timedelta(days=30)).isoformat(),
        "max_claims": 100,
        "is_active": True,
        "current_claims": 0
    },
    {
        "name": "NFT Hunter",
        "description": "Discover rare locations and mint exclusive NFTs",
        "reward_type": "nft",
        "reward_amount": "1",
        "latitude": 40.7589,
        "longitude": -73.9851,
        "qr_code": "QUEST_NFT_002",
        "rarity": "rare",
        "expires_at": (datetime.utcnow() + timedelta(days=15)).isoformat(),
        "max_claims": 50,
        "is_active": True,
        "current_claims": 5
    },
    {
        "name": "XP Booster",
        "description": "Gain massive XP by visiting this landmark",
        "reward_type": "xp",
        "reward_amount": "100",
        "latitude": 40.6892,
        "longitude": -74.0445,
        "qr_code": "QUEST_XP_003",
        "rarity": "uncommon",
        "expires_at": (datetime.utcnow() + timedelta(days=7)).isoformat(),
        "max_claims": 200,
        "is_active": True,
        "current_claims": 45
    },
    {
        "name": "Token Treasure",
        "description": "Find the hidden treasure and claim 10 MNT",
        "reward_type": "token",
        "reward_amount": "10",
        "latitude": 40.7614,
        "longitude": -73.9776,
        "qr_code": "QUEST_TOKEN_004",
        "rarity": "epic",
        "expires_at": (datetime.utcnow() + timedelta(days=14)).isoformat(),
        "max_claims": 25,
        "is_active": True,
        "current_claims": 12
    },
    {
        "name": "Community Quest",
        "description": "Join the community event and earn rewards",
        "reward_type": "token",
        "reward_amount": "3",
        "latitude": 40.7580,
        "longitude": -73.9855,
        "qr_code": "QUEST_COMMUNITY_005",
        "rarity": "common",
        "expires_at": (datetime.utcnow() + timedelta(days=20)).isoformat(),
        "max_claims": 500,
        "is_active": True,
        "current_claims": 123
    },
    {
        "name": "Explorer's Challenge",
        "description": "Visit 3 different locations to complete this quest",
        "reward_type": "xp",
        "reward_amount": "150",
        "latitude": 40.7484,
        "longitude": -73.9857,
        "qr_code": "QUEST_EXPLORER_006",
        "rarity": "uncommon",
        "expires_at": (datetime.utcnow() + timedelta(days=10)).isoformat(),
        "max_claims": 100,
        "is_active": True,
        "current_claims": 34
    },
    {
        "name": "Legendary Drop",
        "description": "Ultra rare NFT drop - Limited to first 10 claimers!",
        "reward_type": "nft",
        "reward_amount": "1",
        "latitude": 40.7549,
        "longitude": -73.9840,
        "qr_code": "QUEST_LEGENDARY_007",
        "rarity": "legendary",
        "expires_at": (datetime.utcnow() + timedelta(days=3)).isoformat(),
        "max_claims": 10,
        "is_active": True,
        "current_claims": 7
    },
    {
        "name": "Daily Grinder",
        "description": "Complete daily tasks to earn consistent rewards",
        "reward_type": "xp",
        "reward_amount": "50",
        "latitude": 40.7411,
        "longitude": -73.9897,
        "qr_code": "QUEST_DAILY_008",
        "rarity": "common",
        "expires_at": (datetime.utcnow() + timedelta(days=1)).isoformat(),
        "max_claims": 1000,
        "is_active": True,
        "current_claims": 456
    }
]

@seed_router.post("/data")
async def seed_database():
    """Seed the database with sample quest data"""
    try:
        # Clear existing quests (optional - remove in production)
        # supabase.table("quests").delete().neq("id", "").execute()
        
        # Insert sample quests
        created_quests = []
        for quest_data in SAMPLE_QUESTS:
            quest_data['created_at'] = datetime.utcnow().isoformat()
            quest_data['updated_at'] = datetime.utcnow().isoformat()
            
            # Check if quest already exists
            existing = supabase.table("quests").select("*").eq("qr_code", quest_data['qr_code']).execute()
            
            if not existing.data:
                result = supabase.table("quests").insert(quest_data).execute()
                created_quests.append(result.data[0])
        
        return {
            "message": "Database seeded successfully",
            "quests_created": len(created_quests),
            "quests": created_quests
        }
    except Exception as e:
        return {
            "error": str(e),
            "message": "Failed to seed database"
        }

@seed_router.get("/info")
async def get_seed_info():
    """Get information about seed data"""
    return {
        "total_quests": len(SAMPLE_QUESTS),
        "quest_names": [q["name"] for q in SAMPLE_QUESTS]
    }
