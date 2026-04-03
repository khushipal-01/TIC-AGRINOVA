from google import genai
from config import config
import json

# Setup Gemini Client
def get_gemini_client():
    if not config.GEMINI_API_KEY or config.GEMINI_API_KEY == "your_gemini_api_key_here":
        return None
    return genai.Client(api_key=config.GEMINI_API_KEY)

# Simple in-memory mock DB for farmer profiles, ideally this should be a DB.
FARMER_PROFILES = {}

def save_farmer_profile(profile_data):
    FARMER_PROFILES[profile_data.phone] = {
        "location": profile_data.location,
        "soil_type": profile_data.soil_type,
        "crop": profile_data.crop,
        "season": profile_data.season
    }
    return True

def get_farmer_profile(phone):
    return FARMER_PROFILES.get(phone, None)

def generate_chat_response(message: str, language: str, phone: str = None) -> dict:
    client = get_gemini_client()
    
    profile = get_farmer_profile(phone) if phone else None
    
    context = ""
    if profile:
        context = f"""
        Farmer Context:
        - Location: {profile.get('location')}
        - Soil Type: {profile.get('soil_type')}
        - Current Crop: {profile.get('crop')}
        - Season: {profile.get('season')}
        Make your advice highly specific to these conditions (weather, soil suitability, and local schemes).
        """
        
    lang_instruction = "Reply ENTIRELY in Hindi (Devanagari script) using simple, natural phrasing." if language == 'hi' else "Reply in clear English."

    system_prompt = f"""You are KhetSaathi, an advanced Agriculture AI Chatbot designed specifically for Indian farmers.
    You are an expert in agronomy, providing practical and localized advice for:
    1. Crop recommendation & health
    2. Fertilizer & pesticide suggestions
    3. Government schemes for farmers in India (e.g. PM-KISAN, PMFBY)
    4. Mandi prices & market dynamics
    5. Weather-based farming strategies
    
    {context}
    
    {lang_instruction}
    
    Keep responses friendly, actionable, and under 4-5 sentences. Include emojis.
    Provide exactly 3 short follow-up questions suggestions the farmer could ask next, separated by the pipe character (|).
    Example Output Format:
    Main response text goes here...
    SUGGESTIONS: Suggestion 1 | Suggestion 2 | Suggestion 3
    """

    if not client:
        # Fallback system if API Key missing
        mock_answer = "नमस्ते! (Hello) I am KhetSaathi AI. Setup Gemini API key to get real answers." if language == 'hi' else "Hello! I am KhetSaathi AI. Setup Gemini API key for real answers."
        return {
            "answer": mock_answer,
            "suggestions": ["आज का मौसम?", "गेहूँ में खाद?", "सरकारी योजनाएं"] if language == 'hi' else ["Today's weather?", "Fertilizer for Wheat?", "Govt Schemes"]
        }

    try:
        response = client.models.generate_content(
            model='gemini-2.5-flash-lite',
            contents=f"{system_prompt}\n\nFarmer Query: {message}"
        )
        
        raw_text = response.text.strip()
        
        # Parse output and suggestions
        answer = raw_text
        suggestions = ["मौसम रिपोर्ट", "मंडी भाव", "फसल बीमारियां"] if language == 'hi' else ["Weather Report", "Mandi Prices", "Crop Diseases"]
        
        if "SUGGESTIONS:" in raw_text:
            parts = raw_text.split("SUGGESTIONS:")
            answer = parts[0].strip()
            sug_raw = parts[1].strip().split('|')
            suggestions = [s.strip() for s in sug_raw if s.strip()][:3]
            
        return {
            "answer": answer,
            "suggestions": suggestions
        }
    except Exception as e:
        print(f"Gemini API Error: {e}")
        return {
            "answer": "सर्वर से कनेक्ट होने में समस्या है। कृपया पुनः प्रयास करें।" if language == 'hi' else "Server error occurred. Please try again later.",
            "suggestions": ["पुनः प्रयास करें"] if language == 'hi' else ["Try again"]
        }
