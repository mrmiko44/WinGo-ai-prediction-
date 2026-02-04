import { decimal, int, json, mysqlEnum, mysqlTable, text, timestamp, varchar, boolean, index, unique } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extended with profile information, subscription status, and statistics.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * User profiles with subscription and preference data
 */
export const profiles = mysqlTable("profiles", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique(),
  uid: varchar("uid", { length: 6 }).notNull().unique(),
  username: varchar("username", { length: 100 }),
  email: varchar("email", { length: 320 }),
  avatarUrl: text("avatarUrl"),
  bio: text("bio"),
  
  // Subscription
  subscriptionStatus: mysqlEnum("subscriptionStatus", ["free", "premium"]).default("free"),
  subscriptionPlan: mysqlEnum("subscriptionPlan", ["weekly", "monthly", "yearly", "lifetime"]),
  subscriptionStart: timestamp("subscriptionStart"),
  subscriptionEnd: timestamp("subscriptionEnd"),
  trialUsed: boolean("trialUsed").default(false),
  
  // Preferences
  preferredModel: mysqlEnum("preferredModel", ["model_1", "model_2"]).default("model_1"),
  defaultGameType: mysqlEnum("defaultGameType", ["30s", "1min", "3min", "5min"]).default("1min"),
  defaultPredictionType: mysqlEnum("defaultPredictionType", ["color", "size"]).default("color"),
  theme: mysqlEnum("theme", ["dark", "light"]).default("dark"),
  language: varchar("language", { length: 10 }).default("en"),
  timezone: varchar("timezone", { length: 50 }).default("UTC"),
  notificationSettings: json("notificationSettings"),
  
  // Statistics Summary
  totalViews: int("totalViews").default(0),
  colorAccuracy: decimal("colorAccuracy", { precision: 5, scale: 2 }).default("0"),
  sizeAccuracy: decimal("sizeAccuracy", { precision: 5, scale: 2 }).default("0"),
  currentStreak: int("currentStreak").default(0),
  bestStreak: int("bestStreak").default(0),
  totalPoints: decimal("totalPoints", { precision: 10, scale: 2 }).default("0"),
  
  // Status
  isBanned: boolean("isBanned").default(false),
  isAdmin: boolean("isAdmin").default(false),
  lastActive: timestamp("lastActive"),
  
  createdAt: timestamp("createdAt").defaultNow(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow(),
}, (table) => ({
  userIdIdx: index("userIdIdx").on(table.userId),
  emailIdx: index("emailIdx").on(table.email),
}));

export type Profile = typeof profiles.$inferSelect;
export type InsertProfile = typeof profiles.$inferInsert;

/**
 * Subscription records for payment tracking
 */
export const subscriptions = mysqlTable("subscriptions", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  planType: mysqlEnum("planType", ["weekly", "monthly", "yearly", "lifetime"]).notNull(),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  currency: varchar("currency", { length: 3 }).default("BDT"),
  status: mysqlEnum("status", ["pending", "active", "expired", "cancelled", "refunded"]).default("pending"),
  
  // Payment Details
  paymentMethod: varchar("paymentMethod", { length: 50 }),
  transactionId: varchar("transactionId", { length: 100 }),
  paymentProofUrl: text("paymentProofUrl"),
  paymentNotes: text("paymentNotes"),
  
  // Admin Management
  adminNotes: text("adminNotes"),
  activatedBy: int("activatedBy"),
  activatedAt: timestamp("activatedAt"),
  rejectedBy: int("rejectedBy"),
  rejectedAt: timestamp("rejectedAt"),
  rejectionReason: text("rejectionReason"),
  
  // Dates
  startsAt: timestamp("startsAt"),
  endsAt: timestamp("endsAt"),
  createdAt: timestamp("createdAt").defaultNow(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow(),
}, (table) => ({
  userIdIdx: index("subUserIdIdx").on(table.userId),
  statusIdx: index("statusIdx").on(table.status),
}));

export type Subscription = typeof subscriptions.$inferSelect;
export type InsertSubscription = typeof subscriptions.$inferInsert;

/**
 * Game history - actual game results from external API
 */
