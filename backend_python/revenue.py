from fastapi import APIRouter, HTTPException, Body
from pydantic import BaseModel
from typing import Optional, List, Dict
from datetime import datetime
import uuid

# If you have firebase-admin installed, uncomment the lines below:
# import firebase_admin
# from firebase_admin import credentials, firestore
# if not firebase_admin._apps:
#     cred = credentials.Certificate("path/to/serviceAccountKey.json")
#     firebase_admin.initialize_app(cred)
# db = firestore.client()

# Note: For hackathon simplicity, if Firestore is not available, 
# you can replace the db calls with in-memory dictionaries.
# The code below uses theoretical db calls based on google-cloud-firestore Python API.
# We'll use a mocked "db" so the app runs without crashing if firestore isn't set up.
class MockFirestore:
    def collection(self, name):
        return MockCollection(name)

class MockCollection:
    def __init__(self, name):
        self.name = name
    def document(self, doc_id=None):
        return MockDocument(doc_id)
    def add(self, data):
        return (None, MockDocument(str(uuid.uuid4())))
    def stream(self):
        return []

class MockDocument:
    def __init__(self, doc_id):
        self.id = doc_id
    def set(self, data):
        pass
    def get(self):
        class MockSnapshot:
            exists = False
            def to_dict(self): return {}
        return MockSnapshot()

# Replace `db = MockFirestore()` with `db = firestore.client()` for actual production
db = MockFirestore()

router = APIRouter()

# --- Schemas ---

class CartItem(BaseModel):
    userId: str
    productId: str
    price: float

class BuyOption(BaseModel):
    userId: str
    selectedOption: str  # e.g., 'company', 'partner', 'nearby_store'

class OrderRequest(BaseModel):
    userId: str

# --- 1. Product Flow Routes ---

@router.post("/cart", summary="Add to cart (Single Product, Overwrite)")
def add_to_cart(item: CartItem):
    """
    Overwrites the user's cart with a single product. 
    Firestore Collection: cart
    """
    try:
        cart_ref = db.collection('cart').document(item.userId)
        cart_ref.set({
            'userId': item.userId,
            'productId': item.productId,
            'price': item.price,
            'updatedAt': datetime.utcnow().isoformat()
        })
        return {"status": "success", "message": "Cart updated successfully.", "cart": item.dict()}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/cart/{user_id}", summary="Get Cart by User ID")
