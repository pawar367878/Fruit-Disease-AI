import React, { useEffect, useRef, useState } from 'react';
import { AttentionRegion } from '../types/app';

interface HeatmapViewerProps {
  imageSrc: string;
  regions: AttentionRegion[];
  labels: {
    title: string;
    original: string;
    heatmap: string;
    overlay: string;
    disclaimer: string;
  };
}

export const HeatmapViewer: React.FC<HeatmapViewerProps> = ({
  imageSrc,
  regions,
  labels,
}) => {
  const [mode, setMode] = useState<'overlay' | 'original' | 'heatmap'>('overlay');
  const [opacity, setOpacity] = useState(0.68);
  const [showBoxes, setShowBoxes] = useState(true);
  const [coords, setCoords] = useState<{ x: number; y: number } | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = 640;
    const h = 480;
    canvas.width = w;
    canvas.height = h;
    ctx.clearRect(0, 0, w, h);

    if (mode === 'heatmap') {
      ctx.fillStyle = '#0B132B';
      ctx.fillRect(0, 0, w, h);
    }

    if (regions.length === 0) {
      return;
    }

    // Build smooth thermal Gaussian activation map on offscreen intensity canvas
    const offscreen = document.createElement('canvas');
    offscreen.width = w;
    offscreen.height = h;
    const octx = offscreen.getContext('2d');
    if (!octx) return;

    octx.clearRect(0, 0, w, h);
    for (const r of regions) {
      const cx = ((r.x + r.width / 2) / 100) * w;
      const cy = ((r.y + r.height / 2) / 100) * h;
      const radius = Math.max(48, (Math.max(r.width, r.height) / 100) * Math.max(w, h) * 0.72);
      const intensity = Math.max(0.25, Math.min(1, r.intensity));

      const grad = octx.createRadialGradient(cx, cy, radius * 0.08, cx, cy, radius);
      grad.addColorStop(0, `rgba(255, 255, 255, ${intensity})`);
      grad.addColorStop(0.5, `rgba(255, 255, 255, ${intensity * 0.55})`);
      grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      octx.fillStyle = grad;
      octx.beginPath();
      octx.arc(cx, cy, radius, 0, Math.PI * 2);
      octx.fill();
    }

    const alphaData = octx.getImageData(0, 0, w, h);
    const out = ctx.createImageData(w, h);
    const src = alphaData.data;
    const dst = out.data;

    // Viridis-to-Inferno scientific false-color thermal ramp
    for (let i = 0; i < src.length; i += 4) {
      const v = src[i + 3] / 255; // 0..1 intensity
      if (v <= 0.02) {
        if (mode === 'heatmap') {
          dst[i] = 15;
          dst[i + 1] = 23;
          dst[i + 2] = 42;
          dst[i + 3] = 255;
        } else {
          dst[i + 3] = 0;
        }
        continue;
      }

      let rCol = 0;
      let gCol = 0;
      let bCol = 0;
      if (v < 0.35) {
        const t = v / 0.35;
        rCol = Math.round(30 + t * 14);
        gCol = Math.round(64 + t * 140);
        bCol = Math.round(175 + t * 40);
      } else if (v < 0.7) {
        const t = (v - 0.35) / 0.35;
        rCol = Math.round(44 + t * 206);
        gCol = Math.round(204 - t * 20);
        bCol = Math.round(215 - t * 185);
      } else {
        const t = (v - 0.7) / 0.3;
        rCol = Math.round(250 - t * 12);
        gCol = Math.round(184 - t * 150);
        bCol = Math.round(30 - t * 18);
      }

      dst[i] = rCol;
      dst[i + 1] = gCol;
      dst[i + 2] = bCol;
      dst[i + 3] = mode === 'heatmap' ? 255 : Math.round(Math.min(255, v * 255 * 1.15));
    }

    ctx.putImageData(out, 0, 0);
  }, [regions, mode]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const xPct = Math.round(((e.clientX - rect.left) / rect.width) * 100);
    const yPct = Math.round(((e.clientY - rect.top) / rect.height) * 100);
    setCoords({ x: Math.max(0, Math.min(100, xPct)), y: Math.max(0, Math.min(100, yPct)) });
  };

  return (
    <div className="border border-slate-200 bg-white">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-3.5">
        <div>
          <h3 className="font-display text-sm font-semibold text-slate-900">{labels.title}</h3>
          <p className="mt-0.5 text-xs text-slate-500">
            {regions.length > 0
              ? `${regions.length} salient region${regions.length === 1 ? '' : 's'} localized`
              : 'No disease lesion focus regions highlighted'}
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-md bg-slate-100 p-1">
          {(['original', 'heatmap', 'overlay'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setMode(tab)}
              className={`whitespace-nowrap shrink-0 rounded px-3 py-1.5 text-xs font-medium transition-colors ${
                mode === tab
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab === 'original'
                ? labels.original
                : tab === 'heatmap'
                  ? labels.heatmap
                  : labels.overlay}
            </button>
          ))}
        </div>
      </div>

      <div
        className="relative aspect-[4/3] w-full cursor-crosshair overflow-hidden bg-slate-950"
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setCoords(null)}
      >
        {mode !== 'heatmap' && imageSrc && (
          <img
            src={imageSrc}
            alt="Uploaded plant specimen"
            referrerPolicy="no-referrer"
            className="h-full w-full object-contain"
          />
        )}

        {mode !== 'original' && (
          <canvas
            ref={canvasRef}
            style={{ opacity: mode === 'heatmap' ? 1 : opacity }}
            className="pointer-events-none absolute inset-0 h-full w-full object-contain transition-opacity duration-150"
          />
        )}

        {showBoxes && mode !== 'original' && regions.length > 0 && (
          <div className="pointer-events-none absolute inset-0">
            {regions.map((r, idx) => (
              <div
                key={`${r.label}-${idx}`}
                style={{
                  left: `${r.x}%`,
                  top: `${r.y}%`,
                  width: `${r.width}%`,
                  height: `${r.height}%`,
                }}
                className="absolute border border-amber-300/90 bg-amber-400/5"
              >
                <span className="absolute -top-5 left-0 max-w-[200px] truncate bg-slate-900/90 px-1.5 py-0.5 font-mono text-[10px] text-amber-200">
                  {idx + 1}. {r.label} ({Math.round(r.intensity * 100)}%)
                </span>
              </div>
            ))}
          </div>
        )}

        {coords && (
          <div className="pointer-events-none absolute right-3 bottom-3 bg-slate-900/85 px-2.5 py-1 font-mono text-[11px] tabular-nums text-slate-200">
            X: {coords.x}% / Y: {coords.y}%
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 bg-slate-50 px-5 py-3">
        <div className="flex items-center gap-3 text-xs text-slate-600">
          <span className="font-mono text-[11px] text-slate-500">Intensity</span>
          <div className="h-2 w-28 rounded-xs bg-gradient-to-r from-[#1e40af] via-[#2cccd7] via-[#f5b41e] to-[#ee2212]" />
          <span className="font-mono text-[11px] text-slate-500">Low — High</span>
        </div>

        <div className="flex items-center gap-4">
          {mode === 'overlay' && (
            <label className="flex items-center gap-2 text-xs text-slate-700">
              <span>Opacity</span>
              <input
                type="range"
                min={0.15}
                max={0.95}
                step={0.05}
                value={opacity}
                onChange={(e) => setOpacity(Number(e.target.value))}
                className="w-24 accent-emerald-800"
              />
              <span className="w-8 font-mono text-[11px] tabular-nums">
                {Math.round(opacity * 100)}%
              </span>
            </label>
          )}
          <label className="flex items-center gap-1.5 text-xs text-slate-700">
            <input
              type="checkbox"
              checked={showBoxes}
              onChange={(e) => setShowBoxes(e.target.checked)}
              className="accent-emerald-800"
            />
            <span>Focus bounds</span>
          </label>
        </div>
      </div>

      <div className="border-t border-slate-200 bg-white px-5 py-3 text-xs leading-relaxed text-slate-600">
        {labels.disclaimer}
      </div>
    </div>
  );
};
