import { asc, eq } from 'drizzle-orm';
import { db, isDatabaseConfigured } from './index.ts';
import { diseases, fruits, treatments } from './schema.ts';
import { ensureKnowledgeBaseSeeded } from './seed.ts';
import { FRUITS_CATALOG } from '../data/fruitsCatalog.ts';
import { DISEASES_CATALOG } from '../data/diseasesCatalog.ts';

// Build an in-memory read-only view of the exact same curated ICAR/CIB&RC catalog
// used to seed PostgreSQL. Only used if PostgreSQL is not configured or unreachable locally.
function buildStaticCatalogView() {
  const now = new Date();
  const fruitRows = FRUITS_CATALOG.map((f, idx) => ({
    id: idx + 1,
    slug: f.slug,
    fruitName: f.fruitName,
    fruitNameMr: f.fruitNameMr,
    fruitNameHi: f.fruitNameHi,
    scientificName: f.scientificName,
    description: f.description,
    descriptionMr: f.descriptionMr,
    descriptionHi: f.descriptionHi,
    imageUrl: f.imageUrl,
    modelSupportStatus: f.modelSupportStatus,
    createdAt: now,
  }));

  const fruitBySlug = new Map(fruitRows.map((f) => [f.slug, f]));
  let nextTreatmentId = 1;

  const diseaseRows = DISEASES_CATALOG.map((d, idx) => {
    const fruit = fruitBySlug.get(d.fruitSlug) || fruitRows[0];
    const diseaseId = idx + 1;
    const treatmentRows = d.treatments.map((tr) => ({
      id: nextTreatmentId++,
      diseaseId,
      treatmentType: tr.treatmentType,
      productName: tr.productName,
      activeIngredient: tr.activeIngredient,
      formulation: tr.formulation,
      targetCrop: tr.targetCrop,
      targetDisease: tr.targetDisease,
      approvedUsage: tr.approvedUsage,
      approvedUsageMr: tr.approvedUsageMr,
      approvedUsageHi: tr.approvedUsageHi,
      labelDosage: tr.labelDosage,
      preHarvestInterval: tr.preHarvestInterval,
      reEntryInterval: tr.reEntryInterval,
      safetyPrecautions: tr.safetyPrecautions,
      safetyPrecautionsMr: tr.safetyPrecautionsMr,
      safetyPrecautionsHi: tr.safetyPrecautionsHi,
      ppeRequirements: tr.ppeRequirements,
      resistanceManagement: tr.resistanceManagement,
      officialSource: tr.officialSource,
      sourceUrl: tr.sourceUrl,
      verificationStatus: tr.verificationStatus,
      verificationDate: tr.verificationDate,
      createdAt: now,
    }));

    return {
      id: diseaseId,
      slug: d.slug,
      fruitId: fruit.id,
      diseaseName: d.diseaseName,
      diseaseNameMr: d.diseaseNameMr,
      diseaseNameHi: d.diseaseNameHi,
      scientificName: d.scientificName,
      causalOrganism: d.causalOrganism,
      diseaseCategory: d.diseaseCategory,
      affectedPlantParts: d.affectedPlantParts,
      introduction: d.introduction,
      introductionMr: d.introductionMr,
      introductionHi: d.introductionHi,
      mainCauses: d.mainCauses,
      mainCausesMr: d.mainCausesMr,
      mainCausesHi: d.mainCausesHi,
      symptoms: d.symptoms,
      symptomsMr: d.symptomsMr,
      symptomsHi: d.symptomsHi,
      earlySymptoms: d.earlySymptoms,
      earlySymptomsMr: d.earlySymptomsMr,
      earlySymptomsHi: d.earlySymptomsHi,
      advancedSymptoms: d.advancedSymptoms,
      advancedSymptomsMr: d.advancedSymptomsMr,
      advancedSymptomsHi: d.advancedSymptomsHi,
      spreadMechanism: d.spreadMechanism,
      spreadMechanismMr: d.spreadMechanismMr,
      spreadMechanismHi: d.spreadMechanismHi,
      favorableEnvironment: d.favorableEnvironment,
      favorableEnvironmentMr: d.favorableEnvironmentMr,
      favorableEnvironmentHi: d.favorableEnvironmentHi,
      suitableWeather: d.suitableWeather,
      fruitDamage: d.fruitDamage,
      qualityImpact: d.qualityImpact,
      yieldImpact: d.yieldImpact,
      preventionMethods: d.preventionMethods,
      preventionMethodsMr: d.preventionMethodsMr,
      preventionMethodsHi: d.preventionMethodsHi,
      culturalManagement: d.culturalManagement,
      culturalManagementMr: d.culturalManagementMr,
      culturalManagementHi: d.culturalManagementHi,
      biologicalManagement: d.biologicalManagement,
      biologicalManagementMr: d.biologicalManagementMr,
      biologicalManagementHi: d.biologicalManagementHi,
      integratedManagement: d.integratedManagement,
      integratedManagementMr: d.integratedManagementMr,
      integratedManagementHi: d.integratedManagementHi,
      similarDiseasesNote: d.similarDiseasesNote,
      severityGuidance: d.severityGuidance,
      imageUrl: d.imageUrl,
      referenceSources: d.referenceSources,
      verificationStatus: d.verificationStatus,
      createdAt: now,
      fruit,
      treatments: treatmentRows,
    };
  });

  return { fruitRows, diseaseRows };
}