export const gameHistory = mysqlTable("gameHistory", {
  id: int("id").autoincrement().primaryKey(),
  period: varchar("period", { length: 20 }).notNull(),
  gameType: mysqlEnum("gameType", ["30s", "1min", "3min", "5min"]).notNull(),
  
  // Results
  resultNumber: int("resultNumber"),
  resultColor: mysqlEnum("resultColor", ["green", "red", "violet"]),
  resultSize: mysqlEnum("resultSize", ["small", "big"]),
  
  // Metadata
  timestamp: timestamp("timestamp"),
  fetchedAt: timestamp("fetchedAt").defaultNow(),
  source: varchar("source", { length: 100 }),
  
  createdAt: timestamp("createdAt").defaultNow(),
}, (table) => ({
  periodGameIdx: unique("periodGameIdx").on(table.period, table.gameType),
  gameTypeIdx: index("gameTypeIdx").on(table.gameType),
}));

export type GameHistory = typeof gameHistory.$inferSelect;
export type InsertGameHistory = typeof gameHistory.$inferInsert;

/**
 * Global predictions generated by AI models
 */
export const globalPredictions = mysqlTable("globalPredictions", {
  id: int("id").autoincrement().primaryKey(),
  period: varchar("period", { length: 20 }).notNull(),
  gameType: mysqlEnum("gameType", ["30s", "1min", "3min", "5min"]).notNull(),
  modelUsed: mysqlEnum("modelUsed", ["model_1", "model_2"]).notNull(),
  
  // Color Prediction
  predictedColor: mysqlEnum("predictedColor", ["green", "red", "violet"]),
  colorConfidence: decimal("colorConfidence", { precision: 5, scale: 2 }),
  colorProbabilities: json("colorProbabilities"),
  
  // Size Prediction
  predictedSize: mysqlEnum("predictedSize", ["small", "big"]),
  sizeConfidence: decimal("sizeConfidence", { precision: 5, scale: 2 }),
  sizeProbabilities: json("sizeProbabilities"),
  
  // Optional Number Prediction
  predictedNumber: int("predictedNumber"),
  numberConfidence: decimal("numberConfidence", { precision: 5, scale: 2 }),
  
  // Overall
  overallConfidence: decimal("overallConfidence", { precision: 5, scale: 2 }),
  
  // Analysis Data
  analysisData: json("analysisData"),
  
  // Results (filled after draw)
  resultColor: mysqlEnum("resultColor", ["green", "red", "violet"]),
  resultSize: mysqlEnum("resultSize", ["small", "big"]),
  resultNumber: int("resultNumber"),
  
  // Outcomes
  colorOutcome: mysqlEnum("colorOutcome", ["correct", "incorrect", "pending"]).default("pending"),
  sizeOutcome: mysqlEnum("sizeOutcome", ["correct", "incorrect", "pending"]).default("pending"),
  colorPoints: decimal("colorPoints", { precision: 3, scale: 1 }).default("0"),
  sizePoints: decimal("sizePoints", { precision: 3, scale: 1 }).default("0"),
  
  // Timestamps
  createdAt: timestamp("createdAt").defaultNow(),
  resultUpdatedAt: timestamp("resultUpdatedAt"),
}, (table) => ({
  periodGameModelIdx: unique("periodGameModelIdx").on(table.period, table.gameType, table.modelUsed),
  gameTypeIdx: index("predGameTypeIdx").on(table.gameType),
  modelIdx: index("modelIdx").on(table.modelUsed),
}));

export type GlobalPrediction = typeof globalPredictions.$inferSelect;
export type InsertGlobalPrediction = typeof globalPredictions.$inferInsert;

/**
 * Track what predictions users have viewed
 */
export const userPredictionViews = mysqlTable("userPredictionViews", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  predictionId: int("predictionId").notNull(),
  viewType: mysqlEnum("viewType", ["color", "size"]),
  
  // Metadata
  viewedAt: timestamp("viewedAt").defaultNow(),
  deviceType: varchar("deviceType", { length: 20 }),
  userAgent: text("userAgent"),
}, (table) => ({
  userPredictionIdx: unique("userPredictionIdx").on(table.userId, table.predictionId, table.viewType),
  userIdIdx: index("viewUserIdIdx").on(table.userId),
}));

