from fastapi import APIRouter, HTTPException, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel
from typing import Optional
from services.database_service import DatabaseService
from auth import create_token, verify_token, hash_password, verify_password
import uuid
from datetime import datetime

router = APIRouter()
db = DatabaseService()
security = HTTPBearer(auto_error=False)


class RegisterRequest(BaseModel):
    name: str
    phone: str
    location: str
    craft_category: str
    experience: str
    language: str = "hi"


class LoginRequest(BaseModel):
    phone: str


class VerifyOtpRequest(BaseModel):
    phone: str
    otp: str


def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    if not credentials:
        raise HTTPException(status_code=401, detail="Not authenticated")
    payload = verify_token(credentials.credentials)
    if not payload:
        raise HTTPException(status_code=401, detail="Invalid token")
    return payload


@router.post("/register")
async def register(request: RegisterRequest):
    try:
        existing = db.get_user_by_phone(request.phone)
        if existing:
            token = create_token({"sub": existing["id"], "phone": existing["phone"]})
            return {
                "success": True,
                "token": token,
                "user": existing,
                "message": "User already exists, logged in"
            }

        user_data = {
            "id": str(uuid.uuid4()),
            "name": request.name,
            "phone": request.phone,
            "location": request.location,
            "language": request.language,
            "created_at": datetime.utcnow().isoformat(),
            "updated_at": datetime.utcnow().isoformat(),
        }

        result = db.create_user(user_data)
        token = create_token({"sub": result["id"], "phone": result["phone"]})

        return {
            "success": True,
            "token": token,
            "user": result,
            "message": "Registration successful"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/login")
async def login(request: LoginRequest):
    try:
        user = db.get_user_by_phone(request.phone)
        if not user:
            raise HTTPException(status_code=404, detail="User not found. Please register first.")

        token = create_token({"sub": user["id"], "phone": user["phone"]})
        return {
            "success": True,
            "token": token,
            "user": user
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/me")
async def get_me(user=Depends(get_current_user)):
    try:
        user_data = db.get_user(user["sub"])
        if not user_data:
            raise HTTPException(status_code=404, detail="User not found")
        return {"success": True, "user": user_data}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
