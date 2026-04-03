from pydantic import BaseModel
from typing import Optional

class ChatRequest(BaseModel):
    message: str
    language: Optional[str] = "en"  # "hi" or "en"
    phone: Optional[str] = None # Helpful for identifying the session

class ChatResponse(BaseModel):
    answer: str
    suggestions: list[str]

class FarmerProfile(BaseModel):
    phone: str
    location: str
    soil_type: str
    crop: str
    season: str

class ProfileResponse(BaseModel):
    status: str
    message: str