def get_cart(user_id: str):
    """
    Gets the current single-product cart for a user.
    """
    try:
        cart_ref = db.collection('cart').document(user_id)
        doc = cart_ref.get()
        if doc.exists:
            return {"status": "success", "cart": doc.to_dict()}
        else:
            return {"status": "success", "cart": None, "message": "Cart is empty"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/buy-options", summary="Select Buy Option")
def select_buy_option(option: BuyOption):
    """
    Stores the user's selected buying method.
    Firestore Collection: buy_options
    """
    valid_options = ["company", "partner", "nearby_store"]
    if option.selectedOption not in valid_options:
        raise HTTPException(status_code=400, detail=f"Invalid buy option. Must be one of {valid_options}")
    
    try:
        opt_ref = db.collection('buy_options').document(option.userId)
        opt_ref.set({
            'userId': option.userId,
            'selectedOption': option.selectedOption,
            'updatedAt': datetime.utcnow().isoformat()
        })
        return {"status": "success", "message": f"Buy option '{option.selectedOption}' selected successfully."}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/orders", summary="Place Order & Generate Revenue")
def place_order(req: OrderRequest):
    """
    Places an order using cart and buy_options data.
    Calculates a 10% commission and stores it.
    Firestore Collection: orders
    """
    user_id = req.userId
    
    # 1. Fetch Cart Data
    cart_doc = db.collection('cart').document(user_id).get()
    if not cart_doc.exists:
        raise HTTPException(status_code=404, detail="Cart is empty")
    cart_data = cart_doc.to_dict()
    
    # 2. Fetch Buy Option
    opt_doc = db.collection('buy_options').document(user_id).get()
    selected_option = opt_doc.to_dict().get('selectedOption') if opt_doc.exists else "company"
    
    # 3. Calculate Revenue Commission (10%)
    price = float(cart_data.get('price', 0))
    commission = price * 0.10
    
    # 4. Create Order Record
    order_data = {
        'userId': user_id,
        'productId': cart_data.get('productId'),
        'price': price,
        'commission': commission,
        'selectedOption': selected_option,
        'orderDate': datetime.utcnow().isoformat(),
        'status': 'confirmed'
    }
    
    try:
        # Add to orders collection
        db.collection('orders').add(order_data)
        
        # Clear the cart after exact successful order
        db.collection('cart').document(user_id).set({})
        
        return {
            "status": "success", 
            "message": "Order placed successfully", 
            "order": order_data
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# --- 2. Ads System Routes ---

@router.get("/ads", summary="Get Sponsored Ads")
def get_ads(lang: str = "hi"):
    """
    Returns 1-2 sponsored ads (dummy data) for the frontend to display.
    """
    if lang == "en":
        return {
            "status": "success",
            "ads": [
                {
                    "id": "ad_001",
                    "title": "SuperGrow Fertilizer 50kg",
                    "description": "Boost your wheat yield by 20% with organic SuperGrow.",
                    "brand": "AgroPlus",
                    "sponsored": True,
                },
                {
                    "id": "ad_002",
                    "title": "Mahindra Tractors Top Offer",
                    "description": "Get Rs. 50,000 cash back on new tractor bookings.",
                    "brand": "Mahindra",
                    "sponsored": True,
                }
            ]
        }
    else:
        return {
            "status": "success",
            "ads": [
                {
                    "id": "ad_001",
                    "title": "सुपरग्रो उर्वरक (50kg)",
                    "description": "जैविक सुपरग्रो के साथ अपनी उपज को 20% तक बढ़ाएं।",
                    "brand": "AgroPlus",
                    "sponsored": True,
                },
                {
                    "id": "ad_002",
                    "title": "महिंद्रा ट्रैक्टर्स टॉप ऑफर",
                    "description": "नए ट्रैक्टर की बुकिंग पर 50,000 रुपये का कैशबैक पाएं।",
                    "brand": "महिंद्रा",
                    "sponsored": True,
                }
            ]
        }

# --- 3. B2B Revenue Features ---

@router.get("/b2b/featured-products", summary="Get Featured Products")
def get_featured_products(lang: str = "hi"):
    """
    Fetches featured products from the 'featured_products' collection.
    Companies pay to feature these. Contains ~5 premium pesticides.
    """
    try:
        featured = []
        docs = db.collection('featured_products').stream()
        for doc in docs:
            data = doc.to_dict()
            data['id'] = doc.id
            featured.append(data)
            
        if not featured:
            if lang == "hi":
                featured = [
                    {"id": "fp_1", "name": "क्लोरपाइरीफोस 20% EC (कीटनाशक)", "price": 450, "company": "AgroLife"},
                    {"id": "fp_2", "name": "इमिडाक्लोप्रिड 17.8% SL (रस चूसक कीट)", "price": 850, "company": "Bayer"},
                    {"id": "fp_3", "name": "नैनो यूरिया (तरल उर्वरक) 500ml", "price": 240, "company": "IFFCO"},
                    {"id": "fp_4", "name": "बाविस्टिन फफूंदनाशक 500g", "price": 520, "company": "Crystal"},
                    {"id": "fp_5", "name": "मोनोक्रोटोफॉस 36% SL", "price": 600, "company": "Tata Rallis"}
                ]
            else:
                featured = [
                    {"id": "fp_1", "name": "Chlorpyrifos 20% EC (Insecticide)", "price": 450, "company": "AgroLife"},
                    {"id": "fp_2", "name": "Imidacloprid 17.8% SL (Sucking Pests)", "price": 850, "company": "Bayer"},
                    {"id": "fp_3", "name": "Nano Urea (Liquid) 500ml", "price": 240, "company": "IFFCO"},
                    {"id": "fp_4", "name": "Bavistin Fungicide 500g", "price": 520, "company": "Crystal"},
                    {"id": "fp_5", "name": "Monocrotophos 36% SL", "price": 600, "company": "Tata Rallis"}
                ]
            
        return {"status": "success", "featured_products": featured}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/b2b/verified-products", summary="Get Verified Products")
def get_verified_products(lang: str = "hi"):
    """
    Fetches products with 'Trust Badge' from 'verified_products' collection.
    Contains ~5 trusted verified pesticides & fungicides.
    """
    try:
        verified = []
        docs = db.collection('verified_products').stream()
        for doc in docs:
            data = doc.to_dict()
            data['id'] = doc.id
            verified.append(data)
            
        if not verified:
            if lang == "hi":
                verified = [
                    {"id": "vp_1", "name": "नीम का तेल (10000 PPM) 1L", "price": 550, "trust_badge": True},
                    {"id": "vp_2", "name": "मैनकोजेब 75% WP (फफूंदनाशक)", "price": 480, "trust_badge": True},
                    {"id": "vp_3", "name": "साइपरमेथ्रिन 25% EC (कीटनाशक)", "price": 320, "trust_badge": True},
                    {"id": "vp_4", "name": "प्रोफेनोफोस 50% EC", "price": 650, "trust_badge": True},
                    {"id": "vp_5", "name": "सल्फर 80% WDG (फफूंदनाशक)", "price": 290, "trust_badge": True}
                ]
            else:
                verified = [
                    {"id": "vp_1", "name": "Neem Oil Extract (10000 PPM) 1L", "price": 550, "trust_badge": True},
                    {"id": "vp_2", "name": "Mancozeb 75% WP (Fungicide)", "price": 480, "trust_badge": True},
                    {"id": "vp_3", "name": "Cypermethrin 25% EC (Insecticide)", "price": 320, "trust_badge": True},
                    {"id": "vp_4", "name": "Profenofos 50% EC", "price": 650, "trust_badge": True},
                    {"id": "vp_5", "name": "Sulphur 80% WDG", "price": 290, "trust_badge": True}
                ]
            
        return {"status": "success", "verified_products": verified}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
