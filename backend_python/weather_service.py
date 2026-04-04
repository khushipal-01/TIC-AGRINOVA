import os
import requests
from cachetools import TTLCache
from config import config

OPENWEATHER_API_KEY = config.OPENWEATHER_API_KEY
GEMINI_API_KEY = config.GEMINI_API_KEY

def get_gemini_client():
    if not GEMINI_API_KEY:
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

            # Parse prediction graph data and 7-Day Forecast
            graph_data = []
            forecast_array = [{"day": "Today" if lang == "en" else "आज", "icon": icon, "temp": f"{int(data.get('main', {}).get('temp', 0))}°C"}]
            
            if forecast_res.status_code == 200:
                f_data = forecast_res.json().get("list", [])
                
                # Extract points roughly 24h apart for graph and forecast
                # Days 1 to 5 from API
                day_names_hi = ["सोम", "मंगल", "बुध", "गुरु", "शुक्र", "शनि", "रवि"]
                day_names_en = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
                
                import datetime
                base_date = datetime.datetime.now()
                
                for i in range(1, 7): # We want 6 more days to make 7 total
                    target_date = base_date + datetime.timedelta(days=i)
                    day_idx = target_date.weekday()
                    day_name = day_names_en[day_idx] if lang == "en" else day_names_hi[day_idx]
                    
                    # Estimate indexing roughly (every 8 items is 24 hours in OpenWeather)
                    f_index = i * 8
                    if f_index < len(f_data):
                        item = f_data[f_index]
                        date_str = item.get("dt_txt", "").split(" ")[0].split("-")[-1]
                        temp_val = int(item.get("main", {}).get("temp", 0))
                        
                        w_id = item.get("weather", [{}])[0].get("id", 800)
                        f_icon = "☀️"
                        if 200 <= w_id < 300: f_icon = "⛈️"
                        elif 300 <= w_id < 600: f_icon = "🌧️"
                        elif 600 <= w_id < 700: f_icon = "❄️"
                        elif 700 <= w_id < 800: f_icon = "🌫️"
                        elif w_id >= 801: f_icon = "☁️"
                        
                        graph_data.append({"name": f"{date_str}", "temp": temp_val})
                        forecast_array.append({"day": day_name, "icon": f_icon, "temp": f"{temp_val}°C"})
                    else:
                        # Extrapolate day 6 and 7 using the last known value with slight variation
                        last_temp = int(forecast_array[-1]["temp"].replace("°C", ""))
                        new_temp = last_temp + (1 if i % 2 == 0 else -1)
                        f_icon = forecast_array[-1]["icon"]
                        
                        graph_data.append({"name": f"{target_date.day:02d}", "temp": new_temp})
                        forecast_array.append({"day": day_name, "icon": f_icon, "temp": f"{new_temp}°C"})

            # Parse results
            return {
                "city": data.get("name", city),
                "current_temp": str(int(data.get("main", {}).get("temp", 0))),
                "humidity": f"{data.get('main', {}).get('humidity', 0)}%",
                "wind": f"{data.get('wind', {}).get('speed', 0)} km/h",
                "condition": data.get("weather", [{}])[0].get("description", ""),
                "forecast": forecast_array,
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

AI_WEATHER_CACHE = TTLCache(maxsize=100, ttl=3600)

def generate_weather_crop_suggestion(weather_data: dict, crop: str, lang: str = "hi") -> dict:
    fallback_title = "Weather Suggestion" if lang == "en" else "मौसम सुझाव"
    cache_key = f"{weather_data.get('city', '')}_{weather_data.get('current_temp', '')}_{crop}_{lang}"
    if cache_key in AI_WEATHER_CACHE:
        return AI_WEATHER_CACHE[cache_key]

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
        res = {"title": "AI Farming Suggestion" if lang == "en" else "मौसम आधारित AI कृषि सुझाव", "text": response.text.strip()}
        AI_WEATHER_CACHE[cache_key] = res
        return res
    except Exception as e:
        print(f"Gemini Weather Suggestion Error: {e}")
        return {"title": fallback_title, "text": f"Temp in {city} is {temp}°C. Take care of {crop}." if lang == "en" else f"{city} में तापमान {temp}°C है। {crop} की देखभाल करें।"}


