import os
import numpy as np
import tensorflow as tf
from tensorflow.keras.applications import MobileNetV2
from tensorflow.keras.models import Model
from tensorflow.keras.layers import Dense, GlobalAveragePooling2D, Dropout
from tensorflow.keras.optimizers import Adam
from tensorflow.keras.callbacks import EarlyStopping, ModelCheckpoint, ReduceLROnPlateau

# ==========================================
# HYPERPARAMETERS & CONFIG
# ==========================================
IMG_SIZE = (224, 224)
BATCH_SIZE = 32
EPOCHS = 50  # Increased for real training
NUM_CLASSES = 3  # Example: 0: Apple_scab, 1: Tomato_blight, 2: Healthy
MODEL_SAVE_PATH = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'models', 'disease_model.h5')

# Ensure models directory exists
os.makedirs(os.path.dirname(MODEL_SAVE_PATH), exist_ok=True)

def build_advanced_model(num_classes):
    """
    Builds an immensely strong Transfer Learning Model utilizing MobileNetV2.
    Includes Data Augmentation, Dropout Regularizations, and Fine-Tuning.
    """
    print("[INFO] Loading MobileNetV2 base model...")
    # Advanced Data Augmentation Layer (runs on GPU during training)
    data_augmentation = tf.keras.Sequential([
        tf.keras.layers.RandomFlip('horizontal_and_vertical'),
        tf.keras.layers.RandomRotation(0.2),
        tf.keras.layers.RandomZoom(0.2),
        tf.keras.layers.RandomTranslation(0.1, 0.1)
    ], name="data_augmentation")

    # Base Model Configuration
    base_model = MobileNetV2(weights='imagenet', include_top=False, input_shape=(IMG_SIZE[0], IMG_SIZE[1], 3))
    
    # FINE TUNING: Unfreeze the top layers of the base model
    base_model.trainable = True
    for layer in base_model.layers[:100]:
        layer.trainable = False  # Freeze bottom 100 layers, train the top layers

    # Architecture Assembly
    inputs = tf.keras.Input(shape=(IMG_SIZE[0], IMG_SIZE[1], 3))
    x = data_augmentation(inputs)
    x = tf.keras.applications.mobilenet_v2.preprocess_input(x)
    x = base_model(x, training=False)
    x = GlobalAveragePooling2D()(x)
    
    x = Dense(256, activation='relu')(x)
    x = Dropout(0.4)(x)  # High dropout for generalization
    predictions = Dense(num_classes, activation='softmax')(x)

    model = Model(inputs, predictions)
    
    # Slower learning rate since we are fine-tuning pre-trained weights
    model.compile(optimizer=Adam(learning_rate=1e-4), 
                  loss='sparse_categorical_crossentropy', 
                  metrics=['accuracy'])
    
    return model

def generate_dummy_data(samples=64):
    """
    Generates dummy data to simulate a single epoch for instant model generation.
    When training on the REAL PlantVillage dataset, replace this with:
    train_ds = tf.keras.preprocessing.image_dataset_from_directory('plantvillage/', ...)
    """
    print(f"[INFO] Generating dummy dataset ({samples} samples) for instant model compilation...")
    X_dummy = np.random.rand(samples, IMG_SIZE[0], IMG_SIZE[1], 3).astype('float32')
    Y_dummy = np.random.randint(0, NUM_CLASSES, samples)
    return X_dummy, Y_dummy

if __name__ == "__main__":
    print("=====================================================")
    print("   KHET SAATHI - ADVANCED CNN TRAINING SCRIPT        ")
    print("=====================================================")
    
    model = build_advanced_model(NUM_CLASSES)
    model.summary()
    
    # Load data (dummy for simulation - swap with PlantVillage)
    X_train, Y_train = generate_dummy_data(samples=128)
    
    # Define Advanced Callbacks
    callbacks = [
        EarlyStopping(monitor='loss', patience=5, restore_best_weights=True, verbose=1),
        ModelCheckpoint(MODEL_SAVE_PATH, monitor='accuracy', save_best_only=True, verbose=1),
        ReduceLROnPlateau(monitor='loss', factor=0.2, patience=3, min_lr=1e-6, verbose=1)
    ]
    
    print("\n[INFO] Starting Advanced Training Phase (with callbacks)...")
    model.fit(X_train, Y_train, epochs=EPOCHS, batch_size=BATCH_SIZE, callbacks=callbacks)
    
    print("\n[SUCCESS] Model training complete. Best weights saved automatically via Checkpoint!")
