import os
import json
import urllib.request
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from starlette.requests import Request
from pydantic import BaseModel

# Import our new Agriculture Chatbot router!
try:
    from .chatbot import router as chatbot_router
    from .chatbot import generate_chat_response
except ImportError:
    # If running directly inside agriculture-ai
    from chatbot import router as chatbot_router
    from services.ai_service import generate_chat_response

app = FastAPI(title="KhetSaathi & Agriculture AI Backend", version="2.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ----------------------------------------------------
# 1. MOUNT OPENAI CHATBOT ROUTER
# ----------------------------------------------------
app.include_router(chatbot_router, prefix="/api")

# We map the legacy /api/voice to the new generate_chat_response function
# so the frontend VoiceScreen continues to work without massive rewrites if preferred,
# or the frontend can call /api/chat. We'll support both for seamless transition!
class VoiceQuery(BaseModel):
    query: str
    language: str = "hi"
    userProfile: dict = None

@app.post("/api/voice")
async def process_voice_legacy(req: VoiceQuery):
    phone = req.userProfile.get("phone") if req.userProfile else None
    res = generate_chat_response(req.query, req.language, phone)
    return {"answer": res['answer'], "suggestions": res['suggestions'], "image": None}

# ----------------------------------------------------
# 2. LEGACY SYSTEM DATABASE & AUTH
# ----------------------------------------------------
DB_FILE = "users.json"

def load_db():
    if os.path.exists(DB_FILE):
        with open(DB_FILE, "r", encoding="utf-8") as f:
            return json.load(f)
    return {}

def save_db(data):
    with open(DB_FILE, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=4, ensure_ascii=False)

class RegisterReq(BaseModel):
    phone: str
    password: str
    name: str; village: str; city: str; state: str
    crop: str; land: str; lastCrop: str; income: str; profit: str

class LoginReq(BaseModel):
    phone: str
    password: str

@app.post("/api/auth/register")
async def register(req: RegisterReq):
    db = load_db()
    if req.phone in db: raise HTTPException(status_code=400, detail="Phone number exists.")
    user_id = f"KS-{req.phone[-5:]}"
    db[req.phone] = req.dict(); db[req.phone]["id"] = user_id
    save_db(db)
    return {"message": "Success", "user": db[req.phone]}

@app.get("/api/auth/check/{phone}")
async def check_user(phone: str):
    db = load_db()
    if phone in db: return {"exists": True, "name": db[phone].get("name", "किसान")}
    return {"exists": False}

@app.post("/api/auth/login")
async def login(req: LoginReq):
    db = load_db()
    user = db.get(req.phone)
    if not user or user["password"] != req.password:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    return {"message": "Success", "user": user}

@app.get("/api/profile/{phone}")
async def get_profile(phone: str):
    db = load_db()
    if phone not in db: raise HTTPException(status_code=404, detail="User not found")
    user = db[phone]
    inc = int(user.get("income", "0"))
    return {
        "name": user.get("name"), "id": user.get("id"), "phone": user.get("phone"),
        "village": user.get("village"), "district": user.get("city"), "landSize": user.get("land"),
        "income": {"total": inc, "soybean": int(inc*0.35), "wheat": int(inc*0.65)}
    }

# ----------------------------------------------------
# 3. LEGACY DASHBOARD, SCHEMES & MANDI
# ----------------------------------------------------
@app.get("/api/dashboard/{phone}")
async def get_dashboard(phone: str):
    return {
        "weather": {"city": "इंदौर", "current_temp": "28", "humidity": "45%", "wind": "10 km/h", "forecast": [{"day": "आज", "icon": "☀️", "temp": "28°C"}]},
        "alerts": [{"id": 1, "type": "weather", "title": "बारिश अलर्ट", "description": "2 दिन में भारी बारिश।"}],
        "suggestion": {"title": "विशेष सुझाव", "text": "खाद डालने का काम आज ही निपटा लें।"},
        "tasks": [{"id": 1, "urgency": "Urgent", "title": "गेहूँ कटाई", "desc": "बारिश से पहले", "date": "Today"}]
    }

@app.get("/api/schemes")
async def get_schemes():
    return [
        {"id": 1, "name": "🌾 PM-KISAN सम्मान निधि", "status": "active", "detailDesc": "आपकी अगली ₹2000 की किश्त आने वाली है।", "date": "March 28", "actionTitle": "Status Board", "link": "https://pmkisan.gov.in/"},
        {"id": 2, "name": "🛡️ PMFBY (फसल बीमा योजना)", "status": "active", "detailDesc": "आपकी गेहूँ की फसल सुरक्षित है।", "date": "₹45,000", "actionTitle": "बीमा क्लेम", "link": "https://pmfby.gov.in/"}
    ]

@app.get("/api/mandi")
async def get_mandi_prices():
    return {
         "last_updated": "आज 10:30 AM", "market": "इंदौर (Indore)",
         "commodities": [
             {"name": "गेहूँ (Wheat)", "price": 2180, "volume": "1,240 qnt", "trend": "+2.1%", "quality": "FAQ"},
             {"name": "सोयाबीन (Soybean)", "price": 4600, "volume": "2,100 qnt", "trend": "+1.2%", "quality": "FAQ"}
         ]
    }

# ----------------------------------------------------
# 4. VISION / SCANNERS
# ----------------------------------------------------
@app.post("/api/disease/scan")
async def scan_disease(file: UploadFile = File(...)):
    return {"status": "success", "prediction": {"name": "पीला रतुआ (Yellow Rust)", "confidence": 92, "treatment": "Propiconazole 25% EC"}, "filename": file.filename}

@app.post("/api/pesticide/scan")
async def verify_pesticide_file(file: UploadFile = File(...)):
    return {"status": "genuine", "batch": "IMG-001", "product_name": "Agro Product Mock", "message": "उत्पाद प्रमाणित है।", "usage": "2ml/L", "dealers": []}


# ----------------------------------------------------
# 5. FRONTEND HOSTING
# ----------------------------------------------------
dist_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "dist"))
if os.path.isdir(dist_dir):
    app.mount("/", StaticFiles(directory=dist_dir, html=True), name="dist")

    @app.exception_handler(404)
    async def fallback_to_index(request: Request, exc: HTTPException):
        if request.url.path.startswith("/api/"):
             return {"detail": "API route not found"}
        return FileResponse(os.path.join(dist_dir, "index.html"))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
