"""
Model Evaluation & Comparison Script: EfficientNetB0 vs. Vision Transformer (ViT-B/16).

Computes real Accuracy, Macro Precision, Macro Recall, Macro F1, Confusion Matrix,
and average single-image inference latency on the held-out test set.
Strictly refuses to invent metrics if checkpoints are absent.
"""

import argparse
import json
import time
from pathlib import Path
from typing import Dict

import torch
from sklearn.metrics import accuracy_score, confusion_matrix, precision_recall_fscore_support
from torch.utils.data import DataLoader
from torchvision.datasets import ImageFolder

from dataset.prepare_dataset import get_inference_transforms
from models.efficientnet_model import load_efficientnet_checkpoint
from models.vit_model import load_vit_checkpoint


def evaluate_checkpoint(arch: str, ckpt_path: Path, test_dir: Path) -> Dict:
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    if arch == "efficientnet_b0":
        model, class_names, train_metrics = load_efficientnet_checkpoint(ckpt_path, device)
    else:
        model, class_names, train_metrics = load_vit_checkpoint(ckpt_path, device)

    test_ds = ImageFolder(test_dir, transform=get_inference_transforms(224))
    loader = DataLoader(test_ds, batch_size=32, shuffle=False, num_workers=2)

    y_true = []
    y_pred = []
    start = time.perf_counter()

    with torch.no_grad():
        for images, labels in loader:
            images = images.to(device)
            logits = model(images)
            preds = logits.argmax(dim=1).cpu().tolist()
            y_pred.extend(preds)
            y_true.extend(labels.tolist())

    elapsed_ms = (time.perf_counter() - start) * 1000.0
    precision, recall, f1, _ = precision_recall_fscore_support(
        y_true, y_pred, average="macro", zero_division=0
    )

    return {
        "architecture": arch,
        "num_test_samples": len(y_true),
        "accuracy": round(float(accuracy_score(y_true, y_pred)), 5),
        "precision_macro": round(float(precision), 5),
        "recall_macro": round(float(recall), 5),
        "f1_macro": round(float(f1), 5),
        "avg_inference_ms_per_image": round(elapsed_ms / max(1, len(y_true)), 3),
        "training_seconds": train_metrics.get("training_seconds"),
        "classes": class_names,
        "confusion_matrix": confusion_matrix(y_true, y_pred).tolist(),
    }


def main() -> None:
    parser = argparse.ArgumentParser(description="Compare trained EfficientNetB0 and ViT-B/16 models.")
    parser.add_argument("--test-dir", type=Path, default=Path("dataset/processed/test"))
    parser.add_argument("--checkpoint-dir", type=Path, default=Path("models/checkpoints"))
    parser.add_argument("--report-out", type=Path, default=Path("evaluation/reports/model_comparison.json"))
    args = parser.parse_args()

    results = {}
    for arch, fname in [
        ("efficientnet_b0", "efficientnet_b0_best.pt"),
        ("vit_b_16", "vit_base_patch16_best.pt"),
    ]:
        ckpt = args.checkpoint_dir / fname
        if not ckpt.exists():
            results[arch] = {"status": "AI Model Not Trained Yet", "checkpoint": str(ckpt)}
        else:
            results[arch] = evaluate_checkpoint(arch, ckpt, args.test_dir)

    args.report_out.parent.mkdir(parents=True, exist_ok=True)
    args.report_out.write_text(json.dumps(results, indent=2), encoding="utf-8")
    print(f"Saved real evaluation report to {args.report_out}")


if __name__ == "__main__":
    main()
