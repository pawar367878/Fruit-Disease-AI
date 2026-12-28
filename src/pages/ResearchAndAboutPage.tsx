import React, { useEffect, useState } from 'react';
import { CheckCircle2, Info, PhoneCall, ShieldCheck } from 'lucide-react';
import { LangCode, ModelStatusResponse } from '../types/app';
import { UI_TEXT } from '../i18n/translations';

interface ResearchAndAboutPageProps {
  lang: LangCode;
  mode: 'research' | 'about';
  onSwitchMode: (mode: 'research' | 'about') => void;
}

const TEAM_MEMBERS = [
  { index: '01', name: 'Sumit Gunwant Gavali' },
  { index: '02', name: 'Om Shashikant Jade' },
  { index: '03', name: 'Samiksha Navnath Jadhav' },
  { index: '04', name: 'Ankita Virbhadra Bukke' },
];

const SAFETY_RULES = [
  'Never generate fake AI predictions or random confidence scores.',
  'Never pretend an untrained local PyTorch checkpoint is trained.',
  'Never force unrelated or unsupported images into a confirmed fruit class.',
  'Never invent diseases, pesticide brand names, active ingredients, or dosages.',
  'Always display CIB&RC approved label warnings, Pre-Harvest Intervals, and PPE.',
  'Never recommend unsafe chemical tank-mixing or banned antibiotics.',
  'Display explicit uncertainty notices when visual confidence is below 65%.',
  'Clearly state when laboratory PCR, fungal culture, or KVK inspection is required.',
];

