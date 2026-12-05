import { eq } from 'drizzle-orm';
import { db } from './index.ts';
import { diseases, fruits, treatments } from './schema.ts';
import { FRUITS_CATALOG } from '../data/fruitsCatalog.ts';
import { DISEASES_CATALOG } from '../data/diseasesCatalog.ts';

let seedPromise: Promise<void> | null = null;
let seeded = false;

export async function ensureKnowledgeBaseSeeded(): Promise<void> {
  if (seeded) return;
  if (seedPromise) return seedPromise;

  seedPromise = (async () => {
    try {
      const existingFruits = await db.select({ id: fruits.id, slug: fruits.slug }).from(fruits);
      const fruitIdBySlug = new Map<string, number>();

      for (const f of existingFruits) {
        fruitIdBySlug.set(f.slug, f.id);
      }

      for (const fruitSeed of FRUITS_CATALOG) {
        if (!fruitIdBySlug.has(fruitSeed.slug)) {
          const inserted = await db
            .insert(fruits)
            .values(fruitSeed)
            .onConflictDoNothing({ target: fruits.slug })
            .returning({ id: fruits.id, slug: fruits.slug });

          if (inserted.length > 0) {
            fruitIdBySlug.set(inserted[0].slug, inserted[0].id);
          } else {
            const refetched = await db
              .select({ id: fruits.id })
              .from(fruits)
              .where(eq(fruits.slug, fruitSeed.slug))
              .limit(1);
            if (refetched[0]) {
              fruitIdBySlug.set(fruitSeed.slug, refetched[0].id);
            }
          }
        }
      }

      const existingDiseases = await db
        .select({ id: diseases.id, slug: diseases.slug })
        .from(diseases);
      const diseaseIdBySlug = new Map<string, number>();
      for (const d of existingDiseases) {
        diseaseIdBySlug.set(d.slug, d.id);
      }

      for (const diseaseSeed of DISEASES_CATALOG) {
        if (diseaseIdBySlug.has(diseaseSeed.slug)) {
          continue;
        }
        const fruitId = fruitIdBySlug.get(diseaseSeed.fruitSlug);
        if (!fruitId) continue;

        const { fruitSlug: _ignoredSlug, treatments: treatmentList, ...diseaseRow } = diseaseSeed;

        const insertedDisease = await db
          .insert(diseases)
          .values({
            ...diseaseRow,
            fruitId,
          })
          .onConflictDoNothing({ target: diseases.slug })
          .returning({ id: diseases.id });

        let diseaseId = insertedDisease[0]?.id;
        if (!diseaseId) {
          const found = await db
            .select({ id: diseases.id })
            .from(diseases)
            .where(eq(diseases.slug, diseaseSeed.slug))
            .limit(1);
          diseaseId = found[0]?.id;
        }

        if (diseaseId && treatmentList.length > 0) {
          const existingT = await db
            .select({ id: treatments.id })
            .from(treatments)
            .where(eq(treatments.diseaseId, diseaseId))
            .limit(1);

          if (existingT.length === 0) {
            await db.insert(treatments).values(
              treatmentList.map((t) => ({
                ...t,
                diseaseId: diseaseId!,
              }))
            );
          }
        }
      }

      seeded = true;
    } catch (error) {
      seedPromise = null;
      console.error('Failed to seed fruit disease knowledge base:', error);
      throw new Error('Knowledge base initialization failed. Please retry.', { cause: error });
    }
  })();

  return seedPromise;
}
