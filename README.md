# Khet Saathi (खेत साथी) 🌾
*A Next-Generation Digital Ecosystem for Indian Farmers*

**Khet Saathi** (developed as part of the **TIC-AGRINOVA** initiative) is an advanced, AI-driven agricultural platform designed from the ground up to empower Indian farmers. By bridging the gap between cutting-edge technology and grassroots farming, Khet Saathi provides real-time, hyper-local insights directly to the farmer's smartphone in both **Hindi** and **English**.

This platform moves beyond simple data display, functioning as an intelligent "Agronomist in your pocket." 

---

## 🌍 Live Production Links

* **Frontend (Vercel):** [https://tic-agrinova-79q2a4mcv-khushi-pals-projects-13512332.vercel.app](https://tic-agrinova-79q2a4mcv-khushi-pals-projects-13512332.vercel.app)
* **Backend API (Render):** [https://khet-sathi.onrender.com/docs](https://khet-sathi.onrender.com/docs)
* **Render Service ID:** `srv-d78lerua2pns73dlj6ig`

---

## 🚀 Core Features

### 🌱 AI Crop Advisor (फसल सलाहकार)
* **Smart Recommendations:** Input your soil's N, P, K, and pH values, and the AI evaluates current weather conditions to suggest the most profitable and suitable crops.
* **Soil Health Index:** Get continuous feedback on your soil's macro-nutrient balance and long-term viability.

### 🦠 Crop Disease Detection & Treatment (बीमारी जाँच)
* **Live Camera Scanning:** Capture photos of diseased leaves directly from your browser.
* **Dual-Engine AI Analysis:** Powered by advanced Gemini Vision models (and integrated with specialized agricultural APIs) to diagnose pests, nutrient deficiencies, and diseases.
* **Actionable Cures:** Instantly receive treatment plans and direct links to authentic pesticides.

### 📈 Smart Mandi Prices & Analytics (मंडी भाव)
* **Live AGMARKNET Integration:** Fetch real-time market prices for hundreds of crops across Indian APMC Mandis.
* **7-Day Trend Analysis:** Visual graphs plotting price fluctuations over the past week.
* **Profit Calculator & AI Alerts:** The AI combines weather forecasts and price trends to advise you whether to *sell now* or *hold*, helping maximize profits.

### 🗣️ Multilingual Voice Assistant (वॉइस असिस्टेंट)
* **Talk to Your App:** Ask agricultural questions verbally in Hindi or English.
* **Deep Agronomy Context:** Powered by Gemini 2.5, the assistant understands local farming terminologies and delivers crisp, accurate, text-to-speech enabled advice.

### 🛍️ Khet Saathi Bazaar (खेत साथी बाज़ार)
* **Verified Store:** Purchase authentic seeds, fertilizers, and equipment.
* **Fake Product Alerts:** Built-in verification warnings to protect farmers from counterfeit agricultural inputs.
* **Direct Dealer Connect:** Call local dealers directly through the platform.

### 🧑‍🔬 Expert Agronomist Panel (विशेषज्ञ परामर्श)
* **Human-in-the-Loop:** When AI isn't enough, easily book a call or farm visit with certified agronomists.
* **Live Chat & Call:** Seamless communication channels to share farm reports and get personalized guidance.

### 🌦️ Dynamic Weather Tracker & Task Planner
* **Hyper-Local Forecasts:** Integrated with OpenWeather to deliver precise 5-day temperature and rainfall predictions.
* **"What to do today?":** Instead of just showing weather, Khet Saathi tells you what it means: *"Rain expected at 2 PM, do not spray pesticides today."*

### 📋 Government Schemes Portal (सरकारी योजनाएं)
* **Centralized Dashboard:** Easily check eligibility and track application statuses for PM-KISAN, PMFBY, and KCC (Kisan Credit Card).

---

## 🛠️ Technology Architecture

Khet Saathi uses a highly scalable and decoupled architecture:

* **Frontend:** React.js powered by Vite, utilizing Tailwind CSS for a premium Glassmorphic, mobile-first UI. Integrated with Recharts for data visualization and Lucide for intuitive iconography.
* **Backend Engine:** Python, FastAPI, and Uvicorn for asynchronous requests and high-speed inferences.
* **Artificial Intelligence:** Google Gemini 2.5 Flash for deep reasoning, automated advisory, and natural language processing.
* **Data Sources:** 
  * `Data.gov.in (AGMARKNET)` for Live Mandi Prices.
  * `OpenWeather API` for real-time and forecasted climatic data.
* **Version Control & CI/CD:** Maintained on GitHub under `TIC-AGRINOVA`.

---

## ⚙️ Local Development Setup

To run Khet Saathi locally on your machine, follow these steps:

### Prerequisites
* **Node.js** (v18+)
* **Python** (3.9+)

### Installation

**1. Clone the Repository:**
```bash
git clone https://github.com/khushipal-01/TIC-AGRINOVA.git
cd TIC-AGRINOVA
```

**2. Setup Backend (FastAPI):**
```bash
cd backend_python
pip install -r requirements.txt

# Create a .env file locally with your API keys:
# GEMINI_API_KEY="your_key"
# AGMARKNET_API_KEY="your_key"
# OPENWEATHER_API_KEY="your_key"
```

**3. Setup Frontend (React):**
```bash
# Return to the root directory
cd ..
npm install
```

**4. Run the Full Stack:**
Khet Saathi comes with a concurrent startup script to boot both the frontend and backend simultaneously:
```bash
npm run start:all
```
* **Frontend:** http://localhost:5173
* **Backend Docs:** http://localhost:8000/docs

---

## 🤝 Open Innovation & Contribution

Khet Saathi is built with the spirit of collaborative innovation to revolutionize grassroots agriculture.
Contributions, issues, and feature requests are highly welcome. 

**Developed proudly for the Indian Farmer ("Annadata").**
