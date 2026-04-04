import json
from config import config
from weather_service import fetch_real_time_weather
from cachetools import TTLCache

try:
    from google import genai
except ImportError:
    pass

CROP_CACHE = TTLCache(maxsize=100, ttl=3600)

def get_gemini_client():
    if not config.GEMINI_API_KEY:
        return None
    return genai.Client(api_key=config.GEMINI_API_KEY)

def generate_crop_recommendation(soil_data: dict, city: str, lang: str = "hi") -> list:
    # 1. Fetch real-time weather based on city
    weather = fetch_real_time_weather(city, lang)
    if not weather:
        weather = {"current_temp": "25", "humidity": "60%", "condition": "Clear"}
        
    temp = weather.get('current_temp', '25')
    humidity = weather.get('humidity', '60%')
    condition = weather.get('condition', 'Clear')
    
    cache_key = f"{soil_data.get('n')}_{soil_data.get('p')}_{soil_data.get('k')}_{soil_data.get('ph')}_{city}_{lang}"
    if cache_key in CROP_CACHE:
        return CROP_CACHE[cache_key]

    client = get_gemini_client()
    
    fallback_result_hi = [
        {"name": "गेहूँ", "reason": "वर्तमान मौसम और मिट्टी आपके क्षेत्र में गेहूँ के लिए अनुकूल है।", "yield": "15-20 क्विंटल/एकड़", "duration": "120-150 दिन"},
        {"name": "सरसों", "reason": "कम पानी की आवश्यकता और अच्छे बाजार भाव के कारण उत्तम विकल्प।", "yield": "8-10 क्विंटल/एकड़", "duration": "100-120 दिन"},
        {"name": "चना", "reason": "यह मिट्टी की उर्वरकता बढ़ाता है और मौसम अनुकूल है।", "yield": "8-12 क्विंटल/एकड़", "duration": "90-110 दिन"}
    ]
    
    fallback_result_en = [
        {"name": "Wheat", "reason": "Ideal given the current soil and weather conditions.", "yield": "15-20 Qtl/acre", "duration": "120-150 days"},
        {"name": "Mustard", "reason": "Requires less water and has high market value.", "yield": "8-10 Qtl/acre", "duration": "100-120 days"},
        {"name": "Gram", "reason": "Improves soil fertility and suits current conditions.", "yield": "8-12 Qtl/acre", "duration": "90-110 days"}
    ]

    fallback = fallback_result_hi if lang == "hi" else fallback_result_en

    if not client:
        return fallback

    lang_instruction = """
    Provide the response strictly in clear Hindi (Devanagari script).
    """ if lang == "hi" else """
    Provide the response strictly in clear English.
    """

    prompt = f"""
    You are an expert Indian Agronomist AI.
    A farmer needs a crop recommendation based on the following data:
    
    Soil Data:
    - Nitrogen (N): {soil_data.get('n', 'Unknown')}
    - Phosphorus (P): {soil_data.get('p', 'Unknown')}
    - Potassium (K): {soil_data.get('k', 'Unknown')}
    - pH Level: {soil_data.get('ph', 'Unknown')}
    
    Weather Data for {city}:
    - Temperature: {temp}°C
    - Humidity: {humidity}
    - Condition: {condition}
    
    Based on this, suggest the TOP 3 most profitable and suitable crops for the farmer.
    {lang_instruction}
    
    CRITICAL: You MUST respond ONLY with a valid JSON array of exactly 3 objects.
    Do not add markdown formatting, do not add ```json inside the string. Just the raw JSON array.
    Format exactly like this:
    [
        {{
            "name": "Crop Name (e.g. Wheat / गेहूँ)",
            "reason": "Why this is a good choice based on the soil/weather (1 short sentence).",
            "yield": "Expected yield per acre (e.g. 15-20 Quintal)",
            "duration": "Growth duration (e.g. 120 Days)"
        }}
    ]
    """

    try:
        response = client.models.generate_content(
            model='gemini-2.5-flash-lite',
            contents=prompt
        )
        
        raw_text = response.text.strip()
        # Clean up markdown if any
        if raw_text.startswith("```json"):
            raw_text = raw_text[7:]
        if raw_text.startswith("```"):
            raw_text = raw_text[3:]
        if raw_text.endswith("```"):
            raw_text = raw_text[:-3]
            
        raw_text = raw_text.strip()
        
        result = json.loads(raw_text)
        CROP_CACHE[cache_key] = result
        return result
    except Exception as e:
        print(f"Gemini Crop Recommendation Error: {e}")
        return fallback
