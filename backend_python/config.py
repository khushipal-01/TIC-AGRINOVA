import os
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

class Config:
    GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
    APP_NAME = "Agriculture AI Chatbot"
    VERSION = "1.0.0"

config = Config()
