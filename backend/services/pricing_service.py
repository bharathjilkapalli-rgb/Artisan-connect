import os
import json
import httpx
from typing import Optional, List
from dotenv import load_dotenv

load_dotenv()

class PricingService:
    def __init__(self):
        self.api_key = os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY", "")
        self.model = "gemini-3.6-flash"
        self.base_url = "https://generativelanguage.googleapis.com/v1beta"

        self.category_data = {
            "textiles": {
                "min": 400, "max": 8000, "avg": 2500,
                "typical_range": "400-8000",
                "market_note": "Handloom sarees 800-15000, dupattas 400-2500, stoles 300-1500, dress materials 600-3000",
                "materials": "cotton, silk, georgette, chanderi, khadi, mulmul",
                "examples": "Ikat saree 1500-3000, Bandhani dupatta 800-1500, Chanderi suit 1200-2500"
            },
            "pottery": {
                "min": 200, "max": 5000, "avg": 1200,
                "typical_range": "200-5000",
                "market_note": "Terracotta items 200-1500, blue pottery 300-3000, ceramic pieces 400-5000",
                "materials": "terracotta, clay, ceramic, porcelain",
                "examples": "Terracotta vase 400-800, Blue pottery plate 600-1500, Clay figurine 200-600"
            },
            "woodwork": {
                "min": 300, "max": 12000, "avg": 3000,
                "typical_range": "300-12000",
                "market_note": "Toys 300-1200, furniture 3000-12000, decorative items 500-3000, boxes 400-1500",
                "materials": "sheesham, mango wood, neem, teak, bamboo",
                "examples": "Channapatna toy 300-800, Wooden jewelry box 600-1500, Carved frame 800-2500"
            },
            "metalwork": {
                "min": 250, "max": 15000, "avg": 3500,
                "typical_range": "250-15000",
                "market_note": "Brass items 250-5000, copperware 400-3000, bell metal 500-8000, silver jewelry 1000-15000",
                "materials": "brass, copper, bell metal, bronze, silver",
                "examples": "Brass bell 250-600, Copper pot 500-1500, Bronze statue 2000-8000"
            },
            "paintings": {
                "min": 500, "max": 25000, "avg": 4000,
                "typical_range": "500-25000",
                "market_note": "Madhubani 500-3000, Pattachitra 800-5000, Warli 400-2000, Tanjore 2000-25000",
                "materials": "canvas, handmade paper, cloth, natural pigments",
                "examples": "Madhubani painting 800-2500, Pattachitra 1200-4000, Tanjore 3000-15000"
            },
            "leather": {
                "min": 200, "max": 4000, "avg": 1500,
                "typical_range": "200-4000",
                "market_note": "Juttis 200-800, bags 500-3000, wallets 300-1200, belts 250-800",
                "materials": "cow leather, goat leather, vegetable-tanned",
                "examples": "Leather juttis 300-700, Mojaris 400-1000, Leather bag 800-2500"
            },
            "basketry": {
                "min": 150, "max": 3000, "avg": 800,
                "typical_range": "150-3000",
                "market_note": "Bamboo baskets 150-800, cane furniture 1000-3000, decorative 200-1500",
                "materials": "bamboo, cane, reed, grass, willow",
                "examples": "Bamboo basket 200-500, Cane chair 1500-3000, Reed mat 150-400"
            },
            "embroidery": {
                "min": 300, "max": 10000, "avg": 2800,
                "typical_range": "300-10000",
                "market_note": "Chikankari 300-2000, Kantha 500-3000, Zardozi 1000-10000, Phulkari 600-4000",
                "materials": "cotton thread, silk thread, zari, sequins, beads",
                "examples": "Chikankari kurta 500-1500, Kantha stole 600-2000, Zardozi dupatta 1500-5000"
            },
        }

    def _generate(self, prompt: str) -> str:
        import time
        url = f"{self.base_url}/models/{self.model}:generateContent?key={self.api_key}"
        payload = {"contents": [{"parts": [{"text": prompt}]}]}
        for attempt in range(3):
            try:
                with httpx.Client(timeout=90) as client:
                    resp = client.post(url, json=payload)
                    if resp.status_code == 503:
                        time.sleep(2 ** attempt)
                        continue
                    resp.raise_for_status()
                    data = resp.json()
                return data["candidates"][0]["content"]["parts"][0]["text"]
            except httpx.HTTPStatusError as e:
                if attempt == 2:
                    raise
                time.sleep(2 ** attempt)
        raise Exception("Failed after retries")

    def suggest_price(
        self,
        product_name: str,
        description: str,
        category: str,
        materials: Optional[List[str]] = None,
        weight_grams: Optional[float] = None,
        image_url: Optional[str] = None
    ) -> dict:
        cat_lower = category.lower().strip()
        cat_info = self.category_data.get(cat_lower, self.category_data["textiles"])

        prompt = f"""You are India's leading pricing expert for handcrafted artisan products sold on e-commerce platforms like Amazon India, Flipkart, and Etsy India.

Product: {product_name}
Description: {description}
Category: {cat_lower}
Materials: {', '.join(materials) if materials else cat_info['materials']}

CATEGORY-SPECIFIC MARKET DATA for {cat_lower}:
- Price range in Indian market: ₹{cat_info['typical_range']}
- Market context: {cat_info['market_note']}
- Typical examples: {cat_info['examples']}
- Typical material costs: {cat_info['materials']}

IMPORTANT PRICING RULES for {cat_lower}:
1. The suggested price MUST fall within ₹{cat_info['typical_range']} for this category
2. Handmade artisan products command 30-50% premium over machine-made equivalents
3. Factor in: material quality, craftsmanship complexity, regional demand, uniqueness
4. Premium products (silk, zardozi, Tanjore) can be at the higher end
5. Basic products (cotton, terracotta, bamboo) should be at the lower-mid range

Provide realistic INR pricing based on actual Indian e-commerce data:

Return ONLY valid JSON:
{{
    "suggested_price": <number within {cat_info['typical_range']}>,
    "price_range": {{"min": <min within category>, "max": <max within category>}},
    "confidence": "high",
    "factors": ["<factor1>", "<factor2>", "<factor3>"],
    "market_comparison": "<specific comparison to real Indian market products>"
}}"""

        try:
            text = self._generate(prompt)
            text = text.strip()
            if text.startswith("```"):
                text = text.split("\n", 1)[1].rsplit("```", 1)[0].strip()
            result = json.loads(text)
            suggested = result["suggested_price"]
            if suggested < cat_info["min"] or suggested > cat_info["max"] * 1.5:
                suggested = cat_info["avg"]
                result["suggested_price"] = suggested
                result["price_range"] = {"min": cat_info["min"], "max": cat_info["max"]}
            return result
        except Exception as e:
            print(f"Pricing suggest error: {e}")
            avg = cat_info["avg"]
            return {
                "suggested_price": avg,
                "price_range": {"min": cat_info["min"], "max": cat_info["max"]},
                "confidence": "medium",
                "factors": ["handmade quality", "material cost", "market demand for " + cat_lower],
                "market_comparison": f"Typical {cat_lower} products in India sell between ₹{cat_info['typical_range']}"
            }

    def calculate_price(
        self,
        product_name: str,
        category: str,
        material_cost: float,
        labor_hours: float,
        hourly_rate: float = 150.0,
        overhead_percent: float = 20.0,
        profit_margin: float = 30.0
    ) -> dict:
        labor_cost = labor_hours * hourly_rate
        overhead_cost = (material_cost + labor_cost) * (overhead_percent / 100)
        total_cost = material_cost + labor_cost + overhead_cost
        minimum_price = total_cost * 1.1
        suggested_mrp = total_cost * (1 + profit_margin / 100)

        return {
            "total_cost": round(total_cost, 2),
            "suggested_mrp": round(suggested_mrp, 2),
            "minimum_price": round(minimum_price, 2),
            "breakdown": {
                "material_cost": material_cost,
                "labor_cost": round(labor_cost, 2),
                "overhead_cost": round(overhead_cost, 2),
                "total_cost": round(total_cost, 2),
                "profit_margin": f"{profit_margin}%",
                "profit_amount": round(suggested_mrp - total_cost, 2)
            }
        }
