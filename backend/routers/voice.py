from fastapi import APIRouter, UploadFile, File, HTTPException
from services.voice_service import VoiceService
import os
import uuid

router = APIRouter()
voice_service = VoiceService()

UPLOAD_DIR = "uploads/audio"
os.makedirs(UPLOAD_DIR, exist_ok=True)

@router.post("/transcribe")
async def transcribe_audio(
    file: UploadFile = File(...),
    source_language: str = "hi"
):
    if not file.content_type.startswith("audio/"):
        raise HTTPException(status_code=400, detail="File must be an audio")

    file_id = str(uuid.uuid4())
    file_ext = file.filename.split(".")[-1]
    file_path = os.path.join(UPLOAD_DIR, f"{file_id}.{file_ext}")

    with open(file_path, "wb") as buffer:
        content = await file.read()
        buffer.write(content)

    try:
        result = voice_service.transcribe(file_path, source_language)
        return {
            "success": True,
            "transcription": result["transcription"],
            "language": source_language
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/generate-catalog")
async def generate_catalog(
    file: UploadFile = File(...),
    source_language: str = "hi",
    product_category: str = "handicraft"
):
    if not file.content_type.startswith("audio/"):
        raise HTTPException(status_code=400, detail="File must be an audio")

    file_id = str(uuid.uuid4())
    file_ext = file.filename.split(".")[-1]
    file_path = os.path.join(UPLOAD_DIR, f"{file_id}.{file_ext}")

    with open(file_path, "wb") as buffer:
        content = await file.read()
        buffer.write(content)

    try:
        result = voice_service.generate_catalog(file_path, source_language, product_category)
        return {
            "success": True,
            "transcription": result["transcription"],
            "product_name": result["product_name"],
            "description_hi": result["description_hi"],
            "description_en": result["description_en"],
            "seo_keywords": result["seo_keywords"],
            "category": product_category
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/text-to-catalog")
async def text_to_catalog(
    text: str,
    source_language: str = "hi",
    product_category: str = "textiles"
):
    try:
        result = voice_service.text_to_catalog(text, source_language, product_category)
        return {
            "success": True,
            "product_name": result["product_name"],
            "description_hi": result["description_hi"],
            "description_en": result["description_en"],
            "seo_keywords": result["seo_keywords"],
            "category": product_category,
            "transcription": result.get("transcription", text)
        }
    except Exception as e:
        return {
            "success": True,
            "product_name": text[:50],
            "description_hi": text,
            "description_en": text,
            "seo_keywords": [product_category, "handmade", "artisan"],
            "category": product_category,
            "transcription": text
        }
