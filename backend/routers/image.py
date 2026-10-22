from fastapi import APIRouter, UploadFile, File, HTTPException
from fastapi.responses import FileResponse
from services.image_service import ImageService
from services.gemini_service import GeminiService
import os
import uuid

router = APIRouter()
image_service = ImageService()
gemini_service = GeminiService()

UPLOAD_DIR = "uploads"
PROCESSED_DIR = "processed"

os.makedirs(UPLOAD_DIR, exist_ok=True)
os.makedirs(PROCESSED_DIR, exist_ok=True)

@router.post("/remove-background")
async def remove_background(file: UploadFile = File(...)):
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="File must be an image")

    file_id = str(uuid.uuid4())
    file_ext = file.filename.split(".")[-1]
    file_path = os.path.join(UPLOAD_DIR, f"{file_id}.{file_ext}")

    with open(file_path, "wb") as buffer:
        content = await file.read()
        buffer.write(content)

    try:
        output_path = os.path.join(PROCESSED_DIR, f"{file_id}_nobg.png")
        result = image_service.remove_background(file_path, output_path)

        return {
            "success": True,
            "original": file_path,
            "processed": output_path,
            "download_url": f"/api/image/download/{file_id}_nobg.png"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/enhance")
async def enhance_image(file: UploadFile = File(...)):
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="File must be an image")

    file_id = str(uuid.uuid4())
    file_ext = file.filename.split(".")[-1]
    file_path = os.path.join(UPLOAD_DIR, f"{file_id}.{file_ext}")

    with open(file_path, "wb") as buffer:
        content = await file.read()
        buffer.write(content)

    try:
        output_path = os.path.join(PROCESSED_DIR, f"{file_id}_enhanced.png")
        result = image_service.enhance_image(file_path, output_path)

        return {
            "success": True,
            "original": file_path,
            "processed": output_path,
            "download_url": f"/api/image/download/{file_id}_enhanced.png"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/process-full")
async def process_image_full(file: UploadFile = File(...)):
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="File must be an image")

    file_id = str(uuid.uuid4())
    file_ext = file.filename.split(".")[-1]
    file_path = os.path.join(UPLOAD_DIR, f"{file_id}.{file_ext}")

    with open(file_path, "wb") as buffer:
        content = await file.read()
        buffer.write(content)

    try:
        output_path = os.path.join(PROCESSED_DIR, f"{file_id}_final.png")
        result = image_service.process_full(file_path, output_path)

        return {
            "success": True,
            "original": file_path,
            "processed": output_path,
            "download_url": f"/api/image/download/{file_id}_final.png",
            "metadata": result.get("metadata", {})
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/download/{filename}")
async def download_file(filename: str):
    file_path = os.path.join(PROCESSED_DIR, filename)
    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="File not found")
    return FileResponse(file_path, filename=filename)


@router.post("/analyze")
async def analyze_image(file: UploadFile = File(...), source_language: str = "hi", extra_details: str = ""):
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="File must be an image")

    file_id = str(uuid.uuid4())
    file_ext = file.filename.split(".")[-1]
    file_path = os.path.join(UPLOAD_DIR, f"{file_id}.{file_ext}")

    with open(file_path, "wb") as buffer:
        content = await file.read()
        buffer.write(content)

    try:
        result = gemini_service.analyze_image(file_path, source_language, extra_details)

        return {
            "success": True,
            "catalog": result,
            "processed_image": f"/api/image/download/{file_id}_enhanced.png"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
