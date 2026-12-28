import { GoogleGenAI, Type } from '@google/genai';
import type { AttentionRegion } from '../db/schema.ts';
import { FRUITS_CATALOG } from '../data/fruitsCatalog.ts';
import { DISEASES_CATALOG } from '../data/diseasesCatalog.ts';

export const LIVE_VISION_MODEL =
  (process.env.GEMINI_MODEL || 'gemini-4-hydrogen').trim() || 'gemini-4-hydrogen';

// Compatible non-paid fallback multimodal vision model used only when the primary model
// is temporarily unavailable (HTTP 503, 429, 5xx, or timeout). Set GEMINI_FALLBACK_MODEL=""
// in .env to disable automatic model fallback.
export const FALLBACK_VISION_MODEL =
  process.env.GEMINI_FALLBACK_MODEL !== undefined
    ? process.env.GEMINI_FALLBACK_MODEL.trim()
    : 'gemini-3.1-flash-lite';

export const MAX_RETRY_ATTEMPTS = 3;
const INITIAL_BACKOFF_MS = 600;
const MAX_BACKOFF_MS = 5000;
const REQUEST_TIMEOUT_MS = (() => {
  const raw = Number(process.env.GEMINI_TIMEOUT_MS);
  return Number.isFinite(raw) && raw >= 5000 ? Math.min(raw, 60_000) : 15_000;
})();

export const TEMPORARY_UNAVAILABLE_MESSAGE =
  'AI screening is temporarily unavailable due to high server demand. Please try again shortly.';

const PLACEHOLDER_KEYS = new Set([
  '',
  'MY_GEMINI_API_KEY',
  'YOUR_GEMINI_API_KEY',
  'YOUR_GEMINI_API_KEY_HERE',
  'your_gemini_api_key_here',
  'your_api_key_here',
  'REPLACE_ME',
]);

/**
 * Redacts API keys, bearer tokens, and URL query key parameters before writing error logs.
 */
export function sanitizeLogMessage(raw: unknown): string {
  const text = raw instanceof Error ? `${raw.name}: ${raw.message}` : String(raw);
  return text
    .replace(/AIza[0-9A-Za-z\-_]{10,}/g, '[REDACTED_API_KEY]')
    .replace(/Bearer\s+[A-Za-z0-9\-._~+/]+=*/gi, 'Bearer [REDACTED]')
    .replace(/([?&](?:key|api_key|apiKey)=)[^&\s]+/gi, '$1[REDACTED]');
}

export class GeminiConfigError extends Error {
  public readonly statusCode = 503;
  public readonly code = 'GEMINI_API_KEY_MISSING';
  public readonly retryable = false;

  constructor(message?: string) {
    super(
      message ||
        'AI analysis service is not configured (missing GEMINI_API_KEY on server). Create a server-side .env file from .env.example, set GEMINI_API_KEY, and restart the server.'
    );
    this.name = 'GeminiConfigError';
  }
}

export class GeminiApiError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly retryable: boolean;

  constructor(message: string, statusCode = 502, code = 'GEMINI_API_ERROR', retryable = false) {
    super(message);
    this.name = 'GeminiApiError';
    this.statusCode = statusCode;
    this.code = code;
    this.retryable = retryable;
  }
}

export function getConfiguredGeminiKey(): string | null {
  const raw = (process.env.GEMINI_API_KEY || '').trim();
  if (!raw || PLACEHOLDER_KEYS.has(raw) || raw.toLowerCase().includes('my_gemini_api_key')) {
    return null;
  }
  return raw;
}

export function isGeminiConfigured(): boolean {
  return getConfiguredGeminiKey() !== null;
}

let cachedClient: GoogleGenAI | null = null;
let cachedKeyUsed: string | null = null;

function getGeminiClient(): GoogleGenAI {
  const apiKey = getConfiguredGeminiKey();
  if (!apiKey) {
    throw new GeminiConfigError();
  }
  if (!cachedClient || cachedKeyUsed !== apiKey) {
    cachedClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
        timeout: REQUEST_TIMEOUT_MS,
      },
    });
    cachedKeyUsed = apiKey;
  }
  return cachedClient;
}

