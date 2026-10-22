from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from services.pricing_service import PricingService
from typing import Optional, List

router = APIRouter()
pricing_service = PricingService()

class PricingRequest(BaseModel):
    product_name: str
    description: Optional[str] = ""
    category: str
    materials: Optional[List[str]] = None
    material: Optional[str] = None
    cost: Optional[float] = None
    weight_grams: Optional[float] = None
    image_url: Optional[str] = None

class ManualPricingRequest(BaseModel):
    product_name: str
    category: str
    material_cost: float
    labor_hours: float
    hourly_rate: float = 150.0
    overhead_percent: float = 20.0
    profit_margin: float = 30.0

@router.post("/suggest")
async def suggest_price(request: PricingRequest):
    try:
        materials = request.materials or ([request.material] if request.material else None)
        result = pricing_service.suggest_price(
            product_name=request.product_name,
            description=request.description or "",
            category=request.category,
            materials=materials,
            weight_grams=request.weight_grams,
            image_url=request.image_url
        )

        suggested = result["suggested_price"]
        price_range = result.get("price_range", {"min": int(suggested * 0.7), "max": int(suggested * 1.5)})

        return {
            "success": True,
            "suggested_price": suggested,
            "recommended_price": suggested,
            "production_cost": request.cost or int(suggested * 0.6),
            "selling_range_min": price_range.get("min", int(suggested * 0.7)),
            "selling_range_max": price_range.get("max", int(suggested * 1.5)),
            "price_range": price_range,
            "confidence": result.get("confidence", "medium"),
            "factors": result.get("factors", []),
            "market_comparison": result.get("market_comparison", "")
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/calculate")
async def calculate_price(request: ManualPricingRequest):
    try:
        result = pricing_service.calculate_price(
            product_name=request.product_name,
            category=request.category,
            material_cost=request.material_cost,
            labor_hours=request.labor_hours,
            hourly_rate=request.hourly_rate,
            overhead_percent=request.overhead_percent,
            profit_margin=request.profit_margin
        )

        return {
            "success": True,
            "total_cost": result["total_cost"],
            "suggested_mrp": result["suggested_mrp"],
            "minimum_price": result["minimum_price"],
            "breakdown": result["breakdown"]
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/categories")
async def get_pricing_categories():
    return {
        "categories": [
            {"id": "textiles", "name": "Textiles & Weaving", "typical_margin": "40-60%"},
            {"id": "pottery", "name": "Pottery & Ceramics", "typical_margin": "35-50%"},
            {"id": "woodwork", "name": "Woodwork & Furniture", "typical_margin": "30-45%"},
            {"id": "metalwork", "name": "Metalwork & Jewelry", "typical_margin": "45-65%"},
            {"id": "paintings", "name": "Paintings & Art", "typical_margin": "50-70%"},
            {"id": "leather", "name": "Leather Goods", "typical_margin": "35-55%"},
            {"id": "basketry", "name": "Basketry & Bamboo", "typical_margin": "30-45%"},
            {"id": "embroidery", "name": "Embroidery & Needlework", "typical_margin": "40-60%"},
        ]
    }
