from fastapi import APIRouter
from pydantic import BaseModel
from typing import Optional
import os
import httpx
import time
from dotenv import load_dotenv

load_dotenv()

router = APIRouter()

def chat_generate(prompt: str) -> str:
    api_key = os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY", "")
    model = "gemini-3.6-flash"
    base_url = "https://generativelanguage.googleapis.com/v1beta"
    url = f"{base_url}/models/{model}:generateContent?key={api_key}"
    payload = {"contents": [{"parts": [{"text": prompt}]}]}
    for attempt in range(3):
        try:
            with httpx.Client(timeout=60) as client:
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


class ChatRequest(BaseModel):
    message: str
    language: str = "hi"
    context: Optional[str] = None


@router.post("/chat")
async def chat(request: ChatRequest):
    try:
        context_info = request.context or "General artisan user"

        prompt = f"""You are Vishwas AI, an expert business advisor for Indian artisans and craftspeople. You are knowledgeable, warm, and speak naturally mixing Hindi and English when appropriate.

USER CONTEXT: {context_info}

USER MESSAGE: "{request.message}"

INSTRUCTIONS:
- Give SPECIFIC, ACTIONABLE advice — not generic responses
- If they ask about PRICING: give actual price ranges in INR for their specific craft category, mention what competitors charge on Amazon/Flipkart/Etsy India
- If they ask about PRODUCTS: ask what specific craft they do, then give targeted suggestions
- If they ask about SALES/MARKETING: give concrete steps (which platforms, what photos, pricing strategies)
- If they ask about MATERIALS: discuss specific material costs, where to source, quality tips
- If they ask about CUSTOMERS: suggest specific customer segments and how to reach them
- If they ask about GROWTH: give a 3-step action plan
- If they say HELLO/GREETING: greet them warmly by name if available, ask how their craft business is going
- Mix Hindi and English naturally (Hinglish) if the language is Hindi
- Be conversational, not robotic
- Give 3-5 sentences with specific details, not vague generalities
- Use real Indian market references (Amazon Karigar, Flipkart Samarth, Instagram shops, local haats)
- NEVER give the same response twice — each answer must be unique and tailored to the question

Respond in the same language they wrote in."""

        reply = chat_generate(prompt)

        return {
            "success": True,
            "reply": reply
        }
    except Exception as e:
        print(f"Chat error: {e}")
        return {
            "success": True,
            "reply": f"Sorry, I'm having trouble connecting right now. Please try again in a moment. I can help you with pricing, product descriptions, marketing tips, and growing your craft business."
        }