export interface VisionDiagnosisOutput {
  isAgriculturalPlantImage: boolean;
  imageQualityStatus: 'good' | 'acceptable' | 'poor_blurry' | 'poor_lighting' | 'invalid_subject';
  qualityNotes: string;
  fruitSlug: string;
  fruitName: string;
  isSupportedFruit: boolean;
  subjectType: 'fruit' | 'leaf' | 'fruit_and_leaf' | 'unknown' | 'invalid';
  healthStatus: 'healthy' | 'diseased' | 'unknown' | 'rejected';
  diseaseSlug: string;
  diseaseName: string;
  confidenceScore: number;
  severityCategory: 'Healthy' | 'Mild' | 'Moderate' | 'Severe' | 'Not Assessed';
  severityExplanation: string;
  visualObservations: string;
  differentialNotes: string;
  uncertaintyNote: string;
  attentionRegions: AttentionRegion[];
  modelName: string;
  inferenceTimeMs: number;
}

export function validateImageMagicBytes(buffer: Buffer): { valid: boolean; mimeType: string | null } {
  if (!buffer || buffer.length < 12) {
    return { valid: false, mimeType: null };
  }
  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { valid: true, mimeType: 'image/jpeg' };
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return { valid: true, mimeType: 'image/png' };
  }
  // WEBP: RIFF....WEBP
  if (
    buffer[0] === 0x52 &&
    buffer[1] === 0x49 &&
    buffer[2] === 0x46 &&
    buffer[3] === 0x46 &&
    buffer[8] === 0x57 &&
    buffer[9] === 0x45 &&
    buffer[10] === 0x42 &&
    buffer[11] === 0x50
  ) {
    return { valid: true, mimeType: 'image/webp' };
  }
  return { valid: false, mimeType: null };
}

const SUPPORTED_FRUITS_LIST = FRUITS_CATALOG.map(
  (f) => `${f.slug} (${f.fruitName} / ${f.scientificName})`
).join('; ');

const CATALOG_DISEASES_LIST = DISEASES_CATALOG.map(
  (d) => `${d.slug} => Fruit: ${d.fruitSlug} | Name: ${d.diseaseName} (${d.scientificName}, ${d.diseaseCategory})`
).join('\n');

function extractHttpStatus(error: unknown): number | null {
  if (!error || typeof error !== 'object') return null;
  const candidate = error as {
    status?: unknown;
    statusCode?: unknown;
    code?: unknown;
    response?: { status?: unknown };
  };
  for (const val of [candidate.status, candidate.statusCode, candidate.response?.status]) {
    if (typeof val === 'number' && val >= 100 && val < 600) {
      return val;
    }
  }
  const msg = error instanceof Error ? error.message : String(error);
  const match = msg.match(/\b(400|401|403|404|408|429|500|502|503|504)\b/);
  return match ? Number(match[1]) : null;
}

function isNonRetryableAuthOrConfigError(error: unknown): boolean {
  const status = extractHttpStatus(error);
  if (status === 400 || status === 401 || status === 403 || status === 404) {
    return true;
  }
  const upper = sanitizeLogMessage(error).toUpperCase();
  return (
    upper.includes('API_KEY_INVALID') ||
    upper.includes('API KEY NOT VALID') ||
    upper.includes('PERMISSION_DENIED') ||
    upper.includes('INVALID_ARGUMENT')
  );
}

