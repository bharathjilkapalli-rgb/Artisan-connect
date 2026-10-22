from fastapi import APIRouter
from pydantic import BaseModel
from typing import Optional, List
import uuid
from datetime import datetime
from services.database_service import DatabaseService

router = APIRouter(prefix="/api/ondc", tags=["ondc"])
db = DatabaseService()

DEMO_PRODUCTS = [
    {
        "id": "ondc_001",
        "name": "Ikat Saree",
        "category": "Textiles",
        "price": 1900,
        "mrp": 2400,
        "seller": "Lakshmi Handlooms",
        "location": "Telangana",
        "rating": 4.8,
        "image": "https://placehold.co/400x400/1B3A5C/FFFFFF?text=Ikat+Saree",
        "in_stock": True,
        "description": "Handwoven Ikat saree with traditional patterns from Pochampally. Made with pure cotton and natural dyes.",
        "source": "demo",
    },
    {
        "id": "ondc_002",
        "name": "Cotton Dupatta",
        "category": "Textiles",
        "price": 850,
        "mrp": 1200,
        "seller": "Rajesh Textiles",
        "location": "Rajasthan",
        "rating": 4.5,
        "image": "https://placehold.co/400x400/C4704A/FFFFFF?text=Cotton+Dupatta",
        "in_stock": True,
        "description": "Handblock printed cotton dupatta with traditional Rajasthani motifs. Lightweight and elegant.",
        "source": "demo",
    },
    {
        "id": "ondc_003",
        "name": "Terracotta Vase",
        "category": "Pottery",
        "price": 650,
        "mrp": 900,
        "seller": "Clay Craft Co.",
        "location": "West Bengal",
        "rating": 4.7,
        "image": "https://placehold.co/400x400/3D8B5E/FFFFFF?text=Terracotta+Vase",
        "in_stock": True,
        "description": "Hand-molded terracotta vase with ethnic design. Perfect for home decor and gifting.",
        "source": "demo",
    },
    {
        "id": "ondc_004",
        "name": "Handwoven Shawl",
        "category": "Textiles",
        "price": 2400,
        "mrp": 3000,
        "seller": "Kashmir Arts",
        "location": "Jammu & Kashmir",
        "rating": 4.9,
        "image": "https://placehold.co/400x400/D4A03C/FFFFFF?text=Pashmina+Shawl",
        "in_stock": True,
        "description": "Pashmina handwoven shawl with intricate borders. Made from finest Changthangi goat wool.",
        "source": "demo",
    },
    {
        "id": "ondc_005",
        "name": "Wooden Toy Set",
        "category": "Woodwork",
        "price": 1200,
        "mrp": 1600,
        "seller": "Channapatna Toys",
        "location": "Karnataka",
        "rating": 4.6,
        "image": "https://placehold.co/400x400/8B4513/FFFFFF?text=Wooden+Toys",
        "in_stock": True,
        "description": "Traditional Channapatna wooden toy set. Made with natural lacquer and non-toxic colors. Safe for children.",
        "source": "demo",
    },
    {
        "id": "ondc_006",
        "name": "Brass Bell",
        "category": "Metalwork",
        "price": 780,
        "mrp": 1100,
        "seller": "Moradabad Crafts",
        "location": "Uttar Pradesh",
        "rating": 4.4,
        "image": "https://placehold.co/400x400/B8860B/FFFFFF?text=Brass+Bell",
        "in_stock": True,
        "description": "Handcrafted brass bell with traditional engraving. Perfect for puja room or home decor.",
        "source": "demo",
    },
    {
        "id": "ondc_007",
        "name": "Madhubani Painting",
        "category": "Paintings",
        "price": 1500,
        "mrp": 2000,
        "seller": "Bihar Art Collective",
        "location": "Bihar",
        "rating": 4.8,
        "image": "https://placehold.co/400x400/FF6347/FFFFFF?text=Madhubani+Art",
        "in_stock": True,
        "description": "Traditional Madhubani painting on handmade paper. Depicts nature and mythology themes with natural colors.",
        "source": "demo",
    },
    {
        "id": "ondc_008",
        "name": "Leather Juttis",
        "category": "Leather",
        "price": 950,
        "mrp": 1300,
        "seller": "Jodhpur Footwear",
        "location": "Rajasthan",
        "rating": 4.5,
        "image": "https://placehold.co/400x400/A0522D/FFFFFF?text=Leather+Juttis",
        "in_stock": True,
        "description": "Handcrafted Rajasthani leather juttis with traditional embroidery. Comfortable for daily wear.",
        "source": "demo",
    },
]

orders_db = {}


class OrderCreate(BaseModel):
    product_id: str
    quantity: int = 1
    buyer_name: str
    buyer_phone: str
    buyer_address: str
    payment_method: str = "upi"


class SellerProduct(BaseModel):
    name: str
    category: str
    price: int
    mrp: Optional[int] = None
    description: str = ""
    seller: str = "Artisan"
    location: str = "India"
    image: str = ""
    user_id: Optional[str] = None


