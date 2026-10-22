from fastapi import APIRouter, HTTPException, UploadFile, File, Form
from pydantic import BaseModel
from typing import Optional, List
from services.database_service import DatabaseService
from services.storage_service import StorageService
from services.image_service import ImageService
from datetime import datetime
import uuid
import os

router = APIRouter()
db_service = DatabaseService()
storage_service = StorageService()
image_service = ImageService()

UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

class ProductCreate(BaseModel):
    user_id: str
    name: str
    description: Optional[str] = ""
    description_hi: Optional[str] = ""
    category: str
    materials: Optional[List[str]] = []
    suggested_price: Optional[float] = 0
    price_range_min: Optional[float] = 0
    price_range_max: Optional[float] = 0
    seo_keywords: Optional[List[str]] = []

class ProductUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    description_hi: Optional[str] = None
    category: Optional[str] = None
    materials: Optional[List[str]] = None
    suggested_price: Optional[float] = None
    price_range_min: Optional[float] = None
    price_range_max: Optional[float] = None
    seo_keywords: Optional[List[str]] = None
    image_url: Optional[str] = None

@router.post("/")
async def create_product(product: ProductCreate):
    try:
        product_data = product.dict()
        product_data["id"] = str(uuid.uuid4())
        product_data["created_at"] = datetime.utcnow().isoformat()
        product_data["updated_at"] = datetime.utcnow().isoformat()

        result = db_service.create_product(product_data)

        return {
            "success": True,
            "product": result
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/")
async def list_products(user_id: Optional[str] = None, limit: int = 50, offset: int = 0):
    try:
        products = db_service.get_products(user_id=user_id, limit=limit, offset=offset)
        return {
            "success": True,
            "products": products,
            "count": len(products)
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/{product_id}")
async def get_product(product_id: str):
    try:
        product = db_service.get_product(product_id)
        if not product:
            raise HTTPException(status_code=404, detail="Product not found")
        return {
            "success": True,
            "product": product
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.put("/{product_id}")
async def update_product(product_id: str, product: ProductUpdate):
    try:
        existing = db_service.get_product(product_id)
        if not existing:
            raise HTTPException(status_code=404, detail="Product not found")

        update_data = {k: v for k, v in product.dict().items() if v is not None}

        result = db_service.update_product(product_id, update_data)

        return {
            "success": True,
            "product": result
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.delete("/{product_id}")
async def delete_product(product_id: str):
    try:
        existing = db_service.get_product(product_id)
        if not existing:
            raise HTTPException(status_code=404, detail="Product not found")

        db_service.delete_product(product_id)

        return {
            "success": True,
            "message": "Product deleted successfully"
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/{product_id}/upload-image")
async def upload_product_image(product_id: str, file: UploadFile = File(...)):
    try:
        existing = db_service.get_product(product_id)
        if not existing:
            raise HTTPException(status_code=404, detail="Product not found")

        file_id = str(uuid.uuid4())
        file_ext = file.filename.split(".")[-1]
        file_path = os.path.join(UPLOAD_DIR, f"{file_id}.{file_ext}")

        with open(file_path, "wb") as buffer:
            content = await file.read()
            buffer.write(content)

        enhanced_path = os.path.join(UPLOAD_DIR, f"{file_id}_enhanced.png")
        image_service.enhance_image(file_path, enhanced_path)

        upload_result = storage_service.upload_image(enhanced_path)

        db_service.update_product(product_id, {
            "image_url": upload_result.get("url", file_path),
            "image_public_id": upload_result.get("public_id", "")
        })

        return {
            "success": True,
            "image_url": upload_result.get("url", file_path),
            "stored_on_cloud": upload_result.get("success", False)
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
