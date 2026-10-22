import os
import json
import httpx
import base64
from dotenv import load_dotenv

load_dotenv()

class GeminiService:
    def __init__(self):
        self.api_key = os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY", "")
        self.model = "gemini-3.6-flash"
        self.base_url = "https://generativelanguage.googleapis.com/v1beta"

    def _generate(self, parts: list) -> str:
        import time
        url = f"{self.base_url}/models/{self.model}:generateContent?key={self.api_key}"
        payload = {"contents": [{"parts": parts}]}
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

    def analyze_image(self, image_path: str, language: str = "hi", extra_details: str = "") -> dict:
        with open(image_path, "rb") as f:
            image_data = base64.b64encode(f.read()).decode("utf-8")

        ext = os.path.splitext(image_path)[1].lower()
        mime = {"jpg": "image/jpeg", "jpeg": "image/jpeg", "png": "image/png", "webp": "image/webp"}.get(ext.lstrip("."), "image/jpeg")

        prompt = f"""You are a senior product catalog specialist for Indian artisan e-commerce platforms like Amazon Karigar, Flipkart Samarth, and Etsy India.

Analyze this product image in extreme detail and generate a comprehensive, professional catalog listing with LONG descriptions.

Language for descriptions: {language}

{"ADDITIONAL PRODUCT DETAILS PROVIDED BY THE ARTISAN:" + chr(10) + extra_details + chr(10) + "Use these details to enhance your analysis and description." + chr(10) if extra_details else ""}OBSERVE THE IMAGE CAREFULLY:
- What exact product is shown? (saree, painting, vase, toy, jewelry, bag, etc.)
- What colors, patterns, and textures are visible?
- What materials can you identify from the visual texture?
- What crafting technique is apparent? (weaving, painting, molding, carving, embroidery, etc.)
- What is the apparent size and scale?
- Is there a human figure or hand visible showing how it's used?
- What is the overall quality and finish level?
- What cultural or regional style does it represent?
- What makes this piece unique or special?

Generate a JSON response with these fields:

1. product_name: A catchy, SEO-friendly product name (max 60 chars)

2. description_en: A RICH, DETAILED English e-commerce description (300-500 words minimum). Structure it as multiple paragraphs:
   - PARAGRAPH 1 (Product Overview): What the product is, its visual appearance, colors, patterns, overall aesthetic appeal
   - PARAGRAPH 2 (Materials & Craftsmanship): Detailed materials used, crafting technique step-by-step, skill level required, time taken, any special tools or methods
   - PARAGRAPH 3 (Design Details): Specific design elements - motifs, patterns, color combinations, finishing touches, any symbolic meanings
   - PARAGRAPH 4 (Size, Care & Usage): Approximate dimensions, weight, care instructions, how to use/display/maintain
   - PARAGRAPH 5 (Occasions & Gifting): Perfect for what occasions, who would love this, gifting suggestions, home decor ideas
   - PARAGRAPH 6 (Heritage & Story): Cultural significance, regional tradition, artisan story, what makes this piece special and authentic

3. description_hi: Detailed Hindi description (200-300 words minimum) covering the same aspects as English

4. category: One of [textiles, pottery, woodwork, metalwork, paintings, leather, basketry, embroidery]

5. materials: Array of ALL specific materials visible or likely used (at least 3-5 items)

6. seo_keywords: Array of 12-15 SEO keywords in English

7. craft: The specific crafting technique with detailed explanation of the process

8. origin: Likely region of origin in India with reasoning

9. estimated_size: Approximate size/dimensions based on visual analysis

10. occasion: Best occasions/uses for this product (multiple occasions)

11. color_palette: Array of main colors visible in the product

12. weight_estimate: Estimated weight

13. care_instructions: How to care for this product

14. unique_selling_points: Array of 3-5 unique selling points

Return ONLY valid JSON, no other text:
{{
    "product_name": "...",
    "description_hi": "...",
    "description_en": "...",
    "category": "...",
    "materials": ["..."],
    "seo_keywords": ["...", "..."],
    "craft": "...",
    "origin": "...",
    "estimated_size": "...",
    "occasion": "..."
}}"""

        try:
            text = self._generate([
                {"text": prompt},
                {"inline_data": {"mime_type": mime, "data": image_data}}
            ])
            text = text.strip()
            if text.startswith("```"):
                text = text.split("\n", 1)[1].rsplit("```", 1)[0].strip()
            result = json.loads(text)
            return result
        except Exception as e:
            print(f"Gemini analyze_image error: {e}")
            return {
                "product_name": "Handcrafted Artisan Product",
                "description_hi": "यह एक सुंदर हस्तनिर्मित उत्पाद है जो भारत के कुशल कारीगरों द्वारा पारंपरिक तकनीकों से बनाया गया है। इसमें बारीक काम और बेहतरीन सामग्री का उपयोग किया गया है। यह उत्पाद दैनिक उपयोग और विशेष अवसरों दोनों के लिए उपयुक्त है।",
                "description_en": "This is a beautifully handcrafted artisan product made by skilled Indian craftsmen using traditional techniques passed down through generations. The piece showcases exceptional attention to detail with premium quality materials. Each item is unique, reflecting the rich cultural heritage of Indian handicrafts. Perfect for home decor, gifting, or personal use. The product represents sustainable artisan livelihood and preserves traditional Indian craftsmanship.",
                "category": "textiles",
                "materials": ["Traditional materials"],
                "seo_keywords": ["handmade", "artisan", "indian craft", "traditional", "handcrafted", "heritage", "sustainable", "ethnic", "desi", "indian decor"],
                "craft": "Traditional handcraft technique",
                "origin": "India",
                "estimated_size": "Standard size",
                "occasion": "Daily use and gifting"
            }

    def generate_catalog_from_text(self, text: str, language: str = "hi", category: str = "textiles") -> dict:
        prompt = f"""You are a product catalog generator for Indian artisans.

The artisan described their product in {language}:
"{text}"

Product category: {category}

Generate a comprehensive product listing with detailed descriptions:

1. product_name: A catchy, SEO-friendly product name (max 60 chars)
2. description_hi: Detailed Hindi description (100-150 words) covering materials, craftsmanship, uses, and cultural significance
3. description_en: Professional English e-commerce description (150-250 words) with product overview, material details, use cases, care instructions, and artisan story
4. seo_keywords: Array of 10-12 SEO keywords in English
5. materials: Array of specific materials used
6. craft: The crafting technique with brief explanation
7. origin: Likely region of origin

Format your response as JSON:
{{
    "product_name": "...",
    "description_hi": "...",
    "description_en": "...",
    "seo_keywords": ["...", "..."],
    "materials": ["..."],
    "craft": "...",
    "origin": "..."
}}"""

        try:
            text_resp = self._generate([{"text": prompt}])
            text_resp = text_resp.strip()
            if text_resp.startswith("```"):
                text_resp = text_resp.split("\n", 1)[1].rsplit("```", 1)[0].strip()
            result = json.loads(text_resp)
            result["transcription"] = text
            return result
        except Exception as e:
            print(f"Gemini catalog error: {e}")
            return {
                "product_name": text[:50],
                "description_hi": text,
                "description_en": text,
                "seo_keywords": [category, "handmade", "artisan", "indian", "craft", "traditional"],
                "materials": ["Traditional materials"],
                "craft": "Handmade",
                "origin": "India",
                "transcription": text
            }
