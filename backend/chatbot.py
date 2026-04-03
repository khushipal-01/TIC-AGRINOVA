import google.generativeai as genai
import os

def get_gemini_response(prompt: str) -> str:
    """Gets AI response from Gemini 1.5 Flash."""
    api_key = os.environ.get("GEMINI_API_KEY")
    if not api_key:
        return "System Error: Please set the GEMINI_API_KEY in the environment."
        
    genai.configure(api_key=api_key)
    
    try:
        model = genai.GenerativeModel('gemini-1.5-flash')
        
        system_instruction = (
            "You are a helpful and kind AI Assistant tailored for agriculture and general questions. "
            "You are fluent in both Hindi and English. "
            "If the user speaks in Hindi, reply entirely in Hindi (using Devanagari script). "
            "If the user speaks in English, reply entirely in English. "
            "Keep your responses concise, clear, and very direct."
        )
        
        response = model.generate_content(
            system_instruction + "\n\nUser: " + prompt
        )
        
        text = response.text.replace('*', '').replace('#', '').strip()
        return text
    except Exception as e:
        print(f"Gemini API Error: {e}")
        return "Sorry, I am having trouble connecting to my brain. Please try again."
