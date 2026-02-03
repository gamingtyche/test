import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
import os
from dotenv import load_dotenv
from pathlib import Path
import bcrypt
import uuid
from datetime import datetime, timezone

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()

async def create_admin():
    # Check if admin already exists
    existing_admin = await db.users.find_one({"email": "admin@odhaneeboutique.com"}, {"_id": 0})
    
    if existing_admin:
        print("Admin user already exists!")
        print(f"Email: admin@odhaneeboutique.com")
        return
    
    admin_user = {
        "id": str(uuid.uuid4()),
        "email": "admin@odhaneeboutique.com",
        "name": "Admin",
        "is_admin": True,
        "password": hash_password("admin123"),
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.users.insert_one(admin_user)
    print("✅ Admin user created successfully!")
    print(f"Email: admin@odhaneeboutique.com")
    print(f"Password: admin123")
    print("\n⚠️ IMPORTANT: Please change the admin password after first login!")
    
    client.close()

if __name__ == "__main__":
    asyncio.run(create_admin())
