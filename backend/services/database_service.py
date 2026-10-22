from supabase import create_client, Client
import os
from dotenv import load_dotenv
from typing import Optional, List
from datetime import datetime

load_dotenv()

class DatabaseService:
    def __init__(self):
        url = os.getenv("SUPABASE_URL", "")
        key = os.getenv("SUPABASE_KEY", "")
        if url and key:
            self.client: Client = create_client(url, key)
        else:
            self.client = None

    def is_connected(self) -> bool:
        return self.client is not None

    def create_product(self, product_data: dict) -> dict:
        if not self.client:
            return {"error": "Database not configured"}
        result = self.client.table("products").insert(product_data).execute()
        return result.data[0] if result.data else {}

    def get_products(self, user_id: Optional[str] = None, limit: int = 50, offset: int = 0) -> list:
        if not self.client:
            return []
        query = self.client.table("products").select("*")
        if user_id:
            query = query.eq("user_id", user_id)
        result = query.order("created_at", desc=True).range(offset, offset + limit - 1).execute()
        return result.data if result.data else []

    def get_product(self, product_id: str) -> Optional[dict]:
        if not self.client:
            return None
        result = self.client.table("products").select("*").eq("id", product_id).execute()
        return result.data[0] if result.data else None

    def update_product(self, product_id: str, product_data: dict) -> dict:
        if not self.client:
            return {"error": "Database not configured"}
        product_data["updated_at"] = datetime.utcnow().isoformat()
        result = self.client.table("products").update(product_data).eq("id", product_id).execute()
        return result.data[0] if result.data else {}

    def delete_product(self, product_id: str) -> bool:
        if not self.client:
            return False
        result = self.client.table("products").delete().eq("id", product_id).execute()
        return True

    def create_user(self, user_data: dict) -> dict:
        if not self.client:
            return {"error": "Database not configured"}
        result = self.client.table("users").insert(user_data).execute()
        return result.data[0] if result.data else {}

    def get_user(self, user_id: str) -> Optional[dict]:
        if not self.client:
            return None
        result = self.client.table("users").select("*").eq("id", user_id).execute()
        return result.data[0] if result.data else None

    def get_user_by_phone(self, phone: str) -> Optional[dict]:
        if not self.client:
            return None
        result = self.client.table("users").select("*").eq("phone", phone).execute()
        return result.data[0] if result.data else None

    def create_order(self, order_data: dict) -> dict:
        if not self.client:
            return {"error": "Database not configured"}
        result = self.client.table("orders").insert(order_data).execute()
        return result.data[0] if result.data else {}

    def get_orders(self, user_id: Optional[str] = None, limit: int = 50, offset: int = 0) -> list:
        if not self.client:
            return []
        query = self.client.table("orders").select("*")
        if user_id:
            query = query.eq("seller_id", user_id)
        result = query.order("created_at", desc=True).range(offset, offset + limit - 1).execute()
        return result.data if result.data else []

    def get_order(self, order_id: str) -> Optional[dict]:
        if not self.client:
            return None
        result = self.client.table("orders").select("*").eq("order_id", order_id).execute()
        return result.data[0] if result.data else None

    def update_order(self, order_id: str, order_data: dict) -> dict:
        if not self.client:
            return {"error": "Database not configured"}
        result = self.client.table("orders").update(order_data).eq("order_id", order_id).execute()
        return result.data[0] if result.data else {}

    def get_order_stats(self, user_id: str) -> dict:
        if not self.client:
            return {"total_orders": 0, "total_revenue": 0, "total_products": 0}
        orders = self.get_orders(user_id=user_id)
        products = self.get_products(user_id=user_id)
        total_revenue = sum(o.get("total", 0) for o in orders)
        return {
            "total_orders": len(orders),
            "total_revenue": total_revenue,
            "total_products": len(products),
        }
