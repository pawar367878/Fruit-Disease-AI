"""
Explainable AI Module: Grad-CAM for EfficientNetB0.

DISCLAIMER:
A Grad-CAM heatmap is an explanation of which visual features influenced the deep learning
model's prediction — it is NOT a laboratory-confirmed histological disease boundary.
"""

from typing import Optional, Tuple

import numpy as np
import torch
import torch.nn as nn
import torch.nn.functional as F
from PIL import Image


class EfficientNetGradCAM:
    def __init__(self, model: nn.Module, target_layer: nn.Module) -> None:
        self.model = model
        self.target_layer = target_layer
        self.activations: Optional[torch.Tensor] = None
        self.gradients: Optional[torch.Tensor] = None

        self._fwd_handle = target_layer.register_forward_hook(self._save_activation)
        self._bwd_handle = target_layer.register_full_backward_hook(self._save_gradient)

    def _save_activation(self, _module: nn.Module, _inp: Tuple, output: torch.Tensor) -> None:
        self.activations = output.detach()

    def _save_gradient(
        self, _module: nn.Module, _grad_inp: Tuple, grad_out: Tuple[torch.Tensor, ...]
    ) -> None:
        self.gradients = grad_out[0].detach()

    def remove_hooks(self) -> None:
        self._fwd_handle.remove()
        self._bwd_handle.remove()

    def generate(
        self, input_tensor: torch.Tensor, target_class_idx: Optional[int] = None
    ) -> Tuple[np.ndarray, int, float]:
        self.model.zero_grad()
        logits = self.model(input_tensor)
        probs = F.softmax(logits, dim=1)

        if target_class_idx is None:
            target_class_idx = int(probs.argmax(dim=1).item())
        confidence = float(probs[0, target_class_idx].item())

        score = logits[0, target_class_idx]
        score.backward()

        assert self.activations is not None and self.gradients is not None
        weights = self.gradients.mean(dim=(2, 3), keepdim=True)
        cam = (weights * self.activations).sum(dim=1, keepdim=True)
        cam = F.relu(cam)
        cam = F.interpolate(
            cam,
            size=(input_tensor.shape[2], input_tensor.shape[3]),
            mode="bilinear",
            align_corners=False,
        )
        cam_np = cam.squeeze().cpu().numpy()
        cam_min, cam_max = cam_np.min(), cam_np.max()
        if cam_max - cam_min > 1e-8:
            cam_np = (cam_np - cam_min) / (cam_max - cam_min)
        else:
            cam_np = np.zeros_like(cam_np)

        return cam_np, target_class_idx, confidence


def blend_heatmap_overlay(
    original_rgb: Image.Image, heatmap_norm: np.ndarray, alpha: float = 0.45
) -> Tuple[Image.Image, Image.Image]:
    """Return (pure_heatmap_image, blended_overlay_image) as PIL RGB images."""
    w, h = original_rgb.size
    hm_resized = np.array(
        Image.fromarray((heatmap_norm * 255).astype(np.uint8)).resize((w, h), Image.Resampling.BILINEAR)
    ) / 255.0

    # Simple false-color thermal ramp (blue -> cyan -> yellow -> red)
    r = np.clip(255 * np.clip((hm_resized - 0.35) / 0.45, 0, 1), 0, 255)
    g = np.clip(255 * (1.0 - np.abs(hm_resized - 0.5) * 2.0), 0, 255)
    b = np.clip(255 * np.clip((0.55 - hm_resized) / 0.55, 0, 1), 0, 255)
    heatmap_rgb = np.stack([r, g, b], axis=-1).astype(np.uint8)

    orig_np = np.array(original_rgb.convert("RGB"), dtype=np.float32)
    overlay_np = np.clip((1.0 - alpha) * orig_np + alpha * heatmap_rgb.astype(np.float32), 0, 255).astype(
        np.uint8
    )

    return Image.fromarray(heatmap_rgb), Image.fromarray(overlay_np)
