from services.ai_service import generate_chat_response

def test():
    res = generate_chat_response("Hello, is Gemini working?", "en")
    print(res)

if __name__ == "__main__":
    test()
