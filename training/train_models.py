"""
Training Pipeline for EfficientNetB0 (Primary) and Vision Transformer ViT-B/16 (Secondary).

Implements:
- Pretrained ImageNet transfer learning + two-stage fine-tuning
- AdamW optimizer + CrossEntropyLoss with label smoothing
- CosineAnnealingLR scheduler + Early Stopping
- Real epoch-by-epoch training & validation metrics saved to JSON (never fabricated)
"""

import argparse
import json
import time
from pathlib import Path
from typing import Dict, Tuple

import torch
import torch.nn as nn
from torch.utils.data import DataLoader
from torchvision.datasets import ImageFolder

from dataset.prepare_dataset import get_inference_transforms, get_train_transforms
from models.efficientnet_model import FruitDiseaseEfficientNetB0, save_efficientnet_checkpoint
from models.vit_model import FruitDiseaseViT, save_vit_checkpoint


def run_epoch(
    model: nn.Module,
    loader: DataLoader,
    criterion: nn.Module,
    device: torch.device,
    optimizer: torch.optim.Optimizer | None = None,
) -> Tuple[float, float]:
    is_train = optimizer is not None
    model.train() if is_train else model.eval()

    running_loss = 0.0
    correct = 0
    total = 0

    with torch.set_grad_enabled(is_train):
        for images, labels in loader:
            images = images.to(device)
            labels = labels.to(device)

            if is_train and optimizer is not None:
                optimizer.zero_grad()

            outputs = model(images)
            loss = criterion(outputs, labels)

            if is_train and optimizer is not None:
                loss.backward()
                optimizer.step()

            running_loss += loss.item() * images.size(0)
            preds = outputs.argmax(dim=1)
            correct += (preds == labels).sum().item()
            total += labels.size(0)

    return running_loss / max(1, total), correct / max(1, total)


def train_model(
    arch: str,
    data_dir: Path,
    checkpoint_dir: Path,
    epochs: int = 15,
    batch_size: int = 32,
    lr: float = 3e-4,
    patience: int = 4,
) -> Dict:
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

    train_ds = ImageFolder(data_dir / "train", transform=get_train_transforms(224))
    val_ds = ImageFolder(data_dir / "val", transform=get_inference_transforms(224))

    train_loader = DataLoader(train_ds, batch_size=batch_size, shuffle=True, num_workers=2)
    val_loader = DataLoader(val_ds, batch_size=batch_size, shuffle=False, num_workers=2)
    class_names = train_ds.classes

    if arch == "efficientnet_b0":
        model: nn.Module = FruitDiseaseEfficientNetB0(len(class_names), pretrained=True, freeze_backbone=True)
        ckpt_path = checkpoint_dir / "efficientnet_b0_best.pt"
    elif arch == "vit_b_16":
        model = FruitDiseaseViT(len(class_names), pretrained=True, freeze_encoder=True)
        ckpt_path = checkpoint_dir / "vit_base_patch16_best.pt"
    else:
        raise ValueError(f"Unsupported architecture: {arch}")

    model.to(device)
    criterion = nn.CrossEntropyLoss(label_smoothing=0.05)
    optimizer = torch.optim.AdamW(filter(lambda p: p.requires_grad, model.parameters()), lr=lr, weight_decay=1e-4)
    scheduler = torch.optim.lr_scheduler.CosineAnnealingLR(optimizer, T_max=epochs)

    best_val_acc = 0.0
    no_improve = 0
    history = []
    start_time = time.perf_counter()

    for epoch in range(1, epochs + 1):
        # Stage 2 fine-tuning after initial head warm-up
        if epoch == max(3, epochs // 3):
            if isinstance(model, FruitDiseaseEfficientNetB0):
                model.unfreeze_top_blocks(num_blocks=3)
            elif isinstance(model, FruitDiseaseViT):
                model.unfreeze_last_encoder_layers(num_layers=4)
            optimizer = torch.optim.AdamW(
                filter(lambda p: p.requires_grad, model.parameters()), lr=lr * 0.25, weight_decay=1e-4
            )
            scheduler = torch.optim.lr_scheduler.CosineAnnealingLR(optimizer, T_max=max(1, epochs - epoch + 1))

        train_loss, train_acc = run_epoch(model, train_loader, criterion, device, optimizer)
        val_loss, val_acc = run_epoch(model, val_loader, criterion, device, None)
        scheduler.step()

        record = {
            "epoch": epoch,
            "train_loss": round(train_loss, 5),
            "train_acc": round(train_acc, 5),
            "val_loss": round(val_loss, 5),
            "val_acc": round(val_acc, 5),
        }
        history.append(record)
        print(f"[{arch}] Epoch {epoch}/{epochs} | train_acc={train_acc:.4f} | val_acc={val_acc:.4f}")

        if val_acc > best_val_acc:
            best_val_acc = val_acc
            no_improve = 0
            metrics = {
                "best_val_acc": round(best_val_acc, 5),
                "training_seconds": round(time.perf_counter() - start_time, 2),
            }
            if isinstance(model, FruitDiseaseEfficientNetB0):
                save_efficientnet_checkpoint(model, class_names, metrics, ckpt_path)
            elif isinstance(model, FruitDiseaseViT):
                save_vit_checkpoint(model, class_names, metrics, ckpt_path)
        else:
            no_improve += 1
            if no_improve >= patience:
                print(f"[{arch}] Early stopping triggered at epoch {epoch}.")
                break

    summary = {
        "architecture": arch,
        "num_classes": len(class_names),
        "class_names": class_names,
        "best_val_acc": round(best_val_acc, 5),
        "total_training_seconds": round(time.perf_counter() - start_time, 2),
        "history": history,
    }
    log_path = checkpoint_dir / f"{arch}_training_log.json"
    log_path.write_text(json.dumps(summary, indent=2), encoding="utf-8")
    return summary


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Train EfficientNetB0 or ViT-B/16 fruit disease classifier.")
    parser.add_argument("--arch", choices=["efficientnet_b0", "vit_b_16"], required=True)
    parser.add_argument("--data-dir", type=Path, default=Path("dataset/processed"))
    parser.add_argument("--checkpoint-dir", type=Path, default=Path("models/checkpoints"))
    parser.add_argument("--epochs", type=int, default=15)
    parser.add_argument("--batch-size", type=int, default=32)
    args = parser.parse_args()
    train_model(args.arch, args.data_dir, args.checkpoint_dir, args.epochs, args.batch_size)
