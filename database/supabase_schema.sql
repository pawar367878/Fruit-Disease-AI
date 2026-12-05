-- Reference Supabase PostgreSQL Schema with Row Level Security (RLS) & Storage Policies
-- Mirrors the Drizzle ORM schema provisioned in src/db/schema.ts

CREATE TABLE IF NOT EXISTS public.fruits (
  id SERIAL PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  fruit_name TEXT NOT NULL,
  fruit_name_mr TEXT NOT NULL,
  fruit_name_hi TEXT NOT NULL,
  scientific_name TEXT NOT NULL,
  description TEXT NOT NULL,
  description_mr TEXT NOT NULL,
  description_hi TEXT NOT NULL,
  image_url TEXT NOT NULL DEFAULT '',
  model_support_status TEXT NOT NULL DEFAULT 'catalogue_extensible',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.diseases (
  id SERIAL PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  fruit_id INTEGER NOT NULL REFERENCES public.fruits(id) ON DELETE CASCADE,
  disease_name TEXT NOT NULL,
  disease_name_mr TEXT NOT NULL,
  disease_name_hi TEXT NOT NULL,
  scientific_name TEXT NOT NULL,
  causal_organism TEXT NOT NULL,
  disease_category TEXT NOT NULL,
  affected_plant_parts TEXT NOT NULL,
  introduction TEXT NOT NULL,
  symptoms TEXT NOT NULL,
  causes TEXT NOT NULL,
  spread_conditions TEXT NOT NULL,
  prevention TEXT NOT NULL,
  severity_information TEXT NOT NULL,
  reference_sources JSONB NOT NULL DEFAULT '[]'::jsonb,
  verification_status TEXT NOT NULL DEFAULT 'verified',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.treatments (
  id SERIAL PRIMARY KEY,
  disease_id INTEGER NOT NULL REFERENCES public.diseases(id) ON DELETE CASCADE,
  treatment_type TEXT NOT NULL CHECK (treatment_type IN ('non_chemical', 'biological', 'chemical')),
  product_name TEXT NOT NULL,
  active_ingredient TEXT NOT NULL,
  formulation TEXT NOT NULL DEFAULT 'Not applicable',
  target_crop TEXT NOT NULL,
  target_disease TEXT NOT NULL,
  approved_usage TEXT NOT NULL,
  label_dosage TEXT NOT NULL,
  pre_harvest_interval TEXT NOT NULL DEFAULT 'Check product label',
  precautions TEXT NOT NULL,
  official_source TEXT NOT NULL,
  verification_status TEXT NOT NULL DEFAULT 'verified',
  verification_date TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.predictions (
  id SERIAL PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  fruit_name TEXT NOT NULL,
  disease_name TEXT NOT NULL,
  health_status TEXT NOT NULL,
  confidence_score REAL NOT NULL,
  severity_category TEXT NOT NULL DEFAULT 'Not Assessed',
  model_name TEXT NOT NULL,
  original_image_url TEXT NOT NULL DEFAULT '',
  heatmap_url TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable Row Level Security (RLS)
ALTER TABLE public.fruits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.diseases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.treatments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.predictions ENABLE ROW LEVEL SECURITY;

-- Public read-only access to curated disease knowledge base
CREATE POLICY "Public read fruits" ON public.fruits FOR SELECT USING (true);
CREATE POLICY "Public read diseases" ON public.diseases FOR SELECT USING (true);
CREATE POLICY "Public read treatments" ON public.treatments FOR SELECT USING (true);

-- Strict user-owned access to private prediction records
CREATE POLICY "Users read own predictions" ON public.predictions
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users insert own predictions" ON public.predictions
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users delete own predictions" ON public.predictions
  FOR DELETE USING (auth.uid() = user_id);
