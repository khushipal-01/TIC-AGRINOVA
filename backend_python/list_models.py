from google import genai
import os

client = genai.Client(api_key=os.environ.get("GEMINI_API_KEY", "AIzaSyBO4t9arrUy6Qm5Fq87RrHZFtQzDi1bgxc"))
for m in client.models.list():
    if "flash" in m.name:
        print(f"Model ID: {m.name}")
