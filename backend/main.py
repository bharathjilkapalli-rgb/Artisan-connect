from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from routers import image, voice, pricing, products, ondc, auth, chat
from services.database_service import DatabaseService
import os
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(
    title="ArtisanConnect API",
    description="AI-powered backend for artisan product digitization",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/api/auth", tags=["Authentication"])
app.include_router(image.router, prefix="/api/image", tags=["Image Processing"])
app.include_router(voice.router, prefix="/api/voice", tags=["Voice & Catalog"])
app.include_router(pricing.router, prefix="/api/pricing", tags=["Pricing"])
app.include_router(products.router, prefix="/api/products", tags=["Products"])
app.include_router(ondc.router, tags=["ONDC"])
app.include_router(chat.router, prefix="/api/chat", tags=["Chat"])

db = DatabaseService()

@app.get("/")
async def root():
    return {"message": "ArtisanConnect API is running", "version": "1.0.0"}

@app.get("/health")
async def health_check():
    return {"status": "healthy"}

@app.get("/api/stats/{user_id}")
async def get_user_stats(user_id: str):
    try:
        stats = db.get_order_stats(user_id)
        return {"success": True, **stats}
    except Exception as e:
        return {"success": True, "total_orders": 0, "total_revenue": 0, "total_products": 0}