def _get_artisan_products():
    try:
        products = db.get_products(limit=100)
        artisan_items = []
        for p in products:
            if p.get("status") == "published":
                artisan_items.append({
                    "id": str(p.get("id", "")),
                    "name": p.get("name", "Product"),
                    "category": p.get("category", "Handicraft"),
                    "price": int(p.get("suggested_price", 1000)),
                    "mrp": int(p.get("suggested_price", 1000)) + 300,
                    "seller": p.get("seller_name", "Artisan"),
                    "location": p.get("location", "India"),
                    "rating": 4.5,
                    "image": p.get("image_url", "https://placehold.co/400x400/1B3A5C/FFFFFF?text=Product"),
                    "in_stock": True,
                    "description": p.get("description", ""),
                    "source": "artisan",
                    "user_id": p.get("user_id", ""),
                    "craft": p.get("craft", ""),
                    "material": p.get("material", ""),
                    "origin": p.get("origin", ""),
                })
        return artisan_items
    except Exception:
        return []


@router.get("/catalog")
def get_catalog():
    artisan_products = _get_artisan_products()
    all_products = DEMO_PRODUCTS + artisan_products
    return {"catalog": all_products, "total": len(all_products)}


@router.get("/catalog/{product_id}")
def get_product(product_id: str):
    for item in DEMO_PRODUCTS:
        if item["id"] == product_id:
            return {"product": item}
    artisan_products = _get_artisan_products()
    for item in artisan_products:
        if item["id"] == product_id:
            return {"product": item}
    return {"error": "Product not found"}


@router.post("/seller/list")
def list_seller_product(product: SellerProduct):
    try:
        product_data = {
            "name": product.name,
            "category": product.category,
            "suggested_price": product.price,
            "description": product.description,
            "status": "published",
            "user_id": product.user_id or "ondc_seller",
            "seller_name": product.seller,
            "location": product.location,
            "image_url": product.image,
            "craft": product.category,
            "material": "Traditional",
            "origin": product.location,
        }
        result = db.create_product(product_data)
        return {"message": "Product listed on ONDC", "product": result}
    except Exception as e:
        return {"error": str(e)}


@router.post("/checkout")
def create_order(order: OrderCreate):
    product = None
    for item in DEMO_PRODUCTS:
        if item["id"] == order.product_id:
            product = item
            break

    if not product:
        artisan_products = _get_artisan_products()
        for item in artisan_products:
            if item["id"] == order.product_id:
                product = item
                break

    if not product:
        return {"error": "Product not found"}

    order_id = f"ONDC{uuid.uuid4().hex[:8].upper()}"
    total = product["price"] * order.quantity
    tax = int(total * 0.05)
    delivery = 49 if total < 1000 else 0

    new_order = {
        "order_id": order_id,
        "product_id": order.product_id,
        "product_name": product["name"],
        "product_category": product.get("category", ""),
        "product_image": product.get("image", ""),
        "quantity": order.quantity,
        "subtotal": total,
        "tax": tax,
        "delivery": delivery,
        "total": total + tax + delivery,
        "buyer_name": order.buyer_name,
        "buyer_phone": order.buyer_phone,
        "buyer_address": order.buyer_address,
        "payment_method": order.payment_method,
        "seller_id": product.get("user_id", ""),
        "status": "confirmed",
        "created_at": datetime.now().isoformat(),
    }

    try:
        db.create_order(new_order)
    except Exception:
        pass

    tracking = [
        {"status": "Order Confirmed", "time": datetime.now().isoformat(), "done": True},
        {"status": "Seller Processing", "time": None, "done": False},
        {"status": "Shipped", "time": None, "done": False},
        {"status": "Out for Delivery", "time": None, "done": False},
        {"status": "Delivered", "time": None, "done": False},
    ]

    return {
        "order": {**new_order, "tracking": tracking, "product": product},
        "message": "Order placed successfully via ONDC",
        "ondc_message_id": str(uuid.uuid4()),
    }


@router.get("/seller/{user_id}")
def get_seller_products(user_id: str):
    try:
        products = db.get_products(user_id=user_id)
        seller_items = []
        for p in products:
            seller_items.append({
                "id": str(p.get("id", "")),
                "name": p.get("name", "Product"),
                "category": p.get("category", "Handicraft"),
                "price": int(p.get("suggested_price", 1000)),
                "status": p.get("status", "draft"),
                "image": p.get("image_url", ""),
                "listed_on_ondc": p.get("status") == "published",
            })
        return {"products": seller_items, "total": len(seller_items)}
    except Exception as e:
        return {"error": str(e), "products": []}


@router.get("/orders/{order_id}")
def get_order(order_id: str):
    try:
        order = db.get_order(order_id)
        if order:
            return {"order": order}
    except Exception:
        pass
    return {"error": "Order not found"}


@router.get("/orders")
def list_orders(user_id: str = None):
    try:
        orders = db.get_orders(user_id=user_id)
        return {"orders": orders, "total": len(orders)}
    except Exception as e:
        return {"orders": [], "total": 0, "error": str(e)}
