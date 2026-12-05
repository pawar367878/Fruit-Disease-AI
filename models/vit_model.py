"""
Secondary Research Model: Vision Transformer (ViT-B/16) for Fruit Disease Classification.

Architecture breakdown:
1. Divides 224x224 RGB images into 16x16 non-overlapping patches (14x14 = 196 tokens).
2. Projects patches via linear patch embeddings (conv_proj) and prepends [CLS] token.
3. Adds learnable 1D positional embeddings (encoder.pos_embedding).
4. Applies 12 Transformer Encoder layers with Multi-Head Self-Attention (12 heads).
5. Replaces the classification head for exact verified agricultural disease classes.
"""

from pathlib import Path
from typing import Dict, List, Optional, Tuple

import torch
import torch.nn as nn
from torchvision import models


class FruitDiseaseViT(nn.Module):
    def __init__(
        self,
        num_classes: int,
        pretrained: bool = True,
        dropout_rate: float = 0.2,
        freeze_encoder: bool = True,
    ) -> None:
        super().__init__()
        weights = models.ViT_B_16_Weights.IMAGENET1K_V1 if pretrained else None
        self.vit = models.vit_b_16(weights=weights)

        if freeze_encoder:
            for param in self.vit.conv_proj.parameters():
                param.requires_grad = False
            for param in self.vit.encoder.parameters():
                param.requires_grad = False

        hidden_dim = self.vit.heads.head.in_features
        self.vit.heads = nn.Sequential(
            nn.Dropout(p=dropout_rate),
            nn.Linear(hidden_dim, num_classes),
        )

    def unfreeze_last_encoder_layers(self, num_layers: int = 4) -> None:
        """Unfreeze the final Transformer encoder blocks for stage-2 fine-tuning."""
        layers = self.vit.encoder.layers
        for layer in layers[max(0, len(layers) - num_layers) :]:
            for param in layer.parameters():
                param.requires_grad = True
        for param in self.vit.encoder.ln.parameters():
            param.requires_grad = True

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        return self.vit(x)


def save_vit_checkpoint(
    model: FruitDiseaseViT,
    class_names: List[str],
    metrics: Dict[str, float],
    checkpoint_path: Path,
) -> None:
    checkpoint_path.parent.mkdir(parents=True, exist_ok=True)
    torch.save(
        {
            "architecture": "vit_b_16",
            "class_names": class_names,
            "num_classes": len(class_names),
            "metrics": metrics,
            "state_dict": model.state_dict(),
        },
        checkpoint_path,
    )


def load_vit_checkpoint(
    checkpoint_path: Path, device: Optional[torch.device] = None
) -> Tuple[FruitDiseaseViT, List[str], Dict[str, float]]:
    if not checkpoint_path.exists():
        raise FileNotFoundError(
            f"AI Model Not Trained Yet: Vision Transformer checkpoint not found at {checkpoint_path}"
        )
    device = device or torch.device("cuda" if torch.cuda.is_available() else "cpu")
    payload = torch.load(checkpoint_path, map_location=device, weights_only=False)
    class_names: List[str] = payload["class_names"]
    model = FruitDiseaseViT(
        num_classes=len(class_names), pretrained=False, freeze_encoder=False
    )
    model.load_state_dict(payload["state_dict"])
    model.to(device)
    model.eval()
    return model, class_names, payload.get("metrics", {})
