import { GoogleGenAI, Type } from '@google/genai';
import { AttentionRegion } from '../db/schema.ts';
import { FRUITS_CATALOG } from '../data/fruitsCatalog.ts';
import { DISEASES_CATALOG } from '../data/diseasesCatalog.ts';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

export const LIVE_VISION_MODEL = 'gemini-4-hydrogen';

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

export async function analyzeFruitOrLeafImage(
  imageBuffer: Buffer,
  mimeType: string,
  focusMode: 'full' | 'severity' = 'full'
): Promise<VisionDiagnosisOutput> {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error('AI analysis service is not configured (missing GEMINI_API_KEY on server).');
  }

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

  const response = await ai.models.generateContent({
    model: LIVE_VISION_MODEL,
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
      responseSchema: {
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
      },
    },
  });

  const rawText = (response.text ?? '').trim();
  if (!rawText) {
    throw new Error('AI vision model returned an empty response. Please try again with a clearer image.');
  }

  const parsed = JSON.parse(rawText) as Omit<VisionDiagnosisOutput, 'modelName' | 'inferenceTimeMs'>;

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
    modelName: `Live Vision Screening (${LIVE_VISION_MODEL})`,
    inferenceTimeMs: Date.now() - startedAt,
  };
}
