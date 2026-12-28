# Fruit Disease Detection and Classification System

**Category:** Artificial Intelligence, Machine Learning, Deep Learning, Computer Vision, and Smart Agriculture  
**Project Team:**
1. Sumit Gunwant Gavali
2. Om Shashikant Jade
3. Samiksha Navnath Jadhav
4. Ankita Virbhadra Bukke

---

## 1. System Overview

This is a complete, full-stack agricultural AI platform designed to assist farmers, students, and researchers with:

- **Live Fruit & Leaf Disease Screening:** Validates uploaded image magic bytes and sharpness, rejects unrelated or unusable photos, identifies supported fruits and plant parts, classifies visible diseases against a verified PostgreSQL knowledge base, estimates conservative severity (`Healthy`, `Mild`, `Moderate`, `Severe`), and renders an interactive visual focus heatmap.
- **22-Section Multilingual Disease Encyclopedia:** Covers 17 extensible fruit crops in **English, Marathi (मराठी), and Hindi (हिंदी)** with scientifically grounded symptoms, epidemiology, cultural, biological, integrated, and verified CIB&RC/ICAR chemical guidance.
- **PostgreSQL Persistence & Google Authentication:** Stores the relational fruit/disease/treatment catalogue and authenticated user prediction history with real aggregated dashboard metrics.
- **Complete PyTorch ML, Grad-CAM & FastAPI Suite:** Includes runnable transfer-learning scripts for **EfficientNetB0** and **Vision Transformer (ViT-B/16)**, leakage-free dataset splitting, evaluation comparison, Grad-CAM explainability, Supabase RLS SQL schema, and automated tests.

---

## 2. Project Structure

```text
├── server.ts                       # Full-stack Express + Vite server (port 3000)
├── src/
│   ├── App.tsx                     # Multilingual SPA shell & routing
│   ├── context/AuthContext.tsx     # Firebase Google Auth (memory-only ID tokens)
│   ├── data/
│   │   ├── fruitsCatalog.ts        # 17 extensible fruit categories (EN/MR/HI)
│   │   └── diseasesCatalog.ts      # 22-section ICAR & CIB&RC referenced pathology records
│   ├── db/
│   │   ├── schema.ts               # Drizzle ORM PostgreSQL schema
│   │   ├── index.ts                # Lazy pg.Pool connection pool
│   │   ├── seed.ts                 # Idempotent knowledge base seeder
│   │   ├── knowledgeRepo.ts        # Fruits, diseases, treatments & search queries
│   │   ├── predictionsRepo.ts      # User history & real dashboard aggregations
│   │   └── users.ts                # User profile sync & updates
│   ├── lib/
│   │   ├── aiAnalyzer.ts           # Server-side multimodal vision screening & validation
│   │   ├── firebase.ts             # Firebase Web Auth client
│   │   └── firebase-admin.ts       # Firebase Admin token verification
│   ├── middleware/auth.ts          # Bearer ID token authentication middleware
│   ├── components/                 # HeatmapViewer, BotanicalVisualCard
│   └── pages/                      # Home, Detect, Encyclopedia, DiseaseDetail, Treatments/Prevention, Dashboard/Profile, Research/About
├── models/
│   ├── efficientnet_model.py       # EfficientNetB0 transfer learning & fine-tuning
│   └── vit_model.py                # Vision Transformer (ViT-B/16) research model
├── dataset/prepare_dataset.py      # Validation, perceptual deduplication & stratified split
├── training/train_models.py        # Two-stage PyTorch training with early stopping
├── evaluation/compare_models.py    # Real Accuracy/Precision/Recall/F1/Confusion Matrix
├── explainability/gradcam.py       # EfficientNetB0 Grad-CAM hook & overlay generator
├── backend/
│   ├── main.py                     # Standalone Python FastAPI inference service
│   └── requirements.txt
├── database/supabase_schema.sql    # Reference Supabase PostgreSQL + RLS schema
└── tests/test_api_and_pipeline.py  # Pytest validation suite
```

---

## 3. Running the Full-Stack Web Application Locally (`http://localhost:3000`)

1. Install Node.js dependencies:
   ```bash
   npm install
   ```
2. Create a local server-side `.env` file from `.env.example` (`.env` is gitignored):
   ```bash
   cp .env.example .env
   ```
   Open `.env` and set your real `GEMINI_API_KEY` (and optional PostgreSQL `SQL_HOST`/`SQL_DB_NAME`/`SQL_USER`/`SQL_PASSWORD` or `DATABASE_URL`). Never put API keys in frontend code.
3. Start the integrated Express + Vite development server on port `3000`:
   ```bash
   npm run dev
   ```
4. Open `http://localhost:3000` in your browser. Verify server configuration at `http://localhost:3000/api/health`.
5. Build and type-check for production:
   ```bash
   npm run lint
   npm run build
   ```

---

## 4. Training & Evaluating Local PyTorch Models (EfficientNetB0 & ViT)

Local `.pt` weights are intentionally **not fabricated**. To train on publicly licensed agricultural datasets (e.g., PlantVillage, MangoLeafBD, ICAR field datasets):

1. Install Python dependencies:
   ```bash
   pip install -r backend/requirements.txt
   ```
2. Organize raw labelled images as `dataset/raw/<class_slug>/*.jpg` and run leakage-free splitting:
   ```bash
   python dataset/prepare_dataset.py --raw-dir dataset/raw --output-dir dataset/processed
   ```
3. Train Primary Model (**EfficientNetB0**):
   ```bash
   python training/train_models.py --arch efficientnet_b0 --data-dir dataset/processed --epochs 15
   ```
4. Train Secondary Research Model (**ViT-B/16**):
   ```bash
   python training/train_models.py --arch vit_b_16 --data-dir dataset/processed --epochs 15
   ```
5. Evaluate and compare both checkpoints on the held-out test split:
   ```bash
   python evaluation/compare_models.py --test-dir dataset/processed/test
   ```
6. Run the FastAPI service & test suite:
   ```bash
   uvicorn backend.main:app --host 0.0.0.0 --port 8000
   pytest tests/test_api_and_pipeline.py
   ```

---

## 5. Mandatory Agricultural & AI Safety Policy

- Visual AI screening assists initial scouting and **never** replaces laboratory diagnostics or a qualified **Krishi Vigyan Kendra (KVK)** plant pathologist.
- Pesticide guidance strictly references Indian **PPQS / CIB&RC** registration frameworks and **ICAR** bulletins; unverified chemical dosages are never invented.
- Farmers in India can verify field diagnoses and crop-specific prescriptions via the toll-free **Kisan Call Centre: 1800-180-1551**.
