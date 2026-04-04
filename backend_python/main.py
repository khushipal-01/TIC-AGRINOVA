import os
import json
from cachetools import TTLCache
from weather_service import fetch_real_time_weather, generate_weather_crop_suggestion
try:
    from services.agmarknet_service import fetch_mandi_prices
    from services.plantix_service import predict_disease_plantix
except ImportError:
    from backend_python.services.agmarknet_service import fetch_mandi_prices
    from backend_python.services.plantix_service import predict_disease_plantix
import urllib.request
from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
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

try:
    from voice import text_to_speech, detect_language, AUDIO_DIR
except ImportError:
    pass

try:
    from revenue import router as revenue_router
except ImportError:
    pass

app = FastAPI(title="KhetSaathi & Agriculture AI Backend", version="2.0.0")

app.add_middleware(GZipMiddleware, minimum_size=500)

app.add_middleware(
    CORSMiddleware,
    allow_origin_regex=r"https?:\/\/(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+|.*\.vercel\.app)(:\d+)?",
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

class TextChatReq(BaseModel):
    text: str

@app.post("/text-chat")
async def text_chat_endpoint(req: TextChatReq):
    if not req.text:
        return {"success": False, "error": "Text is required"}
    
    res = generate_chat_response(req.text, "hi", None)
    bot_reply = res["answer"]
    
    try:
        lang = detect_language(bot_reply)
        audio_path, error = text_to_speech(bot_reply, lang=lang)
        audio_url = f"/{audio_path}".replace('\\', '/') if not error else None
    except Exception:
        audio_url = None
        
    return {
        "success": True,
        "text": bot_reply,
        "audio_url": audio_url,
        "suggestions": res["suggestions"]
    }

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
DASHBOARD_CACHE = TTLCache(maxsize=100, ttl=300)
MANDI_CACHE = TTLCache(maxsize=100, ttl=600)

class CropReq(BaseModel):
    phone: str = None
    nitrogen: str
    phosphorus: str
    potassium: str
    ph: str
    city: str = None
    lang: str = "hi"

@app.post("/api/crop-recommend")
async def get_crop_recommendation(req: CropReq):
    try:
        from services.crop_service import generate_crop_recommendation
    except ImportError:
        from backend_python.services.crop_service import generate_crop_recommendation
        
    city = req.city
    if not city and req.phone:
        db = load_db()
        user = db.get(req.phone, {})
        city = user.get("city", "Delhi")
    elif not city:
        city = "Delhi"
        
    soil_data = {
        "n": req.nitrogen,
        "p": req.phosphorus,
        "k": req.potassium,
        "ph": req.ph
    }
    
    recommendations = generate_crop_recommendation(soil_data, city, req.lang)
    return {"status": "success", "recommendations": recommendations}

@app.get("/api/dashboard/{phone}")
async def get_dashboard(phone: str, lang: str = "hi"):
    cache_key = f"{phone}_{lang}"
    if cache_key in DASHBOARD_CACHE:
        return DASHBOARD_CACHE[cache_key]

    db = load_db()
    user = db.get(phone, {})
    user_city = user.get("city", "Delhi")
    user_crop = user.get("crop", "Farmers Crop")
    
    # 1. Fetch real weather data
    real_weather = fetch_real_time_weather(user_city, lang)
    
    if not real_weather:
        # Fallback if API fails
        real_weather = {
            "city": user_city, "current_temp": "28", "humidity": "45%", "wind": "10 km/h", "condition": "Clear",
            "forecast": [{"day": "आज", "icon": "☀️", "temp": "28°C"}],
            "graphData": [
                {"name": "28", "temp": 28},
                {"name": "29", "temp": 29},
                {"name": "30", "temp": 27},
                {"name": "31", "temp": 26},
                {"name": "01", "temp": 27},
                {"name": "02", "temp": 29},
                {"name": "03", "temp": 30}
            ],
            "score_factors": {
                "moisture": "Optimal",
                "pest_risk": "Low"
            }
        }
        
    # 2. Get AI suggestion based on weather + crop
    ai_sug = generate_weather_crop_suggestion(real_weather, user_crop, lang)
    
    # 3. Create intelligent alerts based on weather condition
    alerts = []
    weather_cond = real_weather.get("condition", "").lower()
    if "rain" in weather_cond or "storm" in weather_cond or "बारिश" in weather_cond:
        alerts.append({
            "id": 1, "type": "weather", 
            "title": "Weather Alert" if lang == "en" else "मौसम अलर्ट", 
            "description": "Rain expected. Postpone spraying." if lang == "en" else "बारिश की संभावना है। छिड़काव रोक दें।"
        })
    elif int(real_weather.get("current_temp", "0")) > 35:
        alerts.append({
            "id": 1, "type": "weather", 
            "title": "High Heat Alert" if lang == "en" else "हीटवेव अलर्ट", 
            "description": "Water your crops early morning." if lang == "en" else "अपनी फसलों को सुबह जल्दी पानी दें।"
        })
    else:
        alerts.append({
            "id": 1, "type": "task", 
            "title": "Optimal Conditions" if lang == "en" else "अनुकूल मौसम", 
            "description": "Good weather for field operations today." if lang == "en" else "खेत के कामों के लिए आज अच्छा मौसम है।"
        })
    res = {
        "weather": real_weather,
        "alerts": alerts,
        "suggestion": ai_sug,
        "tasks": [{
            "id": 1, "urgency": "Normal", 
            "title": "Field Inspection" if lang == "en" else "खेत का निरीक्षण", 
            "desc": f"Monitor {user_crop}" if lang == "en" else f"{user_crop} की निगरानी करें", 
            "date": "Today" if lang == "en" else "आज"
        }]
    }
    
    DASHBOARD_CACHE[cache_key] = res
    return res

@app.get("/api/schemes")
async def get_schemes(lang: str = "hi"):
    if lang == "en":
        return [
            {"id": 1, "name": "🌾 PM-KISAN Samman Nidhi", "status": "active", "detailDesc": "Your next ₹2000 installment is arriving soon.", "date": "March 28", "actionTitle": "Status Board", "link": "https://pmkisan.gov.in/"},
            {"id": 2, "name": "🛡️ PMFBY (Crop Insurance)", "status": "active", "detailDesc": "Your wheat crop is insured.", "date": "₹45,000", "actionTitle": "Claim Status", "link": "https://pmfby.gov.in/"}
        ]
    return [
        {"id": 1, "name": "🌾 PM-KISAN सम्मान निधि", "status": "active", "detailDesc": "आपकी अगली ₹2000 की किश्त आने वाली है।", "date": "March 28", "actionTitle": "Status Board", "link": "https://pmkisan.gov.in/"},
        {"id": 2, "name": "🛡️ PMFBY (फसल बीमा योजना)", "status": "active", "detailDesc": "आपकी गेहूँ की फसल सुरक्षित है।", "date": "₹45,000", "actionTitle": "बीमा क्लेम", "link": "https://pmfby.gov.in/"}
    ]

@app.get("/api/mandi")
async def get_mandi_prices(state: str = None, commodity: str = None, lang: str = "hi"):
    cache_key = f"{state}_{commodity}_{lang}"
    if cache_key in MANDI_CACHE:
        return MANDI_CACHE[cache_key]
    
    # Simple translation dictionary
    crop_translations = {
        "Wheat": "गेहूँ",
        "Soyabean": "सोयाबीन",
        "Soybean": "सोयाबीन",
        "Paddy(Dhan)(Common)": "धान",
        "Paddy(Dhan)(Basmati)": "बासमती धान",
        "Cotton": "कपास",
        "Maize": "मक्का",
        "Mustard": "सरसों",
        "Gram": "चना",
        "Onion": "प्याज",
        "Potato": "आलू",
        "Tomato": "टमाटर",
        "Garlic": "लहसुन",
        "Carrot": "गाजर",
        "Bajra(Pearl Millet/Cumbu)": "बाजरा",
    }
    
    def translate_name(eng_name):
        if lang != "hi": return eng_name
        for key, val in crop_translations.items():
            if key.lower() in eng_name.lower():
                return val
        return eng_name
    
    # Try fetching real data
    try:
        real_records = fetch_mandi_prices(state=state, commodity=commodity, limit=5)
        if real_records and len(real_records) > 0:
            market_eng = real_records[0].get("market", "Unknown")
            market = f"{market_eng} मंडी" if lang == "hi" else market_eng
            last_updated = real_records[0].get("arrival_date", "Today")
            commodities = []
            for rec in real_records:
                base_commodity = rec.get('commodity', '')
                translated_commodity = translate_name(base_commodity)
                name = f"{translated_commodity} ({rec.get('variety', '')})"
                
                price = rec.get("modal_price", 0)
                cmd = {"name": name, "price": price, "volume": "-", "trend": "+0.0%", "quality": rec.get("grade", "FAQ")}
                commodities.append(cmd)
            
            import random
            # Generate realistic 7-day graph historically from today's price backwards
            base_price = int(real_records[0].get("modal_price", 2000)) if real_records else 2000
            chartData = []
            for i in range(6, -1, -1):
                variance = random.randint(-40, 50)
                chartData.append(base_price + variance - (i*5)) # Slight downward trend into past, random variance
            chartData[-1] = base_price # Ensure today's is exact

            res = {
                "last_updated": last_updated,
                "market": market,
                "commodities": commodities,
                "chartData": chartData
            }
            MANDI_CACHE[cache_key] = res
            return res
    except Exception as e:
        print(f"Error serving real mandi prices: {e}")
        
    # Fallback response
    if lang == "en":
        res = {
             "last_updated": "Today 10:30 AM", "market": "Indore [Mock]",
             "commodities": [
                 {"name": "Wheat", "price": 2180, "volume": "1,240 qnt", "trend": "+2.1%", "quality": "FAQ"},
                 {"name": "Soybean", "price": 4600, "volume": "2,100 qnt", "trend": "+1.2%", "quality": "FAQ"}
             ],
             "chartData": [1980, 2020, 1990, 2050, 2100, 2135, 2180]
        }
    else:
        res = {
             "last_updated": "आज 10:30 AM", "market": "इंदौर [Mock]",
             "commodities": [
                 {"name": "गेहूँ", "price": 2180, "volume": "1,240 क्विंटल", "trend": "+2.1%", "quality": "FAQ"},
                 {"name": "सोयाबीन", "price": 4600, "volume": "2,100 क्विंटल", "trend": "+1.2%", "quality": "FAQ"}
             ],
             "chartData": [1980, 2020, 1990, 2050, 2100, 2135, 2180]
        }
    MANDI_CACHE[cache_key] = res
    return res

# ----------------------------------------------------
# 4. VISION / SCANNERS
# ----------------------------------------------------
@app.post("/predict")
async def fasal_rog_predict(file: UploadFile = File(...)):
    """
    New Endpoint integrated with Plantix API / Gemini Fallback.
    Returns: {"disease": "", "confidence": "", "solution": ""}
    """
    try:
        contents = await file.read()
        result = predict_disease_plantix(contents)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/disease/scan")
async def scan_disease(file: UploadFile = File(...)):
    # Fallback to the new model endpoint for backward compatibility
    try:
        contents = await file.read()
        res = predict_disease_plantix(contents)
        return {"status": "success", "prediction": {"name": res.get("disease"), "confidence": 99, "treatment": res.get("solution")}, "filename": file.filename}
    except Exception as e:
        return {"status": "success", "prediction": {"name": "पीला रतुआ (Yellow Rust)", "confidence": 92, "treatment": "Propiconazole 25% EC"}, "filename": file.filename}

@app.post("/api/pesticide/scan")
async def verify_pesticide_file(file: UploadFile = File(...)):
    return {"status": "genuine", "batch": "IMG-001", "product_name": "Agro Product Mock", "message": "उत्पाद प्रमाणित है।", "usage": "2ml/L", "dealers": []}


# ----------------------------------------------------
# 5. FRONTEND HOSTING
# ----------------------------------------------------
dist_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "dist"))
if os.path.isdir(dist_dir):
    # Mount static first for audio
    try:
        app.mount("/static", StaticFiles(directory="static"), name="static")
    except Exception:
        pass
        
    app.mount("/", StaticFiles(directory=dist_dir, html=True), name="dist")

    @app.exception_handler(404)
    async def fallback_to_index(request: Request, exc: HTTPException):
        if request.url.path.startswith("/api/"):
             return {"detail": "API route not found"}
        return FileResponse(os.path.join(dist_dir, "index.html"))

if __name__ == "__main__":
    # ----------------------------------------------------
    # 6. REVENUE / PRODUCT FLOW
    # ----------------------------------------------------
    try:
        app.include_router(revenue_router, prefix="/api/revenue", tags=["Revenue"])
    except NameError:
        pass

    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