let cachedStaticView: ReturnType<typeof buildStaticCatalogView> | null = null;
function getStaticCatalogView() {
  if (!cachedStaticView) {
    cachedStaticView = buildStaticCatalogView();
  }
  return cachedStaticView;
}

function applyDiseaseFilters<
  T extends {
    fruitId: number;
    diseaseCategory: string;
    diseaseName: string;
    diseaseNameMr: string;
    diseaseNameHi: string;
    scientificName: string;
    causalOrganism: string;
    symptoms: string;
    earlySymptoms: string;
    advancedSymptoms: string;
    symptomsMr: string;
    symptomsHi: string;
    fruit: { slug: string; fruitName: string; fruitNameMr: string; fruitNameHi: string };
  },
>(
  items: T[],
  filters?: {
    fruitId?: number;
    fruitSlug?: string;
    search?: string;
    symptom?: string;
    category?: string;
  }
): T[] {
  let result = items;

  if (filters?.fruitId) {
    result = result.filter((d) => d.fruitId === filters.fruitId);
  }
  if (filters?.fruitSlug) {
    const slugLower = filters.fruitSlug.toLowerCase();
    result = result.filter((d) => d.fruit.slug.toLowerCase() === slugLower);
  }
  if (filters?.category && filters.category !== 'all') {
    const catLower = filters.category.toLowerCase();
    result = result.filter((d) => d.diseaseCategory.toLowerCase() === catLower);
  }
  if (filters?.search) {
    const q = filters.search.trim().toLowerCase();
    if (q) {
      result = result.filter(
        (d) =>
          d.diseaseName.toLowerCase().includes(q) ||
          d.diseaseNameMr.toLowerCase().includes(q) ||
          d.diseaseNameHi.toLowerCase().includes(q) ||
          d.scientificName.toLowerCase().includes(q) ||
          d.causalOrganism.toLowerCase().includes(q) ||
          d.fruit.fruitName.toLowerCase().includes(q) ||
          d.fruit.fruitNameMr.toLowerCase().includes(q) ||
          d.fruit.fruitNameHi.toLowerCase().includes(q) ||
          d.symptoms.toLowerCase().includes(q) ||
          d.symptomsMr.toLowerCase().includes(q) ||
          d.symptomsHi.toLowerCase().includes(q)
      );
    }
  }
  if (filters?.symptom) {
    const s = filters.symptom.trim().toLowerCase();
    if (s) {
      result = result.filter(
        (d) =>
          d.symptoms.toLowerCase().includes(s) ||
          d.earlySymptoms.toLowerCase().includes(s) ||
          d.advancedSymptoms.toLowerCase().includes(s) ||
          d.symptomsMr.toLowerCase().includes(s) ||
          d.symptomsHi.toLowerCase().includes(s)
      );
    }
  }

  return result;
}

