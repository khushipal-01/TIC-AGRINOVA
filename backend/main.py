from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routes import revenue

# Initialize FastAPI app
app = FastAPI(
    title="KhetSaathi API",
    description="Backend API for KhetSaathi AI-powered agriculture app",
    version="1.0.0"
)

# Configure CORS for frontend access
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, set this to the frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"message": "Welcome to KhetSaathi API backend!"}

# Future: Register routers
# app.include_router(ai_assistant.router, prefix="/api/ai", tags=["AI"])
# app.include_router(disease_detection.router, prefix="/api/disease", tags=["Disease"])
# app.include_router(weather.router, prefix="/api/weather", tags=["Weather"])
# app.include_router(agronomist.router, prefix="/api/agronomist", tags=["Agronomist"])

app.include_router(revenue.router, prefix="/api/revenue", tags=["Revenue"])