export type UserPredictionView = typeof userPredictionViews.$inferSelect;
export type InsertUserPredictionView = typeof userPredictionViews.$inferInsert;

/**
 * Detailed user statistics
 */
export const userStatistics = mysqlTable("userStatistics", {
  userId: int("userId").primaryKey(),
  
  // Overall Stats
  totalViews: int("totalViews").default(0),
  totalPoints: decimal("totalPoints", { precision: 10, scale: 2 }).default("0"),
  
  // Color Prediction Stats
  colorTotalViews: int("colorTotalViews").default(0),
  colorCorrect: int("colorCorrect").default(0),
  colorIncorrect: int("colorIncorrect").default(0),
  colorAccuracy: decimal("colorAccuracy", { precision: 5, scale: 2 }).default("0"),
  colorCurrentStreak: int("colorCurrentStreak").default(0),
  colorBestStreak: int("colorBestStreak").default(0),
  
  // Size Prediction Stats
  sizeTotalViews: int("sizeTotalViews").default(0),
  sizeCorrect: int("sizeCorrect").default(0),
  sizeIncorrect: int("sizeIncorrect").default(0),
  sizeAccuracy: decimal("sizeAccuracy", { precision: 5, scale: 2 }).default("0"),
  sizeCurrentStreak: int("sizeCurrentStreak").default(0),
  sizeBestStreak: int("sizeBestStreak").default(0),
  
  // By Game Type
  statsByGame: json("statsByGame"),
  
  // By Model
  statsByModel: json("statsByModel"),
  
  // Time-based Stats
  statsByHour: json("statsByHour"),
  statsByDay: json("statsByDay"),
  
  // Milestones
  firstViewAt: timestamp("firstViewAt"),
  lastViewAt: timestamp("lastViewAt"),
  totalSessions: int("totalSessions").default(0),
  
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow(),
});

export type UserStatistic = typeof userStatistics.$inferSelect;
export type InsertUserStatistic = typeof userStatistics.$inferInsert;

/**
 * Model performance tracking
 */
export const modelPerformance = mysqlTable("modelPerformance", {
  id: int("id").autoincrement().primaryKey(),
  modelType: mysqlEnum("modelType", ["model_1", "model_2"]).notNull(),
  gameType: mysqlEnum("gameType", ["30s", "1min", "3min", "5min"]).notNull(),
  
  // Overall Performance
  totalPredictions: int("totalPredictions").default(0),
  
  // Color Performance
  colorTotal: int("colorTotal").default(0),
  colorCorrect: int("colorCorrect").default(0),
  colorIncorrect: int("colorIncorrect").default(0),
  colorAccuracy: decimal("colorAccuracy", { precision: 5, scale: 2 }).default("0"),
  
  // Size Performance
  sizeTotal: int("sizeTotal").default(0),
  sizeCorrect: int("sizeCorrect").default(0),
  sizeIncorrect: int("sizeIncorrect").default(0),
  sizeAccuracy: decimal("sizeAccuracy", { precision: 5, scale: 2 }).default("0"),
  
  // Recent Performance
  last24hColorAccuracy: decimal("last24hColorAccuracy", { precision: 5, scale: 2 }).default("0"),
  last24hSizeAccuracy: decimal("last24hSizeAccuracy", { precision: 5, scale: 2 }).default("0"),
  last7dColorAccuracy: decimal("last7dColorAccuracy", { precision: 5, scale: 2 }).default("0"),
  last7dSizeAccuracy: decimal("last7dSizeAccuracy", { precision: 5, scale: 2 }).default("0"),
  last30dColorAccuracy: decimal("last30dColorAccuracy", { precision: 5, scale: 2 }).default("0"),
  last30dSizeAccuracy: decimal("last30dSizeAccuracy", { precision: 5, scale: 2 }).default("0"),
  
  // Trends
  accuracyTrend: json("accuracyTrend"),
  
  // Training Info
  lastTrainedAt: timestamp("lastTrainedAt"),
  trainingRecordsCount: int("trainingRecordsCount").default(0),
  modelVersion: varchar("modelVersion", { length: 20 }),
  
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow(),
}, (table) => ({
  modelGameIdx: unique("modelGameIdx").on(table.modelType, table.gameType),
}));

