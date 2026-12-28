// MUST BE FIRST: loads .env and .env.local before any service modules initialize
import './src/lib/env.ts';

import express, { type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import multer from 'multer';
import { fileURLToPath } from 'url';
import { optionalAuth, requireAuth, type AuthRequest } from './src/middleware/auth.ts';
import { isDatabaseConfigured } from './src/db/index.ts';
import { getUserByUid, updateUserProfile } from './src/db/users.ts';
import {
  getDiseaseDetailByIdOrSlug,
  getPreventionForDisease,
  getTreatmentsForDisease,
  listAllFruits,
  listAllTreatmentsWithDisease,
  listDiseases,
} from './src/db/knowledgeRepo.ts';
import {
  deleteUserPrediction,
  getUserDashboardStats,
  getUserPredictionById,
  listUserPredictions,
  savePrediction,
} from './src/db/predictionsRepo.ts';
import {
  analyzeFruitOrLeafImage,
  FALLBACK_VISION_MODEL,
  GeminiApiError,
  GeminiConfigError,
  isGeminiConfigured,
  LIVE_VISION_MODEL,
  sanitizeLogMessage,
  validateImageMagicBytes,
} from './src/lib/aiAnalyzer.ts';
import { SPECIMEN_IMAGES } from './src/data/fruitsCatalog.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

// Build safe CORS origin allowlist for local development & configured APP_URL
function getAllowedOrigins(): Set<string> {
  const origins = new Set<string>([
    `http://localhost:${PORT}`,
    `http://127.0.0.1:${PORT}`,
    'http://localhost:3000',
    'http://127.0.0.1:3000',
  ]);
  if (process.env.APP_URL) {
    origins.add(process.env.APP_URL.trim().replace(/\/$/, ''));
  }
  if (process.env.CORS_ORIGINS) {
    for (const item of process.env.CORS_ORIGINS.split(',')) {
      const cleaned = item.trim().replace(/\/$/, '');
      if (cleaned) origins.add(cleaned);
    }
  }
  return origins;
}

// Simple in-memory rate limiter for prediction routes (20 requests / minute per IP)
const predictRateMap = new Map<string, { count: number; resetAt: number }>();
const RATE_WINDOW_MS = 60_000;
const RATE_MAX_REQUESTS = 20;

function checkPredictRateLimit(req: Request, res: Response): boolean {
  const key = req.ip || 'unknown';
  const now = Date.now();
  const entry = predictRateMap.get(key);
  if (!entry || now > entry.resetAt) {
    predictRateMap.set(key, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return true;
  }
  if (entry.count >= RATE_MAX_REQUESTS) {
    res.status(429).json({
      error: 'Too many image analysis requests. Please wait a minute before trying again.',
    });
    return false;
  }
  entry.count += 1;
  return true;
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 8 * 1024 * 1024, // 8 MB max upload
    files: 1,
  },
});

const SAMPLE_SPECIMEN_MAP: Record<string, string> = {
  apple_scab: SPECIMEN_IMAGES.appleScab,
  mango_anthracnose: SPECIMEN_IMAGES.mangoAnthracnose,
  grape_mildew: SPECIMEN_IMAGES.grapeMildew,
  citrus_canker: SPECIMEN_IMAGES.citrusCanker,
  pomegranate_blight: SPECIMEN_IMAGES.pomegranateBlight,
};

