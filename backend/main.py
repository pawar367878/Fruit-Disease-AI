"""
Python FastAPI Backend for Standalone PyTorch Inference (EfficientNetB0 / ViT) & Supabase Integration.

Strict Safety & Transparency:
- Never returns fake predictions or random confidence scores.
- If trained .pt weights are not present in models/checkpoints/, explicitly returns
  HTTP 503 with "AI Model Not Trained Yet".
- Validates file MIME types, image integrity, blurriness (Laplacian variance proxy),
  and enforces confidence uncertainty threshold (< 0.65).
"""

import io
import os
from pathlib import Path
from typing import Dict, Optional

import numpy as np
import torch
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image, ImageOps, UnidentifiedImageError

from dataset.prepare_dataset import get_inference_transforms
from explainability.gradcam import EfficientNetGradCAM
from models.efficientnet_model import load_efficientnet_checkpoint

app = FastAPI(
    title="Fruit Disease Detection and Classification API (FastAPI + PyTorch)",
    version="1.0.0",
)

try:
    from dotenv import load_dotenv

    load_dotenv()
except ImportError:
    pass

ALLOWED_ORIGINS = [
    origin.strip()
    for origin in os.getenv(
        "CORS_ORIGINS", "http://localhost:3000,http://127.0.0.1:3000"
    ).split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type"],
)

EFFICIENTNET_CKPT = Path("models/checkpoints/efficientnet_b0_best.pt")
CONFIDENCE_THRESHOLD = 0.65
MAX_FILE_BYTES = 8 * 1024 * 1024
ALLOWED_MIME = {"image/jpeg", "image/png", "image/webp"}


def check_image_quality(img: Image.Image) -> Dict[str, object]:
    gray = np.asarray(img.convert("L"), dtype=np.float32)
    # Discrete Laplacian variance sharpness estimate
    lap = (
        -4 * gray[1:-1, 1:-1]
        + gray[:-2, 1:-1]
        + gray[2:, 1:-1]
        + gray[1:-1, :-2]
        + gray[1:-1, 2:]
    )
    sharpness = float(lap.var())
    brightness = float(gray.mean())
    is_blurry = sharpness < 35.0
    is_too_dark = brightness < 30.0 or brightness > 240.0
    return {
        "sharpness_score": round(sharpness, 2),
        "mean_brightness": round(brightness, 2),
        "is_blurry": is_blurry,
        "is_poor_lighting": is_too_dark,
        "suitable": not is_blurry and not is_too_dark and min(img.size) >= 128,
    }


def load_validated_image(raw_bytes: bytes, content_type: Optional[str]) -> Image.Image:
    if content_type not in ALLOWED_MIME:
        raise HTTPException(status_code=400, detail="Only JPEG, PNG, and WEBP images are allowed.")
    if len(raw_bytes) > MAX_FILE_BYTES:
        raise HTTPException(status_code=413, detail="Image exceeds 8 MB limit.")
    try:
        img = Image.open(io.BytesIO(raw_bytes))
        return ImageOps.exif_transpose(img).convert("RGB")
    except (UnidentifiedImageError, OSError) as exc:
        raise HTTPException(status_code=400, detail="Invalid or corrupted image file.") from exc


@app.get("/health")
def health() -> Dict[str, object]:
    return {
        "status": "ok",
        "efficientnet_b0_trained": EFFICIENTNET_CKPT.exists(),
        "model_status": "Ready" if EFFICIENTNET_CKPT.exists() else "AI Model Not Trained Yet",
    }


@app.post("/predict")
async def predict(file: UploadFile = File(...)) -> Dict[str, object]:
    raw = await file.read()
    rgb_img = load_validated_image(raw, file.content_type)
    quality = check_image_quality(rgb_img)

    if not quality["suitable"]:
        return {
            "status": "rejected",
            "reason": "Image quality insufficient for reliable disease classification (blurry, poor lighting, or too small).",
            "quality": quality,
        }

    if not EFFICIENTNET_CKPT.exists():
        raise HTTPException(
            status_code=503,
            detail="AI Model Not Trained Yet. Run training/train_models.py on labelled agricultural data to generate models/checkpoints/efficientnet_b0_best.pt.",
        )

    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    model, class_names, _ = load_efficientnet_checkpoint(EFFICIENTNET_CKPT, device)
    tensor = get_inference_transforms(224)(rgb_img).unsqueeze(0).to(device)

    gradcam = EfficientNetGradCAM(model, model.get_gradcam_target_layer())
    try:
        _, pred_idx, confidence = gradcam.generate(tensor)
    finally:
        gradcam.remove_hooks()

    predicted_label = class_names[pred_idx]
    uncertain = confidence < CONFIDENCE_THRESHOLD

    return {
        "status": "uncertain" if uncertain else "classified",
        "predicted_class": "Unknown / Low Confidence" if uncertain else predicted_label,
        "top_candidate_class": predicted_label,
        "confidence_score": round(confidence, 4),
        "model_name": "EfficientNetB0",
        "quality": quality,
        "disclaimer": (
            "Grad-CAM visualizes regions influencing the neural network and is not a confirmed histological disease boundary. "
            "Consult a qualified agricultural officer or KVK before chemical application."
        ),
    }


@app.post("/predict/severity")
async def predict_severity() -> Dict[str, str]:
    raise HTTPException(
        status_code=501,
        detail=(
            "Dedicated pixel-level severity segmentation model is not trained yet. "
            "Use the live web application screening console for conservative visual severity categorization."
        ),
    )
