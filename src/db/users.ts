import { eq } from 'drizzle-orm';
import { db } from './index.ts';
import { users } from './schema.ts';

export async function getOrCreateUser(
  uid: string,
  email: string,
  displayName = '',
  photoUrl = ''
) {
  try {
    const existing = await db
      .select()
      .from(users)
      .where(eq(users.uid, uid))
      .limit(1);

    if (existing.length > 0) {
      return existing[0];
    }

    const result = await db
      .insert(users)
      .values({
        uid,
        email,
        displayName,
        photoUrl,
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email,
          updatedAt: new Date(),
        },
      })
      .returning();

    return result[0];
  } catch (error) {
    console.error('Database query failed while syncing user:', error);
    throw new Error('Failed to synchronize user account.', { cause: error });
  }
}

export async function getUserByUid(uid: string) {
  try {
    const rows = await db
      .select()
      .from(users)
      .where(eq(users.uid, uid))
      .limit(1);
    return rows[0] ?? null;
  } catch (error) {
    console.error('Database query failed while fetching user:', error);
    throw new Error('Failed to load user profile.', { cause: error });
  }
}

export async function updateUserProfile(
  uid: string,
  updates: {
    displayName?: string;
    preferredLanguage?: 'en' | 'mr' | 'hi';
    location?: string;
    role?: string;
  }
) {
  try {
    const allowedRoles = ['farmer', 'student', 'researcher', 'agronomist', 'general'];
    const safeRole =
      updates.role && allowedRoles.includes(updates.role) ? updates.role : undefined;

    const result = await db
      .update(users)
      .set({
        ...(updates.displayName !== undefined
          ? { displayName: updates.displayName.trim().slice(0, 100) }
          : {}),
        ...(updates.preferredLanguage !== undefined
          ? { preferredLanguage: updates.preferredLanguage }
          : {}),
        ...(updates.location !== undefined
          ? { location: updates.location.trim().slice(0, 120) }
          : {}),
        ...(safeRole !== undefined ? { role: safeRole } : {}),
        updatedAt: new Date(),
      })
      .where(eq(users.uid, uid))
      .returning();

    return result[0] ?? null;
  } catch (error) {
    console.error('Database query failed while updating profile:', error);
    throw new Error('Failed to update user profile.', { cause: error });
  }
}
