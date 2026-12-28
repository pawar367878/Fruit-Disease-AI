export type LangCode = 'en' | 'mr' | 'hi';

export type AppPage =
  | 'home'
  | 'detect'
  | 'encyclopedia'
  | 'disease_detail'
  | 'treatments'
  | 'prevention'
  | 'dashboard'
  | 'profile'
  | 'research'
  | 'about';

export interface ReferenceSource {
  name: string;
  url: string;
  documentRef: string;
  publicationDate: string;
  verificationStatus: 'verified' | 'requires_verification';
  lastChecked: string;
}

export interface AttentionRegion {
  x: number;
  y: number;
  width: number;
  height: number;
  intensity: number;
  label: string;
}

export interface FruitRecord {
  id: number;
  slug: string;
  fruitName: string;
  fruitNameMr: string;
  fruitNameHi: string;
  scientificName: string;
  description: string;
  descriptionMr: string;
  descriptionHi: string;
  imageUrl: string;
  modelSupportStatus: 'live_screening_supported' | 'catalogue_extensible';
  diseaseCount: number;
}

export interface TreatmentRecord {
  id: number;
  diseaseId: number;
  treatmentType: 'non_chemical' | 'biological' | 'chemical';
  productName: string;
  activeIngredient: string;
  formulation: string;
  targetCrop: string;
  targetDisease: string;
  approvedUsage: string;
  approvedUsageMr: string;
  approvedUsageHi: string;
  labelDosage: string;
  preHarvestInterval: string;
  reEntryInterval: string;
  safetyPrecautions: string;
  safetyPrecautionsMr: string;
  safetyPrecautionsHi: string;
  ppeRequirements: string;
  resistanceManagement: string;
  officialSource: string;
  sourceUrl: string;
  verificationStatus: 'verified' | 'requires_verification';
  verificationDate: string;
}

export interface TreatmentWithDisease extends TreatmentRecord {
  diseaseSlug: string;
  diseaseName: string;
  diseaseNameMr: string;
  diseaseNameHi: string;
  fruitSlug: string;
  fruitName: string;
  fruitNameMr: string;
  fruitNameHi: string;
}

export interface DiseaseRecord {
  id: number;
  slug: string;
  fruitId: number;
  diseaseName: string;
  diseaseNameMr: string;
  diseaseNameHi: string;
  scientificName: string;
  causalOrganism: string;
  diseaseCategory: string;
  affectedPlantParts: string;
  introduction: string;
  introductionMr: string;
  introductionHi: string;
  mainCauses: string;
  mainCausesMr: string;
  mainCausesHi: string;
  symptoms: string;
  symptomsMr: string;
  symptomsHi: string;
  earlySymptoms: string;
  earlySymptomsMr: string;
  earlySymptomsHi: string;
  advancedSymptoms: string;
  advancedSymptomsMr: string;
  advancedSymptomsHi: string;
  spreadMechanism: string;
  spreadMechanismMr: string;
  spreadMechanismHi: string;
  favorableEnvironment: string;
  favorableEnvironmentMr: string;
  favorableEnvironmentHi: string;
  suitableWeather: string;
  fruitDamage: string;
  qualityImpact: string;
  yieldImpact: string;
  preventionMethods: string;
  preventionMethodsMr: string;
  preventionMethodsHi: string;
  culturalManagement: string;
  culturalManagementMr: string;
  culturalManagementHi: string;
  biologicalManagement: string;
  biologicalManagementMr: string;
  biologicalManagementHi: string;
  integratedManagement: string;
  integratedManagementMr: string;
  integratedManagementHi: string;
  similarDiseasesNote: string;
  severityGuidance: string;
  imageUrl: string;
  referenceSources: ReferenceSource[];
  verificationStatus: 'verified' | 'requires_verification';
  fruit: FruitRecord;
}

export interface DiseaseDetailRecord extends DiseaseRecord {
  treatments: TreatmentRecord[];
}

export interface PredictionResult {
  id: number | null;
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
  savedToHistory: boolean;
  previewUrl: string;
}

export interface SavedPredictionRecord {
  id: number;
  userUid: string;
  fruitSlug: string;
  fruitName: string;
  diseaseSlug: string;
  diseaseName: string;
  subjectType: string;
  healthStatus: string;
  confidenceScore: number;
  severityCategory: string;
  modelName: string;
  imageQualityStatus: string;
  qualityNotes: string;
  visualObservations: string;
  attentionRegions: AttentionRegion[];
  originalImageData: string;
  uncertaintyNote: string;
  createdAt: string;
}

export interface DashboardStats {
  totalPredictions: number;
  healthyPredictions: number;
  diseasedPredictions: number;
  uncertainOrRejectedPredictions: number;
  topDiseases: Array<{
    diseaseName: string;
    fruitName: string;
    diseaseSlug: string;
    count: number;
  }>;
  recentPredictions: SavedPredictionRecord[];
}

export interface UserProfile {
  id: number;
  uid: string;
  email: string;
  displayName: string;
  photoUrl: string;
  role: string;
  preferredLanguage: LangCode;
  location: string;
  createdAt: string;
}

export interface ModelStatusResponse {
  liveScreeningEngine: {
    name: string;
    status: string;
    setupNote?: string | null;
    type: string;
    capabilities: string[];
    limitations: string;
  };
  customDeepLearningModels: Array<{
    id: string;
    name: string;
    status: 'trained' | 'not_trained_yet';
    statusLabel: string;
    checkpointPath: string;
    explainability: string;
    metrics: null | Record<string, number>;
    notes: string;
  }>;
  fastApiService?: {
    configured: boolean;
    url: string | null;
    reachable: boolean;
    modelStatus: string;
  };
}
