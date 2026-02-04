import { eq, and, desc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, profiles, subscriptions, gameHistory, globalPredictions, userStatistics, modelPerformance, notifications, userPredictionViews, adminLogs } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// Profile queries
export async function getOrCreateProfile(userId: number, email?: string) {
  const db = await getDb();
  if (!db) return null;
  
  const existing = await db.select().from(profiles).where(eq(profiles.userId, userId)).limit(1);
  if (existing.length > 0) return existing[0];
  
  const uid = Math.random().toString(36).substring(2, 8).toUpperCase();
  await db.insert(profiles).values({
    userId,
    uid,
    email,
    subscriptionStatus: 'free',
  });
  
  return (await db.select().from(profiles).where(eq(profiles.userId, userId)).limit(1))[0];
}

export async function getProfile(userId: number) {
  const db = await getDb();
  if (!db) return null;
  
  const result = await db.select().from(profiles).where(eq(profiles.userId, userId)).limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function updateProfile(userId: number, data: Partial<typeof profiles.$inferInsert>) {
  const db = await getDb();
  if (!db) return null;
  
  await db.update(profiles).set(data).where(eq(profiles.userId, userId));
  return getProfile(userId);
}

// Subscription queries
export async function getActiveSubscription(userId: number) {
  const db = await getDb();
  if (!db) return null;
  
  const result = await db.select().from(subscriptions)
    .where(and(eq(subscriptions.userId, userId), eq(subscriptions.status, 'active')))
    .limit(1);
  
  return result.length > 0 ? result[0] : null;
}

export async function isSubscriptionValid(userId: number): Promise<boolean> {
  const sub = await getActiveSubscription(userId);
  if (!sub) return false;
  
  if (sub.endsAt && new Date(sub.endsAt) < new Date()) {
    return false;
  }
  
  return true;
}

// Game history queries
export async function getLatestGameResults(gameType: string, limit: number = 50) {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(gameHistory)
    .where(eq(gameHistory.gameType, gameType as any))
    .orderBy(desc(gameHistory.timestamp))
    .limit(limit);
}

// Prediction queries
export async function getLatestPrediction(gameType: string, modelUsed: string) {
  const db = await getDb();
  if (!db) return null;
  
  const result = await db.select().from(globalPredictions)
    .where(and(
      eq(globalPredictions.gameType, gameType as any),
      eq(globalPredictions.modelUsed, modelUsed as any)
    ))
    .orderBy(desc(globalPredictions.createdAt))
    .limit(1);
  
  return result.length > 0 ? result[0] : null;
}

export async function getUserPredictionHistory(userId: number, limit: number = 50) {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(userPredictionViews)
    .where(eq(userPredictionViews.userId, userId))
    .orderBy(desc(userPredictionViews.viewedAt))
    .limit(limit);
}

// Statistics queries
export async function getUserStats(userId: number) {
  const db = await getDb();
  if (!db) return null;
  
  const result = await db.select().from(userStatistics).where(eq(userStatistics.userId, userId)).limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function getOrCreateUserStats(userId: number) {
  const db = await getDb();
  if (!db) return null;
  
  const existing = await getUserStats(userId);
  if (existing) return existing;
  
  await db.insert(userStatistics).values({ userId });
  return getUserStats(userId);
}

// Model performance queries
export async function getModelPerformance(modelType: string, gameType: string) {
  const db = await getDb();
  if (!db) return null;
  
  const result = await db.select().from(modelPerformance)
    .where(and(
      eq(modelPerformance.modelType, modelType as any),
      eq(modelPerformance.gameType, gameType as any)
    ))
    .limit(1);
  
  return result.length > 0 ? result[0] : null;
}

// Notification queries
export async function createNotification(userId: number, type: string, title: string, message: string, actionUrl?: string) {
  const db = await getDb();
  if (!db) return null;
  
  return db.insert(notifications).values({
    userId,
    type,
    title,
    message,
    actionUrl,
  });
}

export async function getUserNotifications(userId: number, limit: number = 20) {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(notifications)
    .where(eq(notifications.userId, userId))
    .orderBy(desc(notifications.createdAt))
    .limit(limit);
}

// Admin log queries
export async function logAdminAction(adminId: number, action: string, targetUserId?: number, details?: any) {
  const db = await getDb();
  if (!db) return null;
  
  return db.insert(adminLogs).values({
    adminId,
    action,
    targetUserId,
    details,
  });
}
