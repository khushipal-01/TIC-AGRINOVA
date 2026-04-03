from google import genai
import os
import time

client = genai.Client(api_key=os.environ.get("GEMINI_API_KEY", "AIzaSyBO4t9arrUy6Qm5Fq87RrHZFtQzDi1bgxc"))

models = [
    "gemini-2.0-flash-lite",
    "gemini-2.0-flash-001",
    "gemini-flash-latest",
    "gemini-2.5-flash-lite"
]

for m in models:
    try:
        print(f"Testing {m}...")
        resp = client.models.generate_content(model=m, contents="hi")
        print(f"SUCCESS with {m}: {resp.text[:30]}")
    except Exception as e:
        print(f"FAILED {m}: {str(e)[:200]}")
    time.sleep(1)