async function probeOptionalFastApiStatus(): Promise<{
  configured: boolean;
  url: string | null;
  reachable: boolean;
  modelStatus: string;
}> {
  const rawUrl = (process.env.PYTHON_API_URL || '').trim().replace(/\/$/, '');
  if (!rawUrl) {
    return {
      configured: false,
      url: null,
      reachable: false,
      modelStatus: 'Optional standalone FastAPI service not configured (PYTHON_API_URL unset).',
    };
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 1500);
    const res = await fetch(`${rawUrl}/health`, { signal: controller.signal });
    clearTimeout(timer);
    if (res.ok) {
      const json = (await res.json()) as { model_status?: string };
      return {
        configured: true,
        url: rawUrl,
        reachable: true,
        modelStatus: json.model_status || 'AI Model Not Trained Yet',
      };
    }
    return {
      configured: true,
      url: rawUrl,
      reachable: false,
      modelStatus: `FastAPI returned HTTP ${res.status}`,
    };
  } catch {
    return {
      configured: true,
      url: rawUrl,
      reachable: false,
      modelStatus: 'FastAPI service offline (start with uvicorn backend.main:app --port 8000)',
    };
  }
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '2mb' }));

  const allowedOrigins = getAllowedOrigins();

  // Security headers + allowlisted CORS safe for localhost & iframe preview
  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');

    const origin = req.headers.origin;
    if (origin && allowedOrigins.has(origin.replace(/\/$/, ''))) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Credentials', 'true');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type');
    }

    if (req.method === 'OPTIONS') {
      return res.sendStatus(204);
    }
    return next();
  });

  // ================= HEALTH & MODEL STATUS =================
  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'Fruit Disease Detection and Classification System',
      geminiConfigured: isGeminiConfigured(),
      geminiModel: LIVE_VISION_MODEL,
      geminiFallbackModel: FALLBACK_VISION_MODEL || null,
      databaseConfigured: isDatabaseConfigured(),
      timestamp: new Date().toISOString(),
    });
  });

  app.get('/api/models/status', async (_req, res) => {
    const efficientNetWeightsExist = fs.existsSync(
      path.resolve(__dirname, 'models/checkpoints/efficientnet_b0_best.pt')
    );
    const vitWeightsExist = fs.existsSync(
      path.resolve(__dirname, 'models/checkpoints/vit_base_patch16_best.pt')
    );
    const geminiReady = isGeminiConfigured();
    const fastApiService = await probeOptionalFastApiStatus();

    res.json({
      liveScreeningEngine: {
        name: `Multimodal Vision Screening (${LIVE_VISION_MODEL})`,
        status: geminiReady ? 'active' : 'unconfigured',
        setupNote: geminiReady
          ? null
          : 'GEMINI_API_KEY is not configured on the server. Copy .env.example to .env, set GEMINI_API_KEY, and restart the server.',
        type: 'Live Server-Side Multimodal Vision AI',
        capabilities: [
          'Fruit & leaf identification against 17-crop extensible taxonomy',
          'Image quality checking & unrelated image rejection',
          'Conservative visual symptom screening & severity category estimation',
          'Visual focus region localization (normalized attention overlay)',
        ],
        limitations:
          'Visual photo screening cannot replace laboratory PCR, fungal culturing, or KVK plant pathologist inspection.',
      },
      customDeepLearningModels: [
        {
          id: 'efficientnet_b0',
          name: 'EfficientNetB0 (Primary Transfer Learning Model)',
          status: efficientNetWeightsExist ? 'trained' : 'not_trained_yet',
          statusLabel: efficientNetWeightsExist
            ? 'Trained Checkpoint Found'
            : 'AI Model Not Trained Yet',
          checkpointPath: 'models/checkpoints/efficientnet_b0_best.pt',
          explainability: 'Grad-CAM (Last Conv Feature Layer — explainability/gradcam.py)',
          metrics: null,
          notes:
            'Complete PyTorch transfer learning, fine-tuning, cosine LR scheduler, early stopping, and Grad-CAM scripts are provided in models/, training/, evaluation/, and explainability/. Run training on labeled agricultural datasets to populate real validation metrics.',
        },
        {
          id: 'vit_b_16',
          name: 'Vision Transformer ViT-B/16 (Secondary Research Model)',
          status: vitWeightsExist ? 'trained' : 'not_trained_yet',
          statusLabel: vitWeightsExist
            ? 'Trained Checkpoint Found'
            : 'AI Model Not Trained Yet',
          checkpointPath: 'models/checkpoints/vit_base_patch16_best.pt',
          explainability: 'Self-Attention Rollout (explainability/gradcam.py)',
          metrics: null,
          notes:
            'Complete patch embedding, positional encoding, Transformer encoder fine-tuning, and head-to-head comparison pipeline provided in models/vit_model.py and evaluation/compare_models.py. Metrics are never fabricated prior to real dataset evaluation.',
        },
      ],
      fastApiService,
    });
  });

  // ================= FRUITS & DISEASE KNOWLEDGE BASE =================
  app.get('/api/fruits', async (_req, res) => {
    try {
      const data = await listAllFruits();
      res.json({ fruits: data });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to load fruits.';
      res.status(500).json({ error: message });
    }
  });

  app.get('/api/diseases', async (req, res) => {
    try {
      const fruitIdRaw = typeof req.query.fruitId === 'string' ? req.query.fruitId : undefined;
      const fruitId = fruitIdRaw && /^\d+$/.test(fruitIdRaw) ? Number(fruitIdRaw) : undefined;
      const fruitSlug = typeof req.query.fruitSlug === 'string' ? req.query.fruitSlug : undefined;
      const search = typeof req.query.search === 'string' ? req.query.search : undefined;
      const symptom = typeof req.query.symptom === 'string' ? req.query.symptom : undefined;
      const category = typeof req.query.category === 'string' ? req.query.category : undefined;

      const data = await listDiseases({ fruitId, fruitSlug, search, symptom, category });
      res.json({ diseases: data });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to load diseases.';
      res.status(500).json({ error: message });
    }
  });

  app.get('/api/diseases/:id', async (req, res) => {
    try {
      const idOrSlug = String(req.params.id || '').trim();
      if (!idOrSlug || idOrSlug.length > 100) {
        return res.status(400).json({ error: 'Invalid disease identifier.' });
      }
      const detail = await getDiseaseDetailByIdOrSlug(idOrSlug);
      if (!detail) {
        return res.status(404).json({ error: 'Disease record not found.' });
      }
      return res.json({ disease: detail });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to load disease details.';
      return res.status(500).json({ error: message });
    }
  });

  app.get('/api/diseases/:id/treatments', async (req, res) => {
    try {
      const idOrSlug = String(req.params.id || '').trim();
      const data = await getTreatmentsForDisease(idOrSlug);
      if (!data) {
        return res.status(404).json({ error: 'Disease treatment record not found.' });
      }
      return res.json(data);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to load treatments.';
      return res.status(500).json({ error: message });
    }
  });

  app.get('/api/diseases/:id/prevention', async (req, res) => {
    try {
      const idOrSlug = String(req.params.id || '').trim();
      const data = await getPreventionForDisease(idOrSlug);
      if (!data) {
        return res.status(404).json({ error: 'Disease prevention record not found.' });
      }
      return res.json(data);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to load prevention guide.';
      return res.status(500).json({ error: message });
    }
  });

  app.get('/api/treatments', async (_req, res) => {
    try {
      const data = await listAllTreatmentsWithDisease();
      res.json({ treatments: data });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to load treatments.';
      res.status(500).json({ error: message });
    }
  });

  // ================= AI PREDICTION & SEVERITY =================
  const handlePredictionRequest =
    (focusMode: 'full' | 'severity') => async (req: AuthRequest, res: Response) => {
      if (!checkPredictRateLimit(req, res)) return;

      try {
        let imageBuffer: Buffer | null = null;
        let previewDataUrl = '';

        if (req.file && req.file.buffer) {
          imageBuffer = req.file.buffer;
        } else if (typeof req.body?.sampleKey === 'string') {
          const sampleRelUrl = SAMPLE_SPECIMEN_MAP[req.body.sampleKey];
          if (!sampleRelUrl) {
            return res.status(400).json({ error: 'Unknown sample specimen key.' });
          }
          const baseDir = path.resolve(__dirname, 'src/assets/images');
          const resolvedFile = path.resolve(__dirname, sampleRelUrl.replace(/^\//, ''));
          if (!resolvedFile.startsWith(baseDir + path.sep) || !fs.existsSync(resolvedFile)) {
            return res.status(404).json({ error: 'Sample specimen image not found.' });
          }
          imageBuffer = fs.readFileSync(resolvedFile);
          previewDataUrl = sampleRelUrl;
        }

        if (!imageBuffer) {
          return res.status(400).json({
            error: 'Please upload a valid JPEG, PNG, or WEBP photograph of a fruit or leaf.',
          });
        }

        const magicCheck = validateImageMagicBytes(imageBuffer);
        if (!magicCheck.valid || !magicCheck.mimeType) {
          return res.status(400).json({
            error:
              'Invalid file format. Only authentic JPEG, PNG, or WEBP image files are accepted.',
          });
        }

        const diagnosis = await analyzeFruitOrLeafImage(
          imageBuffer,
          magicCheck.mimeType,
          focusMode
        );

        let matchedDisease = null;
        if (diagnosis.diseaseSlug && diagnosis.diseaseSlug !== 'unknown') {
          try {
            matchedDisease = await getDiseaseDetailByIdOrSlug(diagnosis.diseaseSlug);
          } catch (lookupErr) {
            console.error('Could not fetch matched disease record:', lookupErr);
          }
        }

        if (!previewDataUrl) {
          // Only store compact base64 thumbnail if under 450KB to keep PostgreSQL rows lightweight
          if (imageBuffer.length <= 450 * 1024) {
            previewDataUrl = `data:${magicCheck.mimeType};base64,${imageBuffer.toString('base64')}`;
          }
        }

        let savedRecordId: number | null = null;
        const shouldSave = req.body?.saveHistory !== 'false';
        if (req.user?.uid && shouldSave && isDatabaseConfigured()) {
          try {
            const saved = await savePrediction({
              userUid: req.user.uid,
              fruitSlug: diagnosis.fruitSlug,
              fruitName: diagnosis.fruitName,
              diseaseSlug: diagnosis.diseaseSlug,
              diseaseName: diagnosis.diseaseName,
              subjectType: diagnosis.subjectType,
              healthStatus: diagnosis.healthStatus,
              confidenceScore: diagnosis.confidenceScore,
              severityCategory: diagnosis.severityCategory,
              modelName: diagnosis.modelName,
              imageQualityStatus: diagnosis.imageQualityStatus,
              qualityNotes: diagnosis.qualityNotes,
              visualObservations: diagnosis.visualObservations,
              attentionRegions: diagnosis.attentionRegions,
              originalImageData: previewDataUrl,
              uncertaintyNote: diagnosis.uncertaintyNote,
            });
            savedRecordId = saved.id;
          } catch (saveErr) {
            console.error('Prediction succeeded but saving to history failed:', saveErr);
          }
        }

        return res.json({
          prediction: {
            id: savedRecordId,
            ...diagnosis,
            savedToHistory: savedRecordId !== null,
            previewUrl: previewDataUrl,
          },
          matchedDisease,
        });
      } catch (error: unknown) {
        if (error instanceof GeminiConfigError) {
          return res.status(error.statusCode).json({
            error: error.message,
            code: error.code,
            retryable: error.retryable,
          });
        }
        if (error instanceof GeminiApiError) {
          if (error.retryable && (error.statusCode === 503 || error.statusCode === 429)) {
            res.setHeader('Retry-After', '5');
          }
          return res.status(error.statusCode).json({
            error: error.message,
            code: error.code,
            retryable: error.retryable,
          });
        }
        console.error('Prediction endpoint failed:', sanitizeLogMessage(error));
        return res.status(500).json({
          error: 'Unable to analyze image right now. Please try again shortly.',
          retryable: true,
        });
      }
    };

  app.post(
    '/api/predict',
    optionalAuth,
    upload.single('image'),
    handlePredictionRequest('full')
  );

  app.post(
    '/api/predict/severity',
    optionalAuth,
    upload.single('image'),
    handlePredictionRequest('severity')
  );

  // ================= PROTECTED USER DASHBOARD, HISTORY & PROFILE =================
  app.get('/api/dashboard', requireAuth, async (req: AuthRequest, res) => {
    try {
      const stats = await getUserDashboardStats(req.user!.uid);
      res.json(stats);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to load dashboard data.';
      res.status(500).json({ error: message });
    }
  });

  app.get('/api/history', requireAuth, async (req: AuthRequest, res) => {
    try {
      const items = await listUserPredictions(req.user!.uid);
      res.json({ history: items });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to load history.';
      res.status(500).json({ error: message });
    }
  });

  app.get('/api/history/:id', requireAuth, async (req: AuthRequest, res) => {
    try {
      const idNum = Number(req.params.id);
      if (!Number.isInteger(idNum) || idNum <= 0) {
        return res.status(400).json({ error: 'Invalid prediction ID.' });
      }
      const item = await getUserPredictionById(req.user!.uid, idNum);
      if (!item) {
        return res.status(404).json({ error: 'Prediction record not found.' });
      }
      let matchedDisease = null;
      if (item.diseaseSlug && item.diseaseSlug !== 'unknown') {
        matchedDisease = await getDiseaseDetailByIdOrSlug(item.diseaseSlug);
      }
      return res.json({ prediction: item, matchedDisease });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to load record.';
      return res.status(500).json({ error: message });
    }
  });

  app.delete('/api/history/:id', requireAuth, async (req: AuthRequest, res) => {
    try {
      const idNum = Number(req.params.id);
      if (!Number.isInteger(idNum) || idNum <= 0) {
        return res.status(400).json({ error: 'Invalid prediction ID.' });
      }
      const deleted = await deleteUserPrediction(req.user!.uid, idNum);
      if (!deleted) {
        return res.status(404).json({ error: 'Prediction record not found.' });
      }
      return res.json({ deleted: true, id: idNum });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to delete record.';
      return res.status(500).json({ error: message });
    }
  });

  app.get('/api/profile', requireAuth, async (req: AuthRequest, res) => {
    try {
      const profile = await getUserByUid(req.user!.uid);
      res.json({ profile });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to load profile.';
      res.status(500).json({ error: message });
    }
  });

  app.put('/api/profile', requireAuth, async (req: AuthRequest, res) => {
    try {
      const { displayName, preferredLanguage, location, role } = req.body ?? {};
      const validLang =
        preferredLanguage === 'en' || preferredLanguage === 'mr' || preferredLanguage === 'hi'
          ? preferredLanguage
          : undefined;

      const updated = await updateUserProfile(req.user!.uid, {
        displayName: typeof displayName === 'string' ? displayName : undefined,
        preferredLanguage: validLang,
        location: typeof location === 'string' ? location : undefined,
        role: typeof role === 'string' ? role : undefined,
      });

      res.json({ profile: updated });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to update profile.';
      res.status(500).json({ error: message });
    }
  });

  // Explicit JSON 404 for unknown /api/* endpoints so they never fall through to SPA HTML
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  // Handle multer file-size errors cleanly
  app.use((err: unknown, _req: Request, res: Response, next: express.NextFunction) => {
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(413).json({ error: 'Uploaded image exceeds the 8 MB maximum file size.' });
      }
      return res.status(400).json({ error: err.message });
    }
    return next(err);
  });

  // ================= VITE DEV / STATIC PROD =================
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    const geminiState = isGeminiConfigured()
      ? `configured (${LIVE_VISION_MODEL})`
      : 'NOT CONFIGURED — copy .env.example to .env and set GEMINI_API_KEY';
    const dbState = isDatabaseConfigured()
      ? 'PostgreSQL configured'
      : 'local catalog fallback (set SQL_HOST/DATABASE_URL for full persistence)';
    console.log(`Fruit Disease Detection System running at http://localhost:${PORT}`);
    console.log(`  • Gemini Vision AI: ${geminiState}`);
    console.log(`  • Knowledge Base DB: ${dbState}`);
  });
}

startServer().catch((err) => {
  console.error('Fatal error starting server:', err);
  process.exit(1);
});
