from fastapi import APIRouter, HTTPException
from models import ChatRequest, ChatResponse, FarmerProfile, ProfileResponse
from services.ai_service import generate_chat_response, save_farmer_profile

router = APIRouter()

@router.api_route("/chat", methods=["POST", "OPTIONS"])
@router.api_route("/chat/", methods=["POST", "OPTIONS"])
async def chat_endpoint(req: ChatRequest = None):
    if req is None or not req.message:
        return ChatResponse(answer="OK", suggestions=[])
    
    res = generate_chat_response(message=req.message, language=req.language, phone=req.phone)
    return ChatResponse(answer=res['answer'], suggestions=res['suggestions'])

@router.post("/farmer-profile", response_model=ProfileResponse)
async def farmer_profile_endpoint(profile: FarmerProfile):
    try:
        save_farmer_profile(profile)
        return ProfileResponse(status="success", message="Farmer profile updated successfully.")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/health")
async def health_check():
    return {"status": "ok", "message": "Agriculture AI Chatbot is running"}
