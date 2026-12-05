import { relations } from 'drizzle-orm';
import {
  integer,
  jsonb,
  pgTable,
  real,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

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

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  displayName: text('display_name').notNull().default(''),
  photoUrl: text('photo_url').notNull().default(''),
  role: text('role').notNull().default('farmer'),
  preferredLanguage: text('preferred_language').notNull().default('en'),
  location: text('location').notNull().default(''),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const fruits = pgTable('fruits', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  fruitName: text('fruit_name').notNull(),
  fruitNameMr: text('fruit_name_mr').notNull(),
  fruitNameHi: text('fruit_name_hi').notNull(),
  scientificName: text('scientific_name').notNull(),
  description: text('description').notNull(),
  descriptionMr: text('description_mr').notNull(),
  descriptionHi: text('description_hi').notNull(),
  imageUrl: text('image_url').notNull().default(''),
  modelSupportStatus: text('model_support_status')
    .notNull()
    .default('catalogue_extensible'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const diseases = pgTable('diseases', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  fruitId: integer('fruit_id')
    .references(() => fruits.id, { onDelete: 'cascade' })
    .notNull(),
  diseaseName: text('disease_name').notNull(),
  diseaseNameMr: text('disease_name_mr').notNull(),
  diseaseNameHi: text('disease_name_hi').notNull(),
  scientificName: text('scientific_name').notNull(),
  causalOrganism: text('causal_organism').notNull(),
  diseaseCategory: text('disease_category').notNull(),
  affectedPlantParts: text('affected_plant_parts').notNull(),
  introduction: text('introduction').notNull(),
  introductionMr: text('introduction_mr').notNull(),
  introductionHi: text('introduction_hi').notNull(),
  mainCauses: text('main_causes').notNull(),
  mainCausesMr: text('main_causes_mr').notNull(),
  mainCausesHi: text('main_causes_hi').notNull(),
  symptoms: text('symptoms').notNull(),
  symptomsMr: text('symptoms_mr').notNull(),
  symptomsHi: text('symptoms_hi').notNull(),
  earlySymptoms: text('early_symptoms').notNull(),
  earlySymptomsMr: text('early_symptoms_mr').notNull(),
  earlySymptomsHi: text('early_symptoms_hi').notNull(),
  advancedSymptoms: text('advanced_symptoms').notNull(),
  advancedSymptomsMr: text('advanced_symptoms_mr').notNull(),
  advancedSymptomsHi: text('advanced_symptoms_hi').notNull(),
  spreadMechanism: text('spread_mechanism').notNull(),
  spreadMechanismMr: text('spread_mechanism_mr').notNull(),
  spreadMechanismHi: text('spread_mechanism_hi').notNull(),
  favorableEnvironment: text('favorable_environment').notNull(),
  favorableEnvironmentMr: text('favorable_environment_mr').notNull(),
  favorableEnvironmentHi: text('favorable_environment_hi').notNull(),
  suitableWeather: text('suitable_weather').notNull(),
  fruitDamage: text('fruit_damage').notNull(),
  qualityImpact: text('quality_impact').notNull(),
  yieldImpact: text('yield_impact').notNull(),
  preventionMethods: text('prevention_methods').notNull(),
  preventionMethodsMr: text('prevention_methods_mr').notNull(),
  preventionMethodsHi: text('prevention_methods_hi').notNull(),
  culturalManagement: text('cultural_management').notNull(),
  culturalManagementMr: text('cultural_management_mr').notNull(),
  culturalManagementHi: text('cultural_management_hi').notNull(),
  biologicalManagement: text('biological_management').notNull(),
  biologicalManagementMr: text('biological_management_mr').notNull(),
  biologicalManagementHi: text('biological_management_hi').notNull(),
  integratedManagement: text('integrated_management').notNull(),
  integratedManagementMr: text('integrated_management_mr').notNull(),
  integratedManagementHi: text('integrated_management_hi').notNull(),
  similarDiseasesNote: text('similar_diseases_note').notNull(),
  severityGuidance: text('severity_guidance').notNull(),
  imageUrl: text('image_url').notNull().default(''),
  referenceSources: jsonb('reference_sources')
    .$type<ReferenceSource[]>()
    .notNull()
    .default([]),
  verificationStatus: text('verification_status').notNull().default('verified'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const treatments = pgTable('treatments', {
  id: serial('id').primaryKey(),
  diseaseId: integer('disease_id')
    .references(() => diseases.id, { onDelete: 'cascade' })
    .notNull(),
  treatmentType: text('treatment_type').notNull(), // non_chemical | biological | chemical
  productName: text('product_name').notNull(),
  activeIngredient: text('active_ingredient').notNull(),
  formulation: text('formulation').notNull().default('Not applicable'),
  targetCrop: text('target_crop').notNull(),
  targetDisease: text('target_disease').notNull(),
  approvedUsage: text('approved_usage').notNull(),
  approvedUsageMr: text('approved_usage_mr').notNull(),
  approvedUsageHi: text('approved_usage_hi').notNull(),
  labelDosage: text('label_dosage').notNull(),
  preHarvestInterval: text('pre_harvest_interval').notNull().default('Check product label'),
  reEntryInterval: text('re_entry_interval').notNull().default('Check product label'),
  safetyPrecautions: text('safety_precautions').notNull(),
  safetyPrecautionsMr: text('safety_precautions_mr').notNull(),
  safetyPrecautionsHi: text('safety_precautions_hi').notNull(),
  ppeRequirements: text('ppe_requirements').notNull(),
  resistanceManagement: text('resistance_management').notNull(),
  officialSource: text('official_source').notNull(),
  sourceUrl: text('source_url').notNull().default(''),
  verificationStatus: text('verification_status').notNull().default('verified'),
  verificationDate: text('verification_date').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const predictions = pgTable('predictions', {
  id: serial('id').primaryKey(),
  userUid: text('user_uid')
    .references(() => users.uid, { onDelete: 'cascade' })
    .notNull(),
  fruitSlug: text('fruit_slug').notNull().default('unknown'),
  fruitName: text('fruit_name').notNull(),
  diseaseSlug: text('disease_slug').notNull().default('unknown'),
  diseaseName: text('disease_name').notNull(),
  subjectType: text('subject_type').notNull().default('unknown'),
  healthStatus: text('health_status').notNull(), // healthy | diseased | unknown | rejected
  confidenceScore: real('confidence_score').notNull(),
  severityCategory: text('severity_category').notNull().default('Not Assessed'),
  modelName: text('model_name').notNull(),
  imageQualityStatus: text('image_quality_status').notNull().default('acceptable'),
  qualityNotes: text('quality_notes').notNull().default(''),
  visualObservations: text('visual_observations').notNull().default(''),
  attentionRegions: jsonb('attention_regions')
    .$type<AttentionRegion[]>()
    .notNull()
    .default([]),
  originalImageData: text('original_image_data').notNull().default(''),
  uncertaintyNote: text('uncertainty_note').notNull().default(''),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const usersRelations = relations(users, ({ many }) => ({
  predictions: many(predictions),
}));

export const fruitsRelations = relations(fruits, ({ many }) => ({
  diseases: many(diseases),
}));

export const diseasesRelations = relations(diseases, ({ one, many }) => ({
  fruit: one(fruits, {
    fields: [diseases.fruitId],
    references: [fruits.id],
  }),
  treatments: many(treatments),
}));

export const treatmentsRelations = relations(treatments, ({ one }) => ({
  disease: one(diseases, {
    fields: [treatments.diseaseId],
    references: [diseases.id],
  }),
}));

export const predictionsRelations = relations(predictions, ({ one }) => ({
  user: one(users, {
    fields: [predictions.userUid],
    references: [users.uid],
  }),
}));
