import os
import json
import urllib.request
import urllib.parse
import sys

# Add parent dir to path if needed or just use try/except
try:
    from config import config
except ImportError:
    import sys
    sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    from config import config

AGMARKNET_API_KEY = config.AGMARKNET_API_KEY
RESOURCE_ID = "9ef84268-d588-465a-a308-a864a43d0070"

def fetch_mandi_prices(state=None, commodity=None, limit=5):
    """
    Fetch live Mandi prices from Data.gov.in AGMARKNET dataset.
    """
    if not AGMARKNET_API_KEY:
        return None

    base_url = f"https://api.data.gov.in/resource/{RESOURCE_ID}?api-key={AGMARKNET_API_KEY}&format=json&limit={limit}"
    
    filters = []
    if state:
        filters.append(f"filters[state]={urllib.parse.quote(state)}")
    if commodity:
        filters.append(f"filters[commodity]={urllib.parse.quote(commodity)}")
        
    if filters:
        base_url += "&" + "&".join(filters)

    try:
        req = urllib.request.Request(base_url, headers={'User-Agent': 'Mozilla/5.0'})
        with urllib.request.urlopen(req, timeout=5) as response:
            data = json.loads(response.read().decode('utf-8'))
            records = data.get('records', [])
            return records
    except Exception as e:
        print(f"Error fetching AGMARKNET data: {e}")
        return None

def format_mandi_records_for_chat(records, language="hi"):
    if not records:
        return "क्षमा करें, अभी कोई ताज़ा मंडी भाव उपलब्ध नहीं है।" if language == "hi" else "Sorry, live mandi prices are currently unavailable."
        
    lines = ["तज़ा मंडी भाव (Live Mandi Prices):"] if language == "hi" else ["Live Mandi Prices:"]
    for r in records:
        market = r.get('market', '')
        commodity = r.get('commodity', '')
        modal_price = r.get('modal_price', '')
        date = r.get('arrival_date', '')
        
        if language == "hi":
            lines.append(f"- {commodity} ({market}): ₹{modal_price}/क्विंटल (Date: {date})")
        else:
            lines.append(f"- {commodity} in {market}: ₹{modal_price}/Quintal (On {date})")
            
    return "\n".join(lines)