export async function listAllFruits() {
  if (isDatabaseConfigured()) {
    try {
      await ensureKnowledgeBaseSeeded();
      const allFruits = await db.select().from(fruits).orderBy(asc(fruits.id));
      const allDiseases = await db
        .select({ id: diseases.id, fruitId: diseases.fruitId, diseaseCategory: diseases.diseaseCategory })
        .from(diseases);

      const countByFruit = new Map<number, number>();
      for (const d of allDiseases) {
        countByFruit.set(d.fruitId, (countByFruit.get(d.fruitId) || 0) + 1);
      }

      return allFruits.map((f) => ({
        ...f,
        diseaseCount: countByFruit.get(f.id) || 0,
      }));
    } catch (error) {
      console.warn(
        'PostgreSQL unavailable for listAllFruits; falling back to curated local catalog:',
        error instanceof Error ? error.message : error
      );
    }
  }

  const { fruitRows, diseaseRows } = getStaticCatalogView();
  const countByFruit = new Map<number, number>();
  for (const d of diseaseRows) {
    countByFruit.set(d.fruitId, (countByFruit.get(d.fruitId) || 0) + 1);
  }
  return fruitRows.map((f) => ({
    ...f,
    diseaseCount: countByFruit.get(f.id) || 0,
  }));
}

export async function listDiseases(filters?: {
  fruitId?: number;
  fruitSlug?: string;
  search?: string;
  symptom?: string;
  category?: string;
}) {
  if (isDatabaseConfigured()) {
    try {
      await ensureKnowledgeBaseSeeded();

      const rows = await db
        .select({
          disease: diseases,
          fruit: fruits,
        })
        .from(diseases)
        .innerJoin(fruits, eq(diseases.fruitId, fruits.id))
        .orderBy(asc(fruits.id), asc(diseases.id));

      const mapped = rows.map((row) => ({
        ...row.disease,
        fruit: row.fruit,
      }));
      return applyDiseaseFilters(mapped, filters);
    } catch (error) {
      console.warn(
        'PostgreSQL unavailable for listDiseases; falling back to curated local catalog:',
        error instanceof Error ? error.message : error
      );
    }
  }

  const { diseaseRows } = getStaticCatalogView();
  const withoutTreatments = diseaseRows.map(({ treatments: _t, ...rest }) => rest);
  return applyDiseaseFilters(withoutTreatments, filters);
}

export async function getDiseaseDetailByIdOrSlug(idOrSlug: string) {
  const numericId = /^\d+$/.test(idOrSlug) ? Number(idOrSlug) : null;

  if (isDatabaseConfigured()) {
    try {
      await ensureKnowledgeBaseSeeded();

      const rows = await db
        .select({
          disease: diseases,
          fruit: fruits,
        })
        .from(diseases)
        .innerJoin(fruits, eq(diseases.fruitId, fruits.id))
        .where(numericId !== null ? eq(diseases.id, numericId) : eq(diseases.slug, idOrSlug))
        .limit(1);

      if (!rows[0]) return null;

      const diseaseTreatments = await db
        .select()
        .from(treatments)
        .where(eq(treatments.diseaseId, rows[0].disease.id))
        .orderBy(asc(treatments.id));

      return {
        ...rows[0].disease,
        fruit: rows[0].fruit,
        treatments: diseaseTreatments,
      };
    } catch (error) {
      console.warn(
        'PostgreSQL unavailable for getDiseaseDetailByIdOrSlug; falling back to curated local catalog:',
        error instanceof Error ? error.message : error
      );
    }
  }

  const { diseaseRows } = getStaticCatalogView();
  const found =
    numericId !== null
      ? diseaseRows.find((d) => d.id === numericId)
      : diseaseRows.find((d) => d.slug === idOrSlug);
  return found ?? null;
}

