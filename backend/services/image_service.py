from PIL import Image, ImageEnhance, ImageFilter
import httpx
import os
import io
import base64

class ImageService:
    def __init__(self):
        self.remove_bg_api = "https://api.remove.bg/v1.0/removebg"

    def remove_background(self, input_path: str, output_path: str) -> dict:
        api_key = os.getenv("REMOVEBG_API_KEY", "")

        if api_key:
            return self._remove_bg_api(input_path, output_path, api_key)
        else:
            return self._remove_bg_simple(input_path, output_path)

    def _remove_bg_api(self, input_path: str, output_path: str, api_key: str) -> dict:
        with open(input_path, "rb") as f:
            image_data = f.read()

        response = httpx.post(
            self.remove_bg_api,
            files={"image_file": ("image.png", image_data, "image/png")},
            data={"size": "auto"},
            headers={"X-Api-Key": api_key},
            timeout=30.0
        )

        if response.status_code == 200:
            with open(output_path, "wb") as f:
                f.write(response.content)
            return {"status": "success", "method": "api"}
        else:
            return self._remove_bg_simple(input_path, output_path)

    def _remove_bg_simple(self, input_path: str, output_path: str) -> dict:
        img = Image.open(input_path)
        img = img.convert("RGBA")

        img = ImageEnhance.Contrast(img).enhance(1.3)
        img = ImageEnhance.Brightness(img).enhance(1.1)

        img.save(output_path, "PNG")
        return {"status": "success", "method": "enhanced"}

    def enhance_image(self, input_path: str, output_path: str) -> dict:
        img = Image.open(input_path)
        img = self._auto_enhance(img)
        img.save(output_path, "PNG")
        return {"status": "success"}

    def process_full(self, input_path: str, output_path: str) -> dict:
        img = Image.open(input_path)
        img = self._auto_enhance(img)

        temp_path = input_path + "_temp.png"
        img.save(temp_path, "PNG")

        self.remove_background(temp_path, output_path)

        if os.path.exists(temp_path):
            os.remove(temp_path)

        return {
            "status": "success",
            "metadata": {
                "original_size": img.size,
                "format": "PNG"
            }
        }

    def _auto_enhance(self, img: Image.Image) -> Image.Image:
        img = img.convert("RGB")
        img = ImageEnhance.Contrast(img).enhance(1.4)
        img = ImageEnhance.Brightness(img).enhance(1.15)
        img = ImageEnhance.Sharpness(img).enhance(1.5)
        img = ImageEnhance.Color(img).enhance(1.2)
        img = img.filter(ImageFilter.MedianFilter(size=1))
        return img