export const ResearchAndAboutPage: React.FC<ResearchAndAboutPageProps> = ({
  lang,
  mode,
  onSwitchMode,
}) => {
  const t = UI_TEXT[lang];
  const [modelStatus, setModelStatus] = useState<ModelStatusResponse | null>(null);

  useEffect(() => {
    fetch('/api/models/status')
      .then((r) => r.json())
      .then((data) => setModelStatus(data))
      .catch((err) => console.error('Failed to fetch model status:', err));
  }, []);

  return (
    <div className="space-y-8 pb-16">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl">
            {mode === 'research'
              ? 'AI Models, Deep Learning Pipeline & Explainability'
              : 'About Project & Farmer Help Centre'}
          </h1>
          <p className="mt-1.5 max-w-3xl text-sm text-slate-600">
            {mode === 'research'
              ? 'Transparent status of the live multimodal vision screening engine alongside the complete PyTorch EfficientNetB0, Vision Transformer (ViT), Grad-CAM, and dataset engineering suite.'
              : 'Final Year Engineering Project identity, research team, KVK agricultural guidance, and mandatory AI & pesticide safety standards.'}
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-md bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => onSwitchMode('research')}
            className={`whitespace-nowrap shrink-0 rounded px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              mode === 'research' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            AI Architecture &amp; Status
          </button>
          <button
            type="button"
            onClick={() => onSwitchMode('about')}
            className={`whitespace-nowrap shrink-0 rounded px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              mode === 'about' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            About &amp; Farmer Help
          </button>
        </div>
      </div>

      {mode === 'research' ? (
        <div className="space-y-8">
          {/* Live Inference vs Local PyTorch Transparency */}
          <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="border border-emerald-800/30 bg-white p-6">
              <div
                className={`text-xs font-semibold ${
                  modelStatus?.liveScreeningEngine.status === 'unconfigured'
                    ? 'text-amber-800'
                    : 'text-emerald-900'
                }`}
              >
                {modelStatus?.liveScreeningEngine.status === 'unconfigured'
                  ? 'Live Screening Engine — Setup Required'
                  : 'Active Live Screening Engine'}
              </div>
              <h2 className="mt-1.5 font-display text-lg font-bold text-slate-900">
                {modelStatus?.liveScreeningEngine.name || 'Multimodal Vision Screening'}
              </h2>
              {modelStatus?.liveScreeningEngine.setupNote ? (
                <p className="mt-2 border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-950">
                  {modelStatus.liveScreeningEngine.setupNote}
                </p>
              ) : (
                <p className="mt-2 text-xs leading-relaxed text-slate-600">
                  Powers real-time image quality checks, unrelated-image rejection, fruit/leaf identification, conservative severity screening, and visual attention localization on the Detect page.
                </p>
              )}
              <ul className="mt-4 space-y-1.5 text-xs text-slate-700">
                {(modelStatus?.liveScreeningEngine.capabilities || []).map((cap) => (
                  <li key={cap} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-800" />
                    <span>{cap}</span>
                  </li>
                ))}
              </ul>
            </div>

            {(modelStatus?.customDeepLearningModels || []).map((model) => (
              <div key={model.id} className="border border-slate-200 bg-white p-6">
                <div className="font-mono text-xs text-amber-800">
                  Status: {model.statusLabel}
                </div>
                <h2 className="mt-1.5 font-display text-lg font-bold text-slate-900">
                  {model.name}
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">{model.notes}</p>
                <dl className="mt-4 space-y-2 border-t border-slate-100 pt-3 text-xs">
                  <div>
                    <dt className="text-slate-500">Checkpoint Target</dt>
                    <dd className="font-mono text-[11px] text-slate-800">{model.checkpointPath}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Explainability Method</dt>
                    <dd className="text-slate-800">{model.explainability}</dd>
                  </div>
                </dl>
              </div>
            ))}
          </section>

          {/* Honest Model Comparison Table (No Fabricated Metrics!) */}
          <section className="border border-slate-200 bg-white">
            <div className="border-b border-slate-200 px-6 py-4">
              <h2 className="font-display text-base font-semibold text-slate-900">
                EfficientNetB0 vs. Vision Transformer (ViT-B/16) Evaluation Matrix
              </h2>
              <p className="mt-1 text-xs text-slate-600">
                Per strict scientific integrity rules, benchmark metrics remain &ldquo;Pending Real Training Run&rdquo; until you run <code className="font-mono">training/train_models.py</code> and <code className="font-mono">evaluation/compare_models.py</code> on your labeled agricultural dataset.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Evaluation Metric</th>
                    <th className="px-5 py-3 font-semibold">EfficientNetB0 (Primary)</th>
                    <th className="px-5 py-3 font-semibold">Vision Transformer ViT-B/16 (Secondary)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  <tr>
                    <td className="px-5 py-3 font-medium">Architecture Paradigm</td>
                    <td className="px-5 py-3">Compound-scaled MBConv CNN (~5.3M params) — fast edge/CPU inference</td>
                    <td className="px-5 py-3">16×16 Patch Embeddings + Positional Encoding + Multi-Head Self-Attention (~86M params)</td>
                  </tr>
                  <tr>
                    <td className="px-5 py-3 font-medium">Explainability Module</td>
                    <td className="px-5 py-3">Grad-CAM on final convolutional feature maps (explainability/gradcam.py)</td>
                    <td className="px-5 py-3">Transformer Attention Rollout across encoder blocks</td>
                  </tr>
                  <tr>
                    <td className="px-5 py-3 font-medium">Test Accuracy / Precision / Recall / F1</td>
                    <td className="px-5 py-3 font-mono text-amber-800">AI Model Not Trained Yet (Run evaluation/compare_models.py)</td>
                    <td className="px-5 py-3 font-mono text-amber-800">AI Model Not Trained Yet (Run evaluation/compare_models.py)</td>
                  </tr>
                  <tr>
                    <td className="px-5 py-3 font-medium">Confusion Matrix &amp; Latency</td>
                    <td className="px-5 py-3 font-mono text-slate-500">Generated automatically to evaluation/reports/</td>
                    <td className="px-5 py-3 font-mono text-slate-500">Generated automatically to evaluation/reports/</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          {/* Engineering Modules Included */}
          <section className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            {[
              {
                path: 'dataset/prepare_dataset.py',
                title: 'Dataset Preparation Pipeline',
                desc: 'Validates image integrity, detects duplicates via perceptual hashing, logs source & licence metadata, and creates leakage-free stratified train/val/test splits.',
              },
              {
                path: 'models/ & training/',
                title: 'Transfer Learning & Fine-Tuning',
                desc: 'PyTorch implementations of EfficientNetB0 and ViT-B/16 with AdamW, CosineAnnealingLR, label smoothing, early stopping, and reproducible metric logs.',
              },
              {
                path: 'explainability/gradcam.py',
                title: 'Grad-CAM & Attention Rollout',
                desc: 'Computes convolutional gradients and transformer attention matrices to overlay transparent heatmap visualizations.',
              },
              {
                path: 'backend/main.py & database/',
                title: 'FastAPI + Supabase SQL Suite',
                desc: 'Complete Python FastAPI inference service, Supabase PostgreSQL schema with Row-Level Security (RLS) policies, and pytest validation suite.',
              },
            ].map((mod) => (
              <div key={mod.path} className="border border-slate-200 bg-white p-5">
                <div className="font-mono text-[11px] text-emerald-900">{mod.path}</div>
                <h3 className="mt-1.5 font-display text-sm font-semibold text-slate-900">
                  {mod.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{mod.desc}</p>
              </div>
            ))}
          </section>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Project Identity & Team */}
          <section className="grid grid-cols-1 gap-8 border border-slate-200 bg-white p-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="text-xs font-semibold text-emerald-900">
                Final Year Engineering Project · Artificial Intelligence &amp; Smart Agriculture
              </div>
              <h2 className="mt-2 font-display text-2xl font-bold text-slate-900">
                {t.projectFullTitle}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                An intelligent agricultural assistance platform built to identify fruit categories, screen fruit and fruit-leaf diseases from field images, explain visual symptoms in simple English, Marathi, and Hindi, estimate visible severity conservatively, and connect farmers with verified ICAR, SAU, KVK, and CIB&amp;RC disease management guidance.
              </p>
            </div>

            <div className="border-t border-slate-200 pt-6 lg:col-span-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
              <div className="text-xs font-semibold text-slate-500">Project Team</div>
              <ol className="mt-3 space-y-2.5 text-sm text-slate-900">
                {TEAM_MEMBERS.map((m) => (
                  <li key={m.name} className="flex items-center gap-3">
                    <span className="font-mono text-xs text-slate-400">{m.index}.</span>
                    <span className="font-semibold">{m.name}</span>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          {/* Farmer Help Centre & Official Helplines */}
          <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="border border-slate-200 bg-white p-7">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-900">
                <PhoneCall className="h-4 w-4" />
                <span>Farmer Support &amp; KVK Consultation</span>
              </div>
              <h2 className="mt-2 font-display text-lg font-bold text-slate-900">
                {t.kvkHelplineTitle}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{t.kvkHelplineDesc}</p>
              <dl className="mt-5 space-y-3 border-t border-slate-100 pt-4 text-xs">
                <div>
                  <dt className="font-semibold text-slate-800">Kisan Call Centre (Toll-Free India)</dt>
                  <dd className="mt-0.5 font-mono text-sm font-semibold text-emerald-900">1800-180-1551</dd>
                </div>
                <div>
                  <dt className="font-semibold text-slate-800">ICAR Official Research Institutes</dt>
                  <dd className="mt-0.5 text-slate-600">
                    ICAR-NRCP Solapur (Pomegranate) · ICAR-NRCG Pune (Grapes) · ICAR-CCRI Nagpur (Citrus) · ICAR-CISH Lucknow (Mango &amp; Guava) · ICAR-NRCB Trichy (Banana) · ICAR-CITH Srinagar (Apple)
                  </dd>
                </div>
                <div>
                  <dt className="font-semibold text-slate-800">Official Pesticide Registration Authority</dt>
                  <dd className="mt-0.5 text-slate-600">
                    Directorate of Plant Protection, Quarantine &amp; Storage (PPQS / CIB&amp;RC), Government of India
                  </dd>
                </div>
              </dl>
            </div>

            <div className="border border-slate-200 bg-white p-7">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-900">
                <ShieldCheck className="h-4 w-4" />
                <span>Strict AI &amp; Agricultural Safety Constitution</span>
              </div>
              <h2 className="mt-2 font-display text-lg font-bold text-slate-900">
                Mandatory Scientific Transparency Rules
              </h2>
              <ul className="mt-4 space-y-2.5 text-xs leading-relaxed text-slate-700">
                {SAFETY_RULES.map((rule) => (
                  <li key={rule} className="flex items-start gap-2">
                    <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-800" />
                    <span>{rule}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