export type ModelPerformance = typeof modelPerformance.$inferSelect;
export type InsertModelPerformance = typeof modelPerformance.$inferInsert;

/**
 * User feedback on predictions
 */
export const predictionFeedback = mysqlTable("predictionFeedback", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  predictionId: int("predictionId").notNull(),
  rating: int("rating"),
  feedbackText: text("feedbackText"),
  createdAt: timestamp("createdAt").defaultNow(),
}, (table) => ({
  predictionIdIdx: index("feedbackPredIdIdx").on(table.predictionId),
  userIdIdx: index("feedbackUserIdIdx").on(table.userId),
}));

export type PredictionFeedback = typeof predictionFeedback.$inferSelect;
export type InsertPredictionFeedback = typeof predictionFeedback.$inferInsert;

/**
 * User achievements for gamification
 */
export const userAchievements = mysqlTable("userAchievements", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  achievementType: varchar("achievementType", { length: 50 }).notNull(),
  achievementName: varchar("achievementName", { length: 100 }),
  achievementDescription: text("achievementDescription"),
  achievedAt: timestamp("achievedAt").defaultNow(),
  notified: boolean("notified").default(false),
}, (table) => ({
  userAchievementIdx: unique("userAchievementIdx").on(table.userId, table.achievementType),
  userIdIdx: index("achUserIdIdx").on(table.userId),
}));

export type UserAchievement = typeof userAchievements.$inferSelect;
export type InsertUserAchievement = typeof userAchievements.$inferInsert;

/**
 * Admin action logs for audit trail
 */
export const adminLogs = mysqlTable("adminLogs", {
  id: int("id").autoincrement().primaryKey(),
  adminId: int("adminId").notNull(),
  action: varchar("action", { length: 100 }).notNull(),
  targetUserId: int("targetUserId"),
  details: json("details"),
  ipAddress: varchar("ipAddress", { length: 50 }),
  userAgent: text("userAgent"),
  createdAt: timestamp("createdAt").defaultNow(),
}, (table) => ({
  adminIdIdx: index("logAdminIdIdx").on(table.adminId),
  actionIdx: index("actionIdx").on(table.action),
}));

export type AdminLog = typeof adminLogs.$inferSelect;
export type InsertAdminLog = typeof adminLogs.$inferInsert;

/**
 * System settings and configuration
 */
export const systemSettings = mysqlTable("systemSettings", {
  key: varchar("key", { length: 100 }).primaryKey(),
  value: json("value"),
  description: text("description"),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow(),
  updatedBy: int("updatedBy"),
});

export type SystemSetting = typeof systemSettings.$inferSelect;
export type InsertSystemSetting = typeof systemSettings.$inferInsert;

/**
 * API call logs for monitoring
 */
export const apiCallLogs = mysqlTable("apiCallLogs", {
  id: int("id").autoincrement().primaryKey(),
  gameType: mysqlEnum("gameType", ["30s", "1min", "3min", "5min"]),
  endpoint: varchar("endpoint", { length: 255 }),
  responseTimeMs: int("responseTimeMs"),
  statusCode: int("statusCode"),
  success: boolean("success"),
  errorMessage: text("errorMessage"),
  createdAt: timestamp("createdAt").defaultNow(),
}, (table) => ({
  createdAtIdx: index("logCreatedAtIdx").on(table.createdAt),
  gameTypeIdx: index("logGameTypeIdx").on(table.gameType),
}));

export type ApiCallLog = typeof apiCallLogs.$inferSelect;
export type InsertApiCallLog = typeof apiCallLogs.$inferInsert;

/**
 * User notifications
 */
export const notifications = mysqlTable("notifications", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  type: varchar("type", { length: 50 }).notNull(),
  title: varchar("title", { length: 200 }),
  message: text("message"),
  actionUrl: text("actionUrl"),
  read: boolean("read").default(false),
  createdAt: timestamp("createdAt").defaultNow(),
}, (table) => ({
  userReadIdx: index("userReadIdx").on(table.userId, table.read),
}));

export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = typeof notifications.$inferInsert;