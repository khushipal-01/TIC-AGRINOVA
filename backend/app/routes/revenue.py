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
def get_ads():
    """
    Returns 1-2 sponsored ads (dummy data) for the frontend to display.
    """
    return {
        "status": "success",
        "ads": [
            {
                "id": "ad_001",
                "title": "SuperGrow Fertilizer 50kg",
                "description": "Boost your wheat yield by 20% with organic SuperGrow.",
                "brand": "AgroPlus",
                "sponsored": True,
                "bannerUrl": "https://dummyimage.com/600x200/4CAF50/fff&text=SuperGrow+Fertilizer"
            },
            {
                "id": "ad_002",
                "title": "Mahindra Tractors Top Offer",
                "description": "Get Rs. 50,000 cash back on new tractor bookings.",
                "brand": "Mahindra",
                "sponsored": True,
                "bannerUrl": "https://dummyimage.com/600x200/F44336/fff&text=Mahindra+Tractors"
            }
        ]
    }

# --- 3. B2B Revenue Features ---

@router.get("/b2b/featured-products", summary="Get Featured Products")
def get_featured_products():
    """
    Fetches featured products from the 'featured_products' collection.
    Companies pay to feature these.
    """
    try:
        featured = []
        # In a real app, you would query db.collection('featured_products').stream()
        # For hackathon dummy data fallback:
        docs = db.collection('featured_products').stream()
        for doc in docs:
            data = doc.to_dict()
            data['id'] = doc.id
            featured.append(data)
            
        if not featured:
            # Dummy fallback if collection is empty
            featured = [
                {"id": "fp_1", "name": "Premium High-Yield Seeds", "price": 1200, "company": "SeedCo"}
            ]
            
        return {"status": "success", "featured_products": featured}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/b2b/verified-products", summary="Get Verified Products")
def get_verified_products():
    """
    Fetches products with 'Trust Badge' from 'verified_products' collection.
    """
    try:
        verified = []
        # In a real app, you would query: db.collection('verified_products').stream()
        docs = db.collection('verified_products').stream()
        for doc in docs:
            data = doc.to_dict()
            data['id'] = doc.id
            verified.append(data)
            
        if not verified:
            # Dummy fallback if collection is empty
            verified = [
                {"id": "vp_1", "name": "Organic Pesticide Pack", "price": 850, "trust_badge": True}
            ]
            
        return {"status": "success", "verified_products": verified}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
