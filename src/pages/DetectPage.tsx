import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  FileWarning,
  Loader2,
  RotateCw,
  ShieldAlert,
  Upload,
} from 'lucide-react';
import {
  DiseaseDetailRecord,
  LangCode,
  PredictionResult,
} from '../types/app';
import { pickLocalized, UI_TEXT } from '../i18n/translations';
import { useAuth } from '../context/AuthContext';
import { HeatmapViewer } from '../components/HeatmapViewer';
import { SPECIMEN_IMAGES } from '../data/fruitsCatalog';

interface DetectPageProps {
  lang: LangCode;
  onOpenDisease: (slug: string) => void;
  onOpenTreatments: (slug?: string) => void;
  onOpenPrevention: (slug?: string) => void;
}

const SAMPLE_PLATES = [
  { key: 'apple_scab', label: 'Apple Scab Specimen', image: SPECIMEN_IMAGES.appleScab },
  { key: 'mango_anthracnose', label: 'Mango Anthracnose', image: SPECIMEN_IMAGES.mangoAnthracnose },
  { key: 'grape_mildew', label: 'Grape Mildew Specimen', image: SPECIMEN_IMAGES.grapeMildew },
  { key: 'citrus_canker', label: 'Citrus Canker Specimen', image: SPECIMEN_IMAGES.citrusCanker },
  { key: 'pomegranate_blight', label: 'Pomegranate Blight', image: SPECIMEN_IMAGES.pomegranateBlight },
];