function isTemporaryUpstreamError(error: unknown): boolean {
  if (isNonRetryableAuthOrConfigError(error)) {
    return false;
  }
  const status = extractHttpStatus(error);
  if (status === 429 || status === 408 || (status !== null && status >= 500 && status <= 599)) {
    return true;
  }
  const upper = sanitizeLogMessage(error).toUpperCase();
  return (
    upper.includes('UNAVAILABLE') ||
    upper.includes('HIGH DEMAND') ||
    upper.includes('OVERLOADED') ||
    upper.includes('RESOURCE_EXHAUSTED') ||
    upper.includes('RATE LIMIT') ||
    upper.includes('QUOTA') ||
    upper.includes('DEADLINE_EXCEEDED') ||
    upper.includes('ECONNRESET') ||
    upper.includes('ETIMEDOUT') ||
    upper.includes('FETCH FAILED') ||
    upper.includes('TIMED OUT') ||
    upper.includes('ABORTERROR') ||
    upper.includes('ABORTED')
  );
}

function mapUpstreamGeminiError(error: unknown, attemptedModel: string): GeminiApiError {
  const safeMsg = sanitizeLogMessage(error);
  const upper = safeMsg.toUpperCase();
  const status = extractHttpStatus(error);

  if (
    upper.includes('API_KEY_INVALID') ||
    upper.includes('API KEY NOT VALID') ||
    upper.includes('PERMISSION_DENIED') ||
    status === 403 ||
    status === 401
  ) {
    return new GeminiApiError(
      'The configured GEMINI_API_KEY on the server was rejected by the Gemini API. Please verify your API key in the server .env file or runtime Secrets settings and restart the server.',
      503,
      'GEMINI_API_KEY_INVALID',
      false
    );
  }

  if (status === 404 || upper.includes('NOT_FOUND')) {
    return new GeminiApiError(
      `Configured Gemini model "${attemptedModel}" is not available for the current API key. Set a supported model or verify GEMINI_MODEL in .env.`,
      502,
      'GEMINI_MODEL_NOT_FOUND',
      false
    );
  }

  if (
    status === 429 ||
    upper.includes('RESOURCE_EXHAUSTED') ||
    upper.includes('QUOTA') ||
    upper.includes('RATE LIMIT')
  ) {
    return new GeminiApiError(TEMPORARY_UNAVAILABLE_MESSAGE, 429, 'GEMINI_QUOTA_EXCEEDED', true);
  }

  if (
    status === 503 ||
    status === 502 ||
    status === 504 ||
    status === 500 ||
    status === 408 ||
    isTemporaryUpstreamError(error)
  ) {
    return new GeminiApiError(
      TEMPORARY_UNAVAILABLE_MESSAGE,
      503,
      'GEMINI_TEMPORARILY_UNAVAILABLE',
      true
    );
  }

  return new GeminiApiError(TEMPORARY_UNAVAILABLE_MESSAGE, 502, 'GEMINI_UPSTREAM_ERROR', true);
}

