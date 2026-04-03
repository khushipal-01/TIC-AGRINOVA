import os
import requests
from dotenv import load_dotenv

load_dotenv()

OPENWEATHER_API_KEY = os.getenv("OPENWEATHER_API_KEY", "")
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")

def get_gemini_client():
    if not GEMINI_API_KEY or GEMINI_API_KEY == "your_gemini_api_key_here":
        return None
    try:
        from google import genai
        return genai.Client(api_key=GEMINI_API_KEY)
    except ImportError:
        return None

def fetch_real_time_weather(city: str, lang: str = "hi"):
    if not city:
        city = "Delhi" # default fallback
        
    try:
        # 1. Fetch Current Weather
        current_url = f"https://api.openweathermap.org/data/2.5/weather?q={city}&appid={OPENWEATHER_API_KEY}&units=metric&lang={lang}"
        current_res = requests.get(current_url, timeout=10)
        
        # 2. Fetch 5-day Forecast for Graph
        forecast_url = f"https://api.openweathermap.org/data/2.5/forecast?q={city}&appid={OPENWEATHER_API_KEY}&units=metric&lang={lang}"
        forecast_res = requests.get(forecast_url, timeout=10)

        if current_res.status_code == 200:
            data = current_res.json()
            
            # Icon mapping
            weather_id = data.get("weather", [{}])[0].get("id", 800)
            icon = "☀️"
            if 200 <= weather_id < 300: icon = "⛈️"
            elif 300 <= weather_id < 600: icon = "🌧️"
            elif 600 <= weather_id < 700: icon = "❄️"
            elif 700 <= weather_id < 800: icon = "🌫️"
            elif weather_id >= 801: icon = "☁️"

            # Parse prediction graph data
            graph_data = []
            if forecast_res.status_code == 200:
                f_data = forecast_res.json().get("list", [])
                # Extract 5 points roughly 24h apart (0, 8, 16, 24, 32)
                for index in [0, 8, 16, 24, 32]:
                    if index < len(f_data):
                        item = f_data[index]
                        # Use dt_txt e.g., '2023-04-12 12:00:00'
                        date_str = item.get("dt_txt", "").split(" ")[0].split("-")[-1] # just get day
                        temp_val = int(item.get("main", {}).get("temp", 0))
                        graph_data.append({"name": f"{date_str}", "temp": temp_val})

            # Parse results
            return {
                "city": data.get("name", city),
                "current_temp": str(int(data.get("main", {}).get("temp", 0))),
                "humidity": f"{data.get('main', {}).get('humidity', 0)}%",
                "wind": f"{data.get('wind', {}).get('speed', 0)} km/h",
                "condition": data.get("weather", [{}])[0].get("description", ""),
                "forecast": [{"day": "Today" if lang == "en" else "आज", "icon": icon, "temp": f"{int(data.get('main', {}).get('temp', 0))}°C"}],
                "score_factors": {
                    "moisture": "Optimal" if 40 <= data.get('main', {}).get('humidity', 0) <= 70 else "High/Low",
                    "pest_risk": "High" if data.get('main', {}).get('humidity', 0) > 75 and data.get('main', {}).get('temp', 0) > 25 else "Low", 
                },
                "graphData": graph_data
            }
        else:
            return None
    except Exception as e:
        print(f"Weather API Error: {e}")
        return None

def generate_weather_crop_suggestion(weather_data: dict, crop: str, lang: str = "hi") -> dict:
    fallback_title = "Weather Suggestion" if lang == "en" else "मौसम सुझाव"
    if not weather_data:
        return {"title": fallback_title, "text": "Maintain soil moisture and use fertilizer accordingly." if lang == "en" else "खेत की नमी बनाए रखें और उर्वरक का प्रयोग करें।"}
    
    city = weather_data.get("city", "City")
    temp = weather_data.get("current_temp", "25")
    condition = weather_data.get("condition", "Clear")
    
    if not crop:
        crop = "your crop" if lang == "en" else "आपकी फसल"

    client = get_gemini_client()
    if not client:
        return {
            "title": fallback_title,
            "text": f"Current temp in {city} is {temp}°C ({condition}). Please check irrigation for {crop}." if lang == "en" else f"{city} में आज तापमान {temp}°C है ({condition})। {crop} के लिए यह मौसम अनुकूल है। सिंचाई की व्यवस्था जांचें।"
        }

    lang_instruction = """
    Provide the answer EXCLUSIVELY in clear Hindi. DO NOT USE ANY ENGLISH WORDS.
    Example: 'आज तापमान 30°C है। अपनी फसल में यूरिया डालने का यह सही समय है।'
    """ if lang == "hi" else """
    Provide the answer EXCLUSIVELY in English. DO NOT USE ANY HINDI WORDS.
    Example: 'The temperature is 30°C today. It is the right time to apply urea to your crop.'
    """

    prompt = f"""
    You are an expert Indian Agronomist AI.
    Current Weather in {city}: {temp}°C, Condition: {condition}.
    Farmer's Crop: {crop}.
    
    Give exactly ONE short, practical farming suggestion (2 sentences max) based on this weather and crop.
    {lang_instruction}
    Start with the text directly.
    """

    try:
        response = client.models.generate_content(
            model='gemini-2.5-flash-lite',
            contents=prompt
        )
        return {"title": "AI Farming Suggestion" if lang == "en" else "मौसम आधारित AI कृषि सुझाव", "text": response.text.strip()}
    except Exception as e:
        print(f"Gemini Weather Suggestion Error: {e}")
        return {"title": fallback_title, "text": f"Temp in {city} is {temp}°C. Take care of {crop}." if lang == "en" else f"{city} में तापमान {temp}°C है। {crop} की देखभाल करें।"}


