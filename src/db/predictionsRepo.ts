import { and, desc, eq } from 'drizzle-orm';
import { db } from './index.ts';
import { predictions, type AttentionRegion } from './schema.ts';

export interface SavePredictionInput {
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
}

export async function savePrediction(input: SavePredictionInput) {
  try {
    const inserted = await db
      .insert(predictions)
      .values(input)
      .returning();
    return inserted[0];
  } catch (error) {
    console.error('Database query failed while saving prediction:', error);
    throw new Error('Failed to save prediction history.', { cause: error });
  }
}

export async function listUserPredictions(userUid: string) {
  try {
    return await db
      .select()
      .from(predictions)
      .where(eq(predictions.userUid, userUid))
      .orderBy(desc(predictions.createdAt));
  } catch (error) {
    console.error('Database query failed while fetching prediction history:', error);
    throw new Error('Failed to load prediction history.', { cause: error });
  }
}

export async function getUserPredictionById(userUid: string, id: number) {
  try {
    const rows = await db
      .select()
      .from(predictions)
      .where(and(eq(predictions.id, id), eq(predictions.userUid, userUid)))
      .limit(1);
    return rows[0] ?? null;
  } catch (error) {
    console.error('Database query failed while fetching prediction record:', error);
    throw new Error('Failed to load prediction record.', { cause: error });
  }
}

export async function deleteUserPrediction(userUid: string, id: number) {
  try {
    const deleted = await db
      .delete(predictions)
      .where(and(eq(predictions.id, id), eq(predictions.userUid, userUid)))
      .returning({ id: predictions.id });
    return deleted.length > 0;
  } catch (error) {
    console.error('Database query failed while deleting prediction record:', error);
    throw new Error('Failed to delete prediction record.', { cause: error });
  }
}

export async function getUserDashboardStats(userUid: string) {
  const history = await listUserPredictions(userUid);

  let healthyCount = 0;
  let diseasedCount = 0;
  let uncertainOrRejectedCount = 0;
  const diseaseFrequency = new Map<string, { diseaseName: string; fruitName: string; diseaseSlug: string; count: number }>();

  for (const item of history) {
    if (item.healthStatus === 'healthy') {
      healthyCount += 1;
    } else if (item.healthStatus === 'diseased') {
      diseasedCount += 1;
      const key = `${item.fruitSlug}:${item.diseaseSlug}`;
      const current = diseaseFrequency.get(key);
      if (current) {
        current.count += 1;
      } else {
        diseaseFrequency.set(key, {
          diseaseName: item.diseaseName,
          fruitName: item.fruitName,
          diseaseSlug: item.diseaseSlug,
          count: 1,
        });
      }
    } else {
      uncertainOrRejectedCount += 1;
    }
  }

  const topDiseases = Array.from(diseaseFrequency.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  return {
    totalPredictions: history.length,
    healthyPredictions: healthyCount,
    diseasedPredictions: diseasedCount,
    uncertainOrRejectedPredictions: uncertainOrRejectedCount,
    topDiseases,
    recentPredictions: history.slice(0, 10),
  };
}
