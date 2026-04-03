# KhetSaathi (खेत साथी) 🌾

KhetSaathi is an advanced, AI-powered agricultural tech platform designed specifically for Indian farmers. It bridging the gap between modern technology and traditional farming by providing real-time data, expert consultations, and voice-assisted problem-solving—all accessible in both Hindi and English.

![Hero Banner](https://images.unsplash.com/photo-1592921870789-04563d55041c?w=1200&h=400&fit=crop)

## 🌟 Key Features

* **🎙️ AI Voice & Text Assistant:** A smart Gemini 2.5-powered ChatGPT-style assistant tailored for Agronomy. Farmers can ask localized questions directly in Hindi or English and get immediate audio/text responses.
* **📈 Real-Time Mandi Prices (AGMARKNET Integration):** Live access to crop pricing across Indian APMC Mandis using the official Data.gov.in AGMARKNET dataset.
* **🌦️ Dynamic Weather Intelligence:** Integrated OpenWeather map forecasts. Provides crucial 5-day trending graphs and AI-generated task suggestions based on current weather patterns (e.g., "Postpone spraying due to rain").
* **🧑‍🔬 Agronomist Expert Panel:** Complete consultation portal allowing farmers to book sessions, chat, or call certified agricultural experts.
* **🩺 Crop Disease & Pesticide Scanners:** (Vision AI module) Identifies plant diseases and authenticates pesticide batches from a simple phone scan.
* **📋 Government Schemes Board:** Aggregates live data and status tracking for crucial schemes like PM-KISAN, KCC, and PMFBY.
* **🌐 Full Bilingual Support:** Seamless UI toggle between English and conversational Hindi to ensure digital inclusivity for rural India.

## 🛠️ Technology Stack

* **Frontend:** React (Vite), Tailwind CSS, Context API, Lucide Icons, Recharts
* **Backend:** Python, FastAPI, Uvicorn 
* **AI & Machine Learning:** Google Gemini 2.5 Flash API (LLM Contextualization)
* **APIs:** 
  * `AGMARKNET (Data.gov.in)` for Market Prices
  * `OpenWeather API` for real-time tracking
* **Design Aesthetic:** Glassmorphism UI, Responsive Mobile-First Architecture, Dynamic Dark/Light mode support.

## 🚀 Getting Started

### Prerequisites
* Node.js (v16+)
* Python (3.9+)

### 1. Backend Setup (FastAPI)
Navigate to the Python backend directory, install requirements and run the FastAPI server:
```bash
cd backend_python
pip install -r requirements.txt

# Create a securely configured .env file inside this folder with your actual keys
# GEMINI_API_KEY="..."
# AGMARKNET_API_KEY="..."
# OPENWEATHER_API_KEY="..."

uvicorn main:app --reload
```
*The API should now be running locally on http://localhost:8000*

### 2. Frontend Setup (React)
Open a new terminal window, install npm dependencies, and start the Vite dev server:
```bash
# In the root KhetSaathi directory
npm install
npm run dev
```
*The app is now accessible at http://localhost:5173*

## 📁 Core Directory Structure
```
khet-sathi/
├── src/                        # React Frontend Source
│   ├── components/             # Reusable UI (Navbar, Sidebar, Widgets)
│   ├── context/                # Multi-language translation & App State logic
│   └── screens/                # Main feature interfaces (Dashboard, Mandi, Voice, Agronomist)
│
├── backend_python/             # FastAPI Backend Service
│   ├── services/               # AI (Gemini), Mandi (Agmarknet), Weather service classes
│   ├── config.py               # Secure Environment Configuration Loader
│   └── main.py                 # Core API Endpoints & Routes setup
│
└── package.json                # Project dependencies and configurations
```

## 🔒 Security Best Practices
- Strict environment variables setup without hardcoded API keys in logic.
- Built-in GitHub Action Push Protections verified.
- Excluded auto-generated TTS audio `.mp3` files from version history for project cleanliness.

## 👨‍💻 Developed For
Built with ❤️ to revolutionize grassroots agriculture monitoring and empower our *"Annadatas"* with modern digital crop intelligence.