export const DetectPage: React.FC<DetectPageProps> = ({
  lang,
  onOpenDisease,
  onOpenTreatments,
  onOpenPrevention,
}) => {
  const t = UI_TEXT[lang];
  const { user, getIdToken, signInWithGoogle } = useAuth();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const inFlightRef = useRef(false);
  const lastModeRef = useRef<'full' | 'severity'>('full');

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedSampleKey, setSelectedSampleKey] = useState<string | null>(null);
  const [localPreview, setLocalPreview] = useState<string>('');
  const [dragOver, setDragOver] = useState(false);
  const [loadingMode, setLoadingMode] = useState<'full' | 'severity' | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [errorRetryable, setErrorRetryable] = useState(false);

  const [prediction, setPrediction] = useState<PredictionResult | null>(null);
  const [matchedDisease, setMatchedDisease] = useState<DiseaseDetailRecord | null>(null);

  const handleFileChosen = (file: File | null) => {
    if (inFlightRef.current) return;
    setErrorMsg(null);
    setErrorRetryable(false);
    if (!file) return;

    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.type)) {
      setErrorMsg('Unsupported file type. Please choose a JPEG, PNG, or WEBP image.');
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setErrorMsg('File exceeds 8 MB limit. Please upload a smaller image.');
      return;
    }

    setSelectedSampleKey(null);
    setSelectedFile(file);
    setPrediction(null);
    setMatchedDisease(null);

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setLocalPreview(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSelectSample = (sampleKey: string, imageUrl: string) => {
    if (inFlightRef.current) return;
    setErrorMsg(null);
    setErrorRetryable(false);
    setSelectedFile(null);
    setSelectedSampleKey(sampleKey);
    setLocalPreview(imageUrl);
    setPrediction(null);
    setMatchedDisease(null);
  };

  const runAnalysis = async (mode: 'full' | 'severity') => {
    // Synchronous ref guard prevents duplicate API calls on rapid double-clicks
    if (inFlightRef.current) return;

    if (!selectedFile && !selectedSampleKey) {
      setErrorMsg('Please upload a fruit or leaf photograph or pick a sample specimen first.');
      setErrorRetryable(false);
      return;
    }

    inFlightRef.current = true;
    lastModeRef.current = mode;
    setErrorMsg(null);
    setErrorRetryable(false);
    setLoadingMode(mode);

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 120_000);

    try {
      const token = await getIdToken();
      const endpoint = mode === 'severity' ? '/api/predict/severity' : '/api/predict';
      let res: Response;

      if (selectedFile) {
        const formData = new FormData();
        formData.append('image', selectedFile);
        formData.append('saveHistory', 'true');
        res = await fetch(endpoint, {
          method: 'POST',
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
          body: formData,
          signal: controller.signal,
        });
      } else {
        res = await fetch(endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({
            sampleKey: selectedSampleKey,
            saveHistory: 'true',
          }),
          signal: controller.signal,
        });
      }

      const rawText = await res.text();
      let data: {
        error?: string;
        code?: string;
        retryable?: boolean;
        prediction?: PredictionResult;
        matchedDisease?: DiseaseDetailRecord | null;
      } = {};
      if (rawText) {
        try {
          data = JSON.parse(rawText);
        } catch {
          setErrorRetryable(res.status >= 500 || res.status === 429);
          throw new Error(
            res.status >= 500 || res.status === 429
              ? 'AI screening is temporarily unavailable due to high server demand. Please try again shortly.'
              : `Server returned an unexpected response (HTTP ${res.status}). Ensure the Express backend is running on http://localhost:3000.`
          );
        }
      }

      if (!res.ok) {
        if (data.code === 'GEMINI_API_KEY_MISSING' || data.code === 'GEMINI_API_KEY_INVALID') {
          setErrorRetryable(false);
          throw new Error(
            data.error ||
              'Server AI screening is not configured yet. Add GEMINI_API_KEY to your server-side .env file and restart npm run dev.'
          );
        }
        const isHighDemand =
          data.code === 'GEMINI_TEMPORARILY_UNAVAILABLE' ||
          data.code === 'GEMINI_QUOTA_EXCEEDED' ||
          data.code === 'GEMINI_EMPTY_RESPONSE' ||
          res.status === 503 ||
          res.status === 429 ||
          res.status === 502 ||
          res.status === 504;
        setErrorRetryable(Boolean(data.retryable || isHighDemand));
        throw new Error(
          isHighDemand
            ? 'AI screening is temporarily unavailable due to high server demand. Please try again shortly.'
            : data.error || `Image analysis failed (HTTP ${res.status}).`
        );
      }

      if (!data.prediction) {
        setErrorRetryable(true);
        throw new Error('Server did not return a prediction payload. Please try again.');
      }

      setPrediction(data.prediction);
      setMatchedDisease(data.matchedDisease || null);
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        setErrorRetryable(true);
        setErrorMsg(
          'AI screening is temporarily unavailable due to high server demand. Please try again shortly.'
        );
      } else {
        if (err instanceof TypeError) {
          setErrorRetryable(true);
        }
        setErrorMsg(
          err instanceof Error
            ? err.message
            : 'AI screening is temporarily unavailable due to high server demand. Please try again shortly.'
        );
      }
    } finally {
      window.clearTimeout(timeoutId);
      inFlightRef.current = false;
      setLoadingMode(null);
    }
  };

  const healthTone = (status: string) => {
    if (status === 'healthy') return 'text-emerald-800';
    if (status === 'diseased') return 'text-red-700';
    return 'text-amber-700';
  };

  const severityTone = (severity: string) => {
    if (severity === 'Healthy') return 'text-emerald-800';
    if (severity === 'Mild') return 'text-amber-700';
    if (severity === 'Moderate') return 'text-orange-700';
    if (severity === 'Severe') return 'text-red-700';
    return 'text-slate-600';
  };

  return (
    <div className="space-y-8 pb-16">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl">
            {t.uploadTitle}
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Real-time fruit identification, image quality validation, disease classification, severity screening, and visual focus heatmap.
          </p>
        </div>
        {!user && (
          <button
            type="button"
            onClick={signInWithGoogle}
            className="whitespace-nowrap shrink-0 rounded-md border border-emerald-800 bg-white px-4 py-2 text-xs font-semibold text-emerald-900 hover:bg-emerald-50"
          >
            {t.signInWithGoogle} to save reports
          </button>
        )}
      </div>

      {/* Main Asymmetric Diagnostic Console */}
      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        {/* Left Column: Upload & Sample Controls */}
        <div className="space-y-6 lg:col-span-5">
          <div className="border border-slate-200 bg-white p-6">
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragOver(false);
                const dropped = e.dataTransfer.files?.[0] ?? null;
                handleFileChosen(dropped);
              }}
              className={`flex flex-col items-center justify-center border border-dashed p-8 text-center transition-colors ${
                dragOver
                  ? 'border-emerald-800 bg-emerald-50/40'
                  : 'border-slate-300 bg-slate-50/60'
              }`}
            >
              {localPreview ? (
                <div className="w-full space-y-3">
                  <div className="aspect-[4/3] w-full overflow-hidden bg-slate-900">
                    <img
                      src={localPreview}
                      alt="Selected specimen preview"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-600">
                    <span className="truncate font-mono">
                      {selectedFile ? selectedFile.name : `Sample: ${selectedSampleKey}`}
                    </span>
                    <button
                      type="button"
                      disabled={loadingMode !== null}
                      onClick={() => fileInputRef.current?.click()}
                      className="whitespace-nowrap shrink-0 font-semibold text-emerald-900 hover:underline disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Change image
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <Upload className="h-8 w-8 text-slate-400" />
                  <p className="mt-3 text-sm font-semibold text-slate-900">{t.uploadDropHint}</p>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                    {t.uploadFormats}
                  </p>
                  <div className="mt-5 flex flex-wrap justify-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-md bg-emerald-900 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
                    >
                      <Camera className="h-3.5 w-3.5" />
                      <span>Select Photo</span>
                    </button>
                  </div>
                </>
              )}

              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => handleFileChosen(e.target.files?.[0] ?? null)}
              />
            </div>

            {errorMsg && (
              <div className="mt-4 flex items-start justify-between gap-3 border border-red-200 bg-red-50 p-3.5 text-xs text-red-800">
                <div className="flex items-start gap-2.5">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span className="leading-relaxed">{errorMsg}</span>
                </div>
                {errorRetryable && (selectedFile || selectedSampleKey) && (
                  <button
                    type="button"
                    disabled={loadingMode !== null}
                    onClick={() => runAnalysis(lastModeRef.current)}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded border border-red-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-red-800 transition-colors hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <RotateCw className="h-3 w-3" />
                    <span>Retry</span>
                  </button>
                )}
              </div>
            )}

            <div className="mt-5 flex flex-wrap gap-3">
              <button
                type="button"
                disabled={loadingMode !== null || (!selectedFile && !selectedSampleKey)}
                onClick={() => runAnalysis('full')}
                className="inline-flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-md bg-emerald-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loadingMode === 'full' && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>{loadingMode === 'full' ? t.analyzingLabel : t.analyzeButton}</span>
              </button>

              <button
                type="button"
                disabled={loadingMode !== null || (!selectedFile && !selectedSampleKey)}
                onClick={() => runAnalysis('severity')}
                className="inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 rounded-md border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loadingMode === 'severity' && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>{t.severityButton}</span>
              </button>
            </div>
          </div>

          {/* Verified Sample Plates */}
          <div className="border border-slate-200 bg-white p-6">
            <h2 className="font-display text-sm font-semibold text-slate-900">
              {t.sampleSpecimensHeading}
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Click any laboratory specimen photo below to run live AI detection and heatmap localization right away.
            </p>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {SAMPLE_PLATES.map((sample) => (
                <button
                  key={sample.key}
                  type="button"
                  disabled={loadingMode !== null}
                  onClick={() => handleSelectSample(sample.key, sample.image)}
                  className={`group overflow-hidden border text-left transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
                    selectedSampleKey === sample.key
                      ? 'border-emerald-800 ring-1 ring-emerald-800'
                      : 'border-slate-200 hover:border-slate-400'
                  }`}
                >
                  <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100">
                    <img
                      src={sample.image}
                      alt={sample.label}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="p-2 text-[11px] font-medium leading-tight text-slate-800">
                    {sample.label}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Live Diagnostic Output & Heatmap */}
        <div className="space-y-6 lg:col-span-7">
          {!prediction && !loadingMode && (
            <div className="border border-slate-200 bg-white p-10 text-center">
              <h2 className="font-display text-lg font-semibold text-slate-900">
                Diagnostic Workstation Ready
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-600">
                Upload a clear photograph of an apple, mango, banana, citrus, grape, guava, pomegranate, papaya, strawberry, or watermelon specimen — or select a reference plate on the left — to run AI analysis.
              </p>
              <div className="mx-auto mt-6 grid max-w-lg grid-cols-3 gap-4 border-t border-slate-200 pt-6 text-left text-xs text-slate-600">
                <div>
                  <div className="font-semibold text-slate-900">1. Quality Gate</div>
                  <p className="mt-1">Checks sharpness, lighting, and rejects non-plant images.</p>
                </div>
                <div>
                  <div className="font-semibold text-slate-900">2. Pathology Match</div>
                  <p className="mt-1">Links findings directly to ICAR-referenced 22-point records.</p>
                </div>
                <div>
                  <div className="font-semibold text-slate-900">3. Visual Focus</div>
                  <p className="mt-1">Renders an explainable heatmap overlay over symptom regions.</p>
                </div>
              </div>
            </div>
          )}

          {loadingMode && (
            <div className="border border-slate-200 bg-white p-12 text-center">
              <Loader2 className="mx-auto h-8 w-8 animate-spin text-emerald-900" />
              <p className="mt-4 font-display text-base font-semibold text-slate-900">
                {t.analyzingLabel}
              </p>
              <p className="mt-1.5 text-xs text-slate-500">
                Validating image suitability, screening fruit &amp; leaf symptoms, estimating severity, and localizing attention bounds...
              </p>
            </div>
          )}

          {prediction && (
            <div className="space-y-6">
              {/* Rejection / Uncertainty Alert */}
              {prediction.healthStatus === 'rejected' && (
                <div className="flex items-start gap-3 border border-amber-300 bg-amber-50 p-5 text-sm text-amber-950">
                  <FileWarning className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
                  <div>
                    <div className="font-semibold">Image Rejected — Not Suitable for Fruit Disease Analysis</div>
                    <p className="mt-1 text-xs leading-relaxed">
                      {prediction.qualityNotes ||
                        'The uploaded photo does not appear to contain a clear fruit or fruit-leaf specimen. Please upload a focused daylight photograph of a fruit or leaf.'}
                    </p>
                  </div>
                </div>
              )}

              {prediction.uncertaintyNote && prediction.healthStatus !== 'rejected' && (
                <div className="flex items-start gap-3 border border-amber-300 bg-amber-50 p-5 text-xs leading-relaxed text-amber-950">
                  <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
                  <div>
                    <div className="font-semibold">Uncertainty &amp; Field Confirmation Notice</div>
                    <p className="mt-1">{prediction.uncertaintyNote}</p>
                  </div>
                </div>
              )}

              {/* Structured Clinical Readout Grid */}
              <div className="border border-slate-200 bg-white">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-6 py-4">
                  <div>
                    <div className="text-xs text-slate-500">
                      {prediction.modelName} · <span className="font-mono tabular-nums">{prediction.inferenceTimeMs} ms</span>
                    </div>
                    <h2 className="mt-0.5 font-display text-xl font-bold text-slate-900">
                      {matchedDisease
                        ? pickLocalized(
                            lang,
                            matchedDisease.diseaseName,
                            matchedDisease.diseaseNameMr,
                            matchedDisease.diseaseNameHi
                          )
                        : prediction.diseaseName}
                    </h2>
                  </div>

                  {prediction.savedToHistory && (
                    <div className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-800">
                      <CheckCircle2 className="h-4 w-4" />
                      <span>Saved to History</span>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 divide-y divide-slate-200 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
                  <div className="p-5">
                    <div className="text-xs text-slate-500">{t.resultFruit}</div>
                    <div className="mt-1 font-display text-base font-semibold text-slate-900">
                      {matchedDisease
                        ? pickLocalized(
                            lang,
                            matchedDisease.fruit.fruitName,
                            matchedDisease.fruit.fruitNameMr,
                            matchedDisease.fruit.fruitNameHi
                          )
                        : prediction.fruitName}
                    </div>
                    <div className="mt-0.5 text-xs text-slate-500">
                      {t.resultSubject}: {prediction.subjectType.replace(/_/g, ' ')}
                    </div>
                  </div>

                  <div className="p-5">
                    <div className="text-xs text-slate-500">{t.resultHealth}</div>
                    <div className={`mt-1 font-display text-base font-semibold uppercase ${healthTone(prediction.healthStatus)}`}>
                      {prediction.healthStatus}
                    </div>
                    <div className="mt-0.5 font-mono text-xs tabular-nums text-slate-600">
                      {t.resultConfidence}: {(prediction.confidenceScore * 100).toFixed(1)}%
                    </div>
                  </div>

                  <div className="col-span-2 border-t border-slate-200 p-5 sm:col-span-1 sm:border-t-0">
                    <div className="text-xs text-slate-500">{t.resultSeverity}</div>
                    <div className={`mt-1 font-display text-base font-semibold ${severityTone(prediction.severityCategory)}`}>
                      {prediction.severityCategory}
                    </div>
                    <div className="mt-0.5 text-xs text-slate-500">
                      {t.resultQuality}: {prediction.imageQualityStatus.replace(/_/g, ' ')}
                    </div>
                  </div>
                </div>

                {/* Observations & Severity Notes */}
                <div className="space-y-4 border-t border-slate-200 px-6 py-5 text-sm leading-relaxed text-slate-700">
                  {prediction.visualObservations && (
                    <div>
                      <div className="text-xs font-semibold text-slate-900">Visual Observations</div>
                      <p className="mt-1">{prediction.visualObservations}</p>
                    </div>
                  )}

                  {prediction.severityExplanation && (
                    <div>
                      <div className="text-xs font-semibold text-slate-900">Severity Notes</div>
                      <p className="mt-1">{prediction.severityExplanation}</p>
                      <p className="mt-1.5 text-xs text-slate-500">{t.severityDisclaimer}</p>
                    </div>
                  )}

                  {prediction.differentialNotes && (
                    <div>
                      <div className="text-xs font-semibold text-slate-900">
                        Visually Similar Conditions &amp; Confirmation Note
                      </div>
                      <p className="mt-1 text-xs text-slate-600">{prediction.differentialNotes}</p>
                    </div>
                  )}
                </div>

                {/* Direct Links into Verified Knowledge Base */}
                {matchedDisease && (
                  <div className="flex flex-wrap items-center gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4">
                    <button
                      type="button"
                      onClick={() => onOpenDisease(matchedDisease.slug)}
                      className="whitespace-nowrap shrink-0 rounded-md bg-emerald-900 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
                    >
                      {t.openFullDiseaseGuide}
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenTreatments(matchedDisease.slug)}
                      className="whitespace-nowrap shrink-0 rounded-md border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                    >
                      {t.openTreatmentGuide}
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenPrevention(matchedDisease.slug)}
                      className="whitespace-nowrap shrink-0 rounded-md border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                    >
                      {t.openPreventionGuide}
                    </button>
                  </div>
                )}
              </div>

              {/* Interactive Explainable Heatmap Viewer */}
              {localPreview && prediction.healthStatus !== 'rejected' && (
                <HeatmapViewer
                  imageSrc={localPreview}
                  regions={prediction.attentionRegions}
                  labels={{
                    title: t.heatmapTitle,
                    original: t.heatmapOriginal,
                    heatmap: t.heatmapMap,
                    overlay: t.heatmapOverlay,
                    disclaimer: t.heatmapDisclaimer,
                  }}
                />
              )}

              {/* Matched Disease Snapshot (Symptoms, Causes, Safety) */}
              {matchedDisease && (
                <div className="border border-slate-200 bg-white p-6 space-y-4">
                  <div>
                    <div className="text-xs text-slate-500">
                      Verified Knowledge Base Record · {matchedDisease.scientificName} · {matchedDisease.diseaseCategory}
                    </div>
                    <h3 className="mt-1 font-display text-lg font-bold text-slate-900">
                      {pickLocalized(lang, matchedDisease.diseaseName, matchedDisease.diseaseNameMr, matchedDisease.diseaseNameHi)}
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 text-sm">
                    <div>
                      <div className="text-xs font-semibold text-slate-900">{t.sections22.symptoms}</div>
                      <p className="mt-1 leading-relaxed text-slate-700">
                        {pickLocalized(lang, matchedDisease.symptoms, matchedDisease.symptomsMr, matchedDisease.symptomsHi)}
                      </p>
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-slate-900">{t.sections22.mainCauses}</div>
                      <p className="mt-1 leading-relaxed text-slate-700">
                        {pickLocalized(lang, matchedDisease.mainCauses, matchedDisease.mainCausesMr, matchedDisease.mainCausesHi)}
                      </p>
                    </div>
                  </div>

                  <div className="border-t border-slate-200 pt-4 text-xs leading-relaxed text-slate-600">
                    <span className="font-semibold text-slate-900">{t.kvkHelplineTitle}: </span>
                    {t.kvkHelplineDesc}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
