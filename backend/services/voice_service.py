import os
import json
import httpx
import base64
from dotenv import load_dotenv

load_dotenv()

class VoiceService:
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

    def transcribe(self, audio_path: str, source_language: str = "hi") -> dict:
        prompt = f"""You are a transcription service. The audio file contains a person speaking in {source_language}.

Please transcribe what they are saying about their product.
Return ONLY the transcribed text, nothing else."""

        try:
            with open(audio_path, "rb") as f:
                audio_data = base64.b64encode(f.read()).decode("utf-8")

            ext = os.path.splitext(audio_path)[1].lower()
            mime = {"wav": "audio/wav", "mp3": "audio/mpeg", "webm": "audio/webm", "ogg": "audio/ogg"}.get(ext.lstrip("."), "audio/wav")

            text = self._generate([
                {"text": prompt},
                {"inline_data": {"mime_type": mime, "data": audio_data}}
            ])
            return {
                "transcription": text.strip(),
                "language": source_language
            }
        except Exception as e:
            print(f"Transcribe error: {e}")
            return {
                "transcription": "Audio transcription requires Gemini API",
                "language": source_language
            }

    def generate_catalog(self, audio_path: str, source_language: str = "hi", product_category: str = "handicraft") -> dict:
        transcription_result = self.transcribe(audio_path, source_language)
        transcription = transcription_result["transcription"]
        return self.text_to_catalog(transcription, source_language, product_category)

    def text_to_catalog(self, text: str, source_language: str = "hi", product_category: str = "handicraft") -> dict:
        prompt = f"""You are a product catalog generator for Indian artisans.

The artisan described their product in {source_language}:
"{text}"

Product category: {product_category}

Generate a professional product listing with:

1. product_name: A catchy, SEO-friendly product name (max 60 chars)
2. description_hi: Description in Hindi (natural, conversational, 50-80 words)
3. description_en: Professional English description for e-commerce (100-150 words, include material, craftsmanship, use cases)
4. seo_keywords: Array of 8-10 SEO keywords in English

Format your response as JSON:
{{
    "product_name": "...",
    "description_hi": "...",
    "description_en": "...",
    "seo_keywords": ["...", "..."]
}}"""

        try:
            result_text = self._generate([{"text": prompt}])
            result = json.loads(result_text.strip())
        except Exception as e:
            print(f"Catalog error: {e}")
            result = {
                "product_name": text[:50],
                "description_hi": text,
                "description_en": text,
                "seo_keywords": [product_category, "handmade", "artisan"]
            }

        result["transcription"] = text
        return result
