import os
import io
import numpy as np
from PIL import Image

# We use optional import to not crash if TF isn't available immediately
try:
    from tensorflow.keras.models import load_model
    from tensorflow.keras.preprocessing.image import img_to_array
    import tensorflow as tf
except ImportError:
    tf = None

MODEL_PATH = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'models', 'disease_model.h5')
IMG_SIZE = (224, 224)

# Load Model globally
loaded_model = None

def get_model():
    global loaded_model
    if loaded_model is None:
        if tf and os.path.exists(MODEL_PATH):
            print(f"[INFO] Loading AI model from {MODEL_PATH}")
            loaded_model = load_model(MODEL_PATH)
        else:
            print("[WARN] Model file not found or TF not installed. Ensure train_cnn.py is run.")
    return loaded_model

# Mapping of integer index to disease name (PlantVillage subsets)
CLASS_INDICES = {
    0: "Apple — Scab",
    1: "Tomato — Early Blight",
    2: "Healthy Plant"
}

# Mapping of disease name to solution checklist
SOLUTIONS = {
    "Apple — Scab": "Use fungicides with Captan or Myclobutanil. Remove infected leaves immediately to prevent spread.",
    "Tomato — Early Blight": "Minimize moisture on leaves. Apply copper-based fungicides or Chlorothalonil early.",
    "Healthy Plant": "Your plant is extremely healthy! Continue maintaining current soil moisture and appropriate fertilization."
}

def predict_image(image_bytes: bytes) -> dict:
    """
    Process the uploaded image byte-stream, run CNN prediction,
    and return JSON formatted exactly as requested.
    """
    model = get_model()
    
    # Preprocessing
    try:
        image = Image.open(io.BytesIO(image_bytes))
        if image.mode != "RGB":
            image = image.convert("RGB")
        image = image.resize(IMG_SIZE)
        
        img_array = img_to_array(image)
        img_array = np.expand_dims(img_array, axis=0)
        img_array = img_array / 255.0  # Normalize as done in training
        
    except Exception as e:
        return {
            "disease": "Error reading image",
            "confidence": "0%",
            "solution": "Please upload a valid JPEG/PNG image."
        }

    # Prediction
    if model is None:
        # Mocking to allow frontend development even if training hasn't finished
        mock_class = 1
        confidence = 94.2
        return {
            "disease": CLASS_INDICES[mock_class],
            "confidence": f"{confidence}%",
            "solution": SOLUTIONS[CLASS_INDICES[mock_class]],
            "note": "MOCK RESPONSE (model.h5 not found)"
        }

    try:
        preds = model.predict(img_array)
        class_idx = np.argmax(preds[0])
        confidence_val = float(preds[0][class_idx]) * 100.0
        
        disease_name = CLASS_INDICES.get(class_idx, "Unknown Disease")
        treatment = SOLUTIONS.get(disease_name, "Consult a local agronomist.")
        
        return {
            "disease": disease_name,
            "confidence": f"{confidence_val:.1f}%",
            "solution": treatment
        }
        
    except Exception as e:
        print(f"Prediction Error: {e}")
        return {
            "disease": "Unknown",
            "confidence": "0%",
            "solution": "AI failed to process this image. Try another."
        }