function computeBackoffMs(retryNumber: number): number {
  const exponential = Math.min(MAX_BACKOFF_MS, INITIAL_BACKOFF_MS * Math.pow(2, retryNumber - 1));
  const jitter = Math.floor(Math.random() * 250);
  return exponential + jitter;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function callWithTimeout<T>(
  operation: (signal: AbortSignal) => Promise<T>,
  timeoutMs: number
): Promise<T> {
  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;

  try {
    return await Promise.race([
      operation(controller.signal),
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => {
          controller.abort();
          reject(new Error(`AI vision request timed out after ${timeoutMs}ms.`));
        }, timeoutMs);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

async function generateWithRetries<T>(
  modelName: string,
  operation: (signal: AbortSignal) => Promise<T>,
  maxRetries: number
): Promise<T> {
  let lastError: unknown;

  for (let attempt = 0; attempt <= maxRetries; attempt += 1) {
    try {
      return await callWithTimeout(operation, REQUEST_TIMEOUT_MS);
    } catch (error) {
      lastError = error;
      const status = extractHttpStatus(error);
      const retryable = isTemporaryUpstreamError(error);
      const isLastAttempt = attempt >= maxRetries;

      console.warn(
        `[Gemini Vision] Attempt ${attempt + 1}/${maxRetries + 1} failed for model "${modelName}" (status=${status ?? 'n/a'}, retryable=${retryable}): ${sanitizeLogMessage(error)}`
      );

      if (!retryable || isLastAttempt) {
        throw error;
      }

      const delayMs = computeBackoffMs(attempt + 1);
      await sleep(delayMs);
    }
  }

  throw lastError;
}

const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    isAgriculturalPlantImage: { type: Type.BOOLEAN },
    imageQualityStatus: {
      type: Type.STRING,
      description: 'One of: good, acceptable, poor_blurry, poor_lighting, invalid_subject',
    },
    qualityNotes: { type: Type.STRING },
    fruitSlug: { type: Type.STRING },
    fruitName: { type: Type.STRING },
    isSupportedFruit: { type: Type.BOOLEAN },
    subjectType: {
      type: Type.STRING,
      description: 'One of: fruit, leaf, fruit_and_leaf, unknown, invalid',
    },
    healthStatus: {
      type: Type.STRING,
      description: 'One of: healthy, diseased, unknown, rejected',
    },
    diseaseSlug: { type: Type.STRING },
    diseaseName: { type: Type.STRING },
    confidenceScore: {
      type: Type.NUMBER,
      description: 'Conservative visual confidence between 0.0 and 0.99',
    },
    severityCategory: {
      type: Type.STRING,
      description: 'One of: Healthy, Mild, Moderate, Severe, Not Assessed',
    },
    severityExplanation: { type: Type.STRING },
    visualObservations: { type: Type.STRING },
    differentialNotes: { type: Type.STRING },
    uncertaintyNote: { type: Type.STRING },
    attentionRegions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          x: { type: Type.NUMBER },
          y: { type: Type.NUMBER },
          width: { type: Type.NUMBER },
          height: { type: Type.NUMBER },
          intensity: { type: Type.NUMBER },
          label: { type: Type.STRING },
        },
        required: ['x', 'y', 'width', 'height', 'intensity', 'label'],
      },
    },
  },
  required: [
    'isAgriculturalPlantImage',
    'imageQualityStatus',
    'qualityNotes',
    'fruitSlug',
    'fruitName',
    'isSupportedFruit',
    'subjectType',
    'healthStatus',
    'diseaseSlug',
    'diseaseName',
    'confidenceScore',
    'severityCategory',
    'severityExplanation',
    'visualObservations',
    'differentialNotes',
    'uncertaintyNote',
    'attentionRegions',
  ],
};