export async function getTreatmentsForDisease(idOrSlug: string) {
  const detail = await getDiseaseDetailByIdOrSlug(idOrSlug);
  if (!detail) return null;
  return {
    diseaseId: detail.id,
    diseaseSlug: detail.slug,
    diseaseName: detail.diseaseName,
    diseaseNameMr: detail.diseaseNameMr,
    diseaseNameHi: detail.diseaseNameHi,
    fruitName: detail.fruit.fruitName,
    culturalManagement: detail.culturalManagement,
    culturalManagementMr: detail.culturalManagementMr,
    culturalManagementHi: detail.culturalManagementHi,
    biologicalManagement: detail.biologicalManagement,
    biologicalManagementMr: detail.biologicalManagementMr,
    biologicalManagementHi: detail.biologicalManagementHi,
    integratedManagement: detail.integratedManagement,
    integratedManagementMr: detail.integratedManagementMr,
    integratedManagementHi: detail.integratedManagementHi,
    treatments: detail.treatments,
  };
}

export async function getPreventionForDisease(idOrSlug: string) {
  const detail = await getDiseaseDetailByIdOrSlug(idOrSlug);
  if (!detail) return null;
  return {
    diseaseId: detail.id,
    diseaseSlug: detail.slug,
    diseaseName: detail.diseaseName,
    diseaseNameMr: detail.diseaseNameMr,
    diseaseNameHi: detail.diseaseNameHi,
    fruitName: detail.fruit.fruitName,
    preventionMethods: detail.preventionMethods,
    preventionMethodsMr: detail.preventionMethodsMr,
    preventionMethodsHi: detail.preventionMethodsHi,
    culturalManagement: detail.culturalManagement,
    culturalManagementMr: detail.culturalManagementMr,
    culturalManagementHi: detail.culturalManagementHi,
    favorableEnvironment: detail.favorableEnvironment,
    favorableEnvironmentMr: detail.favorableEnvironmentMr,
    favorableEnvironmentHi: detail.favorableEnvironmentHi,
    suitableWeather: detail.suitableWeather,
    spreadMechanism: detail.spreadMechanism,
    spreadMechanismMr: detail.spreadMechanismMr,
    spreadMechanismHi: detail.spreadMechanismHi,
  };
}

export async function listAllTreatmentsWithDisease() {
  if (isDatabaseConfigured()) {
    try {
      await ensureKnowledgeBaseSeeded();
      const rows = await db
        .select({
          treatment: treatments,
          disease: diseases,
          fruit: fruits,
        })
        .from(treatments)
        .innerJoin(diseases, eq(treatments.diseaseId, diseases.id))
        .innerJoin(fruits, eq(diseases.fruitId, fruits.id))
        .orderBy(asc(fruits.id), asc(diseases.id), asc(treatments.id));

      return rows.map((r) => ({
        ...r.treatment,
        diseaseSlug: r.disease.slug,
        diseaseName: r.disease.diseaseName,
        diseaseNameMr: r.disease.diseaseNameMr,
        diseaseNameHi: r.disease.diseaseNameHi,
        fruitSlug: r.fruit.slug,
        fruitName: r.fruit.fruitName,
        fruitNameMr: r.fruit.fruitNameMr,
        fruitNameHi: r.fruit.fruitNameHi,
      }));
    } catch (error) {
      console.warn(
        'PostgreSQL unavailable for listAllTreatmentsWithDisease; falling back to curated local catalog:',
        error instanceof Error ? error.message : error
      );
    }
  }

  const { diseaseRows } = getStaticCatalogView();
  return diseaseRows.flatMap((d) =>
    d.treatments.map((tr) => ({
      ...tr,
      diseaseSlug: d.slug,
      diseaseName: d.diseaseName,
      diseaseNameMr: d.diseaseNameMr,
      diseaseNameHi: d.diseaseNameHi,
      fruitSlug: d.fruit.slug,
      fruitName: d.fruit.fruitName,
      fruitNameMr: d.fruit.fruitNameMr,
      fruitNameHi: d.fruit.fruitNameHi,
    }))
  );
}
