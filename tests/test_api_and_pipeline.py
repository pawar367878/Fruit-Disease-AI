"""
Automated Test Suite for Image Validation, Quality Checks, Dataset Deduplication,
and FastAPI Endpoint Transparency.
"""

import io
from PIL import Image, ImageDraw
from fastapi.testclient import TestClient

from backend.main import app, check_image_quality
from dataset.prepare_dataset import compute_average_hash

client = TestClient(app)


def _make_jpeg_bytes(sharp: bool = True, size=(256, 256)) -> bytes:
    img = Image.new("RGB", size, color=(70, 120, 60))
    if sharp:
        draw = ImageDraw.Draw(img)
        for i in range(0, size[0], 16):
            draw.rectangle([i, i, i + 10, i + 10], fill=(180, 40, 30))
    buf = io.BytesIO()
    img.save(buf, format="JPEG", quality=92)
    return buf.getvalue()


def test_health_endpoint_reports_honest_model_status():
    res = client.get("/health")
    assert res.status_code == 200
    payload = res.json()
    assert payload["status"] == "ok"
    assert "model_status" in payload


def test_rejects_wrong_file_type():
    res = client.post(
        "/predict",
        files={"file": ("notes.txt", b"not an image", "text/plain")},
    )
    assert res.status_code == 400
    assert "JPEG, PNG, and WEBP" in res.json()["detail"]


def test_detects_uniform_blurry_image():
    uniform_img = Image.new("RGB", (256, 256), color=(110, 110, 110))
    quality = check_image_quality(uniform_img)
    assert quality["is_blurry"] is True
    assert quality["suitable"] is False


def test_untrained_model_never_fakes_prediction():
    sharp_bytes = _make_jpeg_bytes(sharp=True)
    res = client.post(
        "/predict",
        files={"file": ("leaf.jpg", sharp_bytes, "image/jpeg")},
    )
    # Must either run a real trained checkpoint (200) or honestly report 503 Not Trained Yet
    assert res.status_code in (200, 503)
    if res.status_code == 503:
        assert "AI Model Not Trained Yet" in res.json()["detail"]


def test_perceptual_hash_duplicate_detection():
    img_a = Image.new("RGB", (256, 256), color=(50, 140, 60))
    img_b = Image.new("RGB", (256, 256), color=(50, 140, 60))
    assert compute_average_hash(img_a) == compute_average_hash(img_b)