export async function analyzeFruitOrLeafImage(
  imageBuffer: Buffer,
  mimeType: string,
  focusMode: 'full' | 'severity' = 'full'
): Promise<VisionDiagnosisOutput> {
  const ai = getGeminiClient();

  const startedAt = Date.now();
  const base64Data = imageBuffer.toString('base64');

  const systemInstruction = `You are a strict, scientifically rigorous Plant Pathology & Fruit Disease Vision Screening Assistant for an agricultural engineering platform in India.

MANDATORY SCIENTIFIC & SAFETY RULES:
1. NEVER force unrelated images into a fruit category. If the image shows a person, car, room, document, animal, screenshot, non-plant object, or completely unrecognizable blur, set isAgriculturalPlantImage=false, healthStatus="rejected", fruitSlug="unknown", fruitName="Unsupported / Unrelated Image", diseaseSlug="unknown", diseaseName="Not a Fruit or Leaf Specimen", severityCategory="Not Assessed", and explain clearly in qualityNotes.
2. Check image quality honestly (blur, extreme darkness, tiny distant subject, heavy occlusion). If image quality prevents reliable visual screening, set imageQualityStatus to "poor_blurry" or "poor_lighting", keep confidenceScore low (<0.55), and explain what photo improvements are needed.
3. Only match fruitSlug from the supported catalog list below if clearly identifiable; otherwise set isSupportedFruit=false, fruitSlug="unknown", and name the visible plant/fruit honestly without forcing a catalog match.
4. Only match diseaseSlug from the verified disease catalog below if visual symptoms genuinely match; if visible symptoms suggest a different condition not in the catalog or are visually ambiguous (e.g., viral/vascular/nutrient issues that cannot be confirmed by photo alone), set diseaseSlug="unknown" or keep confidenceScore conservative (<0.65) and clearly state in uncertaintyNote that laboratory or KVK field inspection is required.
5. Severity assessment: assign Healthy (no lesions), Mild (minor isolated spots), Moderate (multiple spreading lesions), Severe (extensive necrosis/cracking/mummification/rot), or Not Assessed (if rejected/uncertain). NEVER claim an exact pixel-measured percentage unless visually obvious as an approximate visual estimate, and always note image-only estimation limitations.
6. Attention regions: return 1 to 4 normalized bounding boxes (x, y, width, height in 0-100 percentage of image dimensions, intensity 0.3-1.0) highlighting the most visually salient symptom areas (lesions, spots, mildew patches, cracks) or healthy fruit/leaf focal area. Return an empty array [] if rejected.
7. NEVER invent pesticide names, dosages, or chemical advice in your visual output (verified treatments are loaded exclusively from the curated PostgreSQL database).

SUPPORTED FRUITS:
${SUPPORTED_FRUITS_LIST}

VERIFIED DISEASE CATALOG SLUGS:
${CATALOG_DISEASES_LIST}`;

  const promptText =
    focusMode === 'severity'
      ? 'Perform a visual plant pathology screening and conservative visible severity assessment on this image. Highlight visible lesion or symptom regions using normalized 0-100 coordinates and explain any visual limitations.'
      : 'Analyze this uploaded image: verify if it is a clear fruit or fruit-leaf photograph, identify the fruit category and plant part, detect whether it appears healthy or shows visible disease symptoms matching the verified catalog, provide conservative visual severity assessment, and locate visible focal regions (0-100 coordinates).';

  const invokeModel = (model: string, abortSignal: AbortSignal) =>
    ai.models.generateContent({
      model,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType,
              data: base64Data,
            },
          },
          { text: promptText },
        ],
      },
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: RESPONSE_SCHEMA,
        abortSignal,
      },
    });

  let response;
  let activeModelUsed = LIVE_VISION_MODEL;
  let usedFallback = false;

  try {
    response = await generateWithRetries(
      LIVE_VISION_MODEL,
      (signal) => invokeModel(LIVE_VISION_MODEL, signal),
      MAX_RETRY_ATTEMPTS
    );
  } catch (primaryError) {
    const canTryFallback =
      Boolean(FALLBACK_VISION_MODEL) &&
      FALLBACK_VISION_MODEL !== LIVE_VISION_MODEL &&
      isTemporaryUpstreamError(primaryError);

    if (!canTryFallback) {
      if (primaryError instanceof GeminiConfigError || primaryError instanceof GeminiApiError) {
        throw primaryError;
      }
      throw mapUpstreamGeminiError(primaryError, LIVE_VISION_MODEL);
    }

    console.warn(
      `[Gemini Vision] Primary model "${LIVE_VISION_MODEL}" remained unavailable after ${MAX_RETRY_ATTEMPTS} retries. Switching to configured fallback model "${FALLBACK_VISION_MODEL}".`
    );

    try {
      response = await generateWithRetries(
        FALLBACK_VISION_MODEL,
        (signal) => invokeModel(FALLBACK_VISION_MODEL, signal),
        1
      );
      activeModelUsed = FALLBACK_VISION_MODEL;
      usedFallback = true;
    } catch (fallbackError) {
      console.error(
        `[Gemini Vision] Fallback model "${FALLBACK_VISION_MODEL}" also failed: ${sanitizeLogMessage(fallbackError)}`
      );
      if (fallbackError instanceof GeminiConfigError || fallbackError instanceof GeminiApiError) {
        throw fallbackError;
      }
      throw mapUpstreamGeminiError(fallbackError, FALLBACK_VISION_MODEL);
    }
  }

  const rawText = (response.text ?? '').trim();
  if (!rawText) {
    throw new GeminiApiError(
      TEMPORARY_UNAVAILABLE_MESSAGE,
      502,
      'GEMINI_EMPTY_RESPONSE',
      true
    );
  }

  let parsed: Omit<VisionDiagnosisOutput, 'modelName' | 'inferenceTimeMs'>;
  try {
    parsed = JSON.parse(rawText) as Omit<VisionDiagnosisOutput, 'modelName' | 'inferenceTimeMs'>;
  } catch {
    throw new GeminiApiError(
      'AI vision model returned an unexpected response format. Please retry the screening.',
      502,
      'GEMINI_INVALID_JSON',
      true
    );
  }

  const validFruitSlugs = new Set(FRUITS_CATALOG.map((f) => f.slug));
  const validDiseaseSlugs = new Set(DISEASES_CATALOG.map((d) => d.slug));

  const clampedConfidence = Math.max(0, Math.min(0.99, Number(parsed.confidenceScore) || 0));
  const normalizedRegions: AttentionRegion[] = Array.isArray(parsed.attentionRegions)
    ? parsed.attentionRegions.slice(0, 5).map((r) => ({
        x: Math.max(0, Math.min(95, Number(r.x) || 0)),
        y: Math.max(0, Math.min(95, Number(r.y) || 0)),
        width: Math.max(5, Math.min(100, Number(r.width) || 20)),
        height: Math.max(5, Math.min(100, Number(r.height) || 20)),
        intensity: Math.max(0.2, Math.min(1, Number(r.intensity) || 0.7)),
        label: String(r.label || 'Focused symptom region').slice(0, 80),
      }))
    : [];

  let finalHealthStatus = parsed.healthStatus;
  let finalUncertaintyNote = parsed.uncertaintyNote || '';

  if (!parsed.isAgriculturalPlantImage || parsed.imageQualityStatus === 'invalid_subject') {
    finalHealthStatus = 'rejected';
  } else if (clampedConfidence < 0.65 && finalHealthStatus !== 'rejected') {
    finalUncertaintyNote =
      finalUncertaintyNote ||
      'Model visual confidence is below 65%. Visual image screening alone cannot confirm this diagnosis; please capture a sharper daylight close-up or consult your nearest Krishi Vigyan Kendra (KVK) for field/laboratory inspection.';
  }

  return {
    isAgriculturalPlantImage: Boolean(parsed.isAgriculturalPlantImage),
    imageQualityStatus: parsed.imageQualityStatus || 'acceptable',
    qualityNotes: parsed.qualityNotes || '',
    fruitSlug: validFruitSlugs.has(parsed.fruitSlug) ? parsed.fruitSlug : 'unknown',
    fruitName: parsed.fruitName || 'Unknown / Unsupported',
    isSupportedFruit: Boolean(parsed.isSupportedFruit) && validFruitSlugs.has(parsed.fruitSlug),
    subjectType: parsed.subjectType || 'unknown',
    healthStatus: finalHealthStatus,
    diseaseSlug: validDiseaseSlugs.has(parsed.diseaseSlug) ? parsed.diseaseSlug : 'unknown',
    diseaseName: parsed.diseaseName || 'Unclassified / Requires Verification',
    confidenceScore: clampedConfidence,
    severityCategory: parsed.severityCategory || 'Not Assessed',
    severityExplanation:
      parsed.severityExplanation ||
      'Severity is an image-based visual estimate only and does not replace calibrated field or laboratory assessment.',
    visualObservations: parsed.visualObservations || '',
    differentialNotes: parsed.differentialNotes || '',
    uncertaintyNote: finalUncertaintyNote,
    attentionRegions: finalHealthStatus === 'rejected' ? [] : normalizedRegions,
    modelName: usedFallback
      ? `Live Vision Screening (${activeModelUsed} fallback)`
      : `Live Vision Screening (${activeModelUsed})`,
    inferenceTimeMs: Date.now() - startedAt,
  };
}
