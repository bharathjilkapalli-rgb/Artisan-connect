import cloudinary
import cloudinary.uploader
import os
from dotenv import load_dotenv

load_dotenv()

class StorageService:
    def __init__(self):
        cloud_name = os.getenv("CLOUDINARY_CLOUD_NAME", "")
        api_key = os.getenv("CLOUDINARY_API_KEY", "")
        api_secret = os.getenv("CLOUDINARY_API_SECRET", "")

        if cloud_name and api_key and api_secret:
            cloudinary.config(
                cloud_name=cloud_name,
                api_key=api_key,
                api_secret=api_secret
            )
            self.configured = True
        else:
            self.configured = False

    def upload_image(self, file_path: str, folder: str = "artisan-connect") -> dict:
        if not self.configured:
            return {
                "success": False,
                "error": "Cloudinary not configured",
                "url": file_path
            }

        try:
            result = cloudinary.uploader.upload(
                file_path,
                folder=folder,
                resource_type="image",
                transformation=[
                    {"quality": "auto", "fetch_format": "auto"}
                ]
            )
            return {
                "success": True,
                "url": result["secure_url"],
                "public_id": result["public_id"],
                "width": result.get("width"),
                "height": result.get("height")
            }
        except Exception as e:
            return {
                "success": False,
                "error": str(e),
                "url": file_path
            }

    def delete_image(self, public_id: str) -> bool:
        if not self.configured:
            return False
        try:
            cloudinary.uploader.destroy(public_id)
            return True
        except:
            return False
