# ArtisanConnect

AI-powered mobile app that helps local artisans digitize their crafts, price their products, and sell through the ONDC network — in their own language.

Artisans can photograph or describe a product in their regional language, and the app generates a complete product listing (images, description, pricing suggestions, SEO keywords) ready to publish.

## Features

- **AI product digitization** — upload a photo (background removal, enhancement) or speak/type a description, and Gemini generates the full catalog entry
- **Voice input & transcription** — describe products by voice; catalog generation from voice or text
- **Smart pricing** — AI-suggested prices with category-based margin ranges and price calculations
- **ONDC integration** — publish listings to the ONDC catalog, checkout, and order tracking
- **Multilingual** — 8 languages supported: English, Hindi, Bengali, Kannada, Malayalam, Marathi, Tamil, Telugu
- **Order & revenue insights** — order stats and revenue tracking per artisan
- **AI copilot** — in-app chat assistant
- **JWT auth** — register/login with phone number, token stored in AsyncStorage

## Project Structure

```
artisan-connect/
├── backend/                 # FastAPI + Supabase API
│   ├── main.py              # App entry point, router mounting
│   ├── auth.py              # JWT create/verify helpers
│   ├── routers/             # Route modules
│   │   ├── auth.py          # /api/auth — register, login, me
│   │   ├── image.py         # /api/image — remove-background, enhance, process-full, analyze
│   │   ├── voice.py         # /api/voice — transcribe, generate-catalog, text-to-catalog
│   │   ├── pricing.py       # /api/pricing — suggest, calculate, categories
│   │   ├── products.py      # /api/products — CRUD + image upload
│   │   ├── ondc.py          # ONDC catalog, seller listing, checkout, orders
│   │   └── chat.py          # /api/chat — AI copilot
│   ├── services/            # Database & external service wrappers
│   ├── schema.sql           # Supabase schema (users, products, categories, orders)
│   ├── requirements.txt
│   └── .env                 # Secrets (not committed)
└── mobile/                  # Expo (React Native) app
    ├── app.json             # Expo config (SDK 57)
    ├── index.ts
    └── src/
        ├── navigation/AppNavigator.tsx   # Stack + bottom tabs
        ├── screens/                       # Splash, Welcome, Language, Register,
        │   ├── main/                      # Home, Products, Orders, Insights, Profile
        │   └── product/                   # AddProduct, VoiceInput, AIProcessing,
        │                                  # ProductResult, SmartPricing, ReviewPublish, ONDC
        ├── components/                    # ErrorBoundary, AICopilot
        ├── context/                       # UserContext, LanguageContext
        ├── services/api.ts                # Axios client + API wrappers
        ├── translations/                  # en, hi, bn, kn, ml, mr, ta, te
        └── theme/
```

## Tech Stack

**Backend**
- [FastAPI](https://fastapi.tiangolo.com/) + Uvicorn
- [Supabase](https://supabase.com/) (PostgreSQL) with Row Level Security
- Google Gemini (`google-generativeai`) for AI generation
- Cloudinary for image storage
- Pillow for image processing
- JWT auth (`python-jose`) + bcrypt

**Mobile**
- [Expo SDK 57](https://docs.expo.dev/versions/v57.0.0/) / React Native 0.86 / React 19.2
- React Navigation (stack + bottom tabs)
- Axios, AsyncStorage
- expo-camera, expo-image-picker, expo-av, expo-location, expo-speech

## Prerequisites

- Python 3.10+
- Node.js 22.13+ (minimum for Expo SDK 57)
- A Supabase project
- API keys: Google Gemini, Cloudinary (Bhashini optional)

## Setup

### 1. Backend

```bash
cd backend
python -m venv venv
venv\Scripts\activate        # Windows
# source venv/bin/activate   # macOS/Linux
pip install -r requirements.txt
```

Create a `.env` file in `backend/`:

```env
JWT_SECRET=your-jwt-secret
GEMINI_API_KEY=your_gemini_api_key
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_KEY=your_supabase_anon_key
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
BHASHINI_API_KEY=your_bhashini_api_key   # optional
```

Run the database schema: open the Supabase SQL Editor and execute `backend/schema.sql`.

Start the server:

```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

API docs: http://localhost:8000/docs

### 2. Mobile

```bash
cd mobile
npm install
npm start          # Expo dev server
```

Then press `a` (Android emulator), `i` (iOS simulator), `w` (web), or scan the QR code with the Expo Go app.

**Backend URL:** the API client in `mobile/src/services/api.ts` points to:
- Web: `http://localhost:8000/api`
- Android emulator: `http://10.0.2.2:8000/api`
- Physical device: replace with your machine's LAN IP (e.g. `http://192.168.x.x:8000/api`)

## API Overview

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register an artisan |
| POST | `/api/auth/login` | Login by phone number |
| GET | `/api/auth/me` | Current user (JWT) |
| POST | `/api/image/remove-background` | Remove image background |
| POST | `/api/image/enhance` | Enhance product photo |
| POST | `/api/image/process-full` | Full image pipeline |
| POST | `/api/image/analyze` | Analyze product image |
| POST | `/api/voice/transcribe` | Transcribe voice input |
| POST | `/api/voice/generate-catalog` | Generate catalog from voice |
| POST | `/api/voice/text-to-catalog` | Generate catalog from text |
| POST | `/api/pricing/suggest` | AI price suggestion |
| POST | `/api/pricing/calculate` | Price calculation |
| GET | `/api/pricing/categories` | Categories with margin ranges |
| GET/POST | `/api/products/` | List / create products |
| GET/PUT/DELETE | `/api/products/{id}` | Read / update / delete |
| POST | `/api/products/{id}/upload-image` | Upload product image |
| GET | `/ondc/catalog` | ONDC catalog |
| POST | `/ondc/seller/list` | Publish listing |
| POST | `/ondc/checkout` | Checkout |
| GET | `/ondc/orders` | Order list |
| POST | `/api/chat/chat` | AI copilot chat |
| GET | `/api/stats/{user_id}` | Order/revenue stats |
| GET | `/health` | Health check |

## Database

Tables defined in `backend/schema.sql`:

- **users** — artisan profiles (name, phone, location, language, bio)
- **products** — listings with AI-generated description, price ranges, SEO keywords, status
- **categories** — craft categories with typical margin ranges (textiles, pottery, woodwork, metalwork, paintings, leather, basketry, embroidery)
- **orders** — checkout orders with buyer details, totals, and status

## License

Private / unlicensed.
