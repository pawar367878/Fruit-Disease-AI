"""
Primary Deep Learning Model: EfficientNetB0 for Fruit & Fruit-Leaf Disease Classification.

Why EfficientNetB0 is suitable for agricultural image classification:
- Compound scaling balances depth, width, and input resolution (224x224) efficiently.
- ~5.3M parameters enable fast training on university GPUs and low-latency CPU/edge inference
  for real-world farmer deployment without sacrificing fine-grained lesion texture extraction.
- Clear final convolutional feature block (model.features[-1]) integrates cleanly with Grad-CAM.
"""

from pathlib import Path
from typing import Dict, List, Optional, Tuple

import torch
import torch.nn as nn
from torchvision import models


class FruitDiseaseEfficientNetB0(nn.Module):
    def __init__(
        self,
        num_classes: int,
        pretrained: bool = True,
        dropout_rate: float = 0.3,
        freeze_backbone: bool = True,
    ) -> None:
        super().__init__()
        weights = models.EfficientNet_B0_Weights.IMAGENET1K_V1 if pretrained else None
        self.backbone = models.efficientnet_b0(weights=weights)

        if freeze_backbone:
            for param in self.backbone.features.parameters():
                param.requires_grad = False

        in_features = self.backbone.classifier[1].in_features
        self.backbone.classifier = nn.Sequential(
            nn.Dropout(p=dropout_rate, inplace=True),
            nn.Linear(in_features, num_classes),
        )

    def unfreeze_top_blocks(self, num_blocks: int = 3) -> None:
        """Unfreeze the final convolutional blocks for stage-2 fine-tuning."""
        total_blocks = len(self.backbone.features)
        start_idx = max(0, total_blocks - num_blocks)
        for idx in range(start_idx, total_blocks):
            for param in self.backbone.features[idx].parameters():
                param.requires_grad = True

    def get_gradcam_target_layer(self) -> nn.Module:
        """Return final convolutional block for Grad-CAM saliency maps."""
        return self.backbone.features[-1]

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        return self.backbone(x)


def save_efficientnet_checkpoint(
    model: FruitDiseaseEfficientNetB0,
    class_names: List[str],
    metrics: Dict[str, float],
    checkpoint_path: Path,
) -> None:
    checkpoint_path.parent.mkdir(parents=True, exist_ok=True)
    torch.save(
        {
            "architecture": "efficientnet_b0",
            "class_names": class_names,
            "num_classes": len(class_names),
            "metrics": metrics,
            "state_dict": model.state_dict(),
        },
        checkpoint_path,
    )


def load_efficientnet_checkpoint(
    checkpoint_path: Path, device: Optional[torch.device] = None
) -> Tuple[FruitDiseaseEfficientNetB0, List[str], Dict[str, float]]:
    if not checkpoint_path.exists():
        raise FileNotFoundError(
            f"AI Model Not Trained Yet: EfficientNetB0 checkpoint not found at {checkpoint_path}"
        )
    device = device or torch.device("cuda" if torch.cuda.is_available() else "cpu")
    payload = torch.load(checkpoint_path, map_location=device, weights_only=False)
    class_names: List[str] = payload["class_names"]
    model = FruitDiseaseEfficientNetB0(
        num_classes=len(class_names), pretrained=False, freeze_backbone=False
    )
    model.load_state_dict(payload["state_dict"])
    model.to(device)
    model.eval()
    return model, class_names, payload.get("metrics", {})
