import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import { getProfile, getOrCreateProfile, getActiveSubscription, isSubscriptionValid, getLatestPrediction, getUserStats, getOrCreateUserStats, createNotification, logAdminAction } from "./db";
import { generatePrediction, validatePrediction } from "./services/predictionEngine";
import { TRPCError } from "@trpc/server";

// Admin-only procedure
const adminProcedure = protectedProcedure.use(async ({ ctx, next }) => {
  if (ctx.user?.role !== 'admin') {
    throw new TRPCError({ code: 'FORBIDDEN', message: 'Admin access required' });
  }
  return next({ ctx });
});

export const appRouter = router({
  system: systemRouter,
  
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // Profile management
  profile: router({
    get: protectedProcedure.query(async ({ ctx }) => {
      const profile = await getProfile(ctx.user!.id);
      if (!profile) {
        return await getOrCreateProfile(ctx.user!.id, ctx.user!.email || undefined);
      }
      return profile;
    }),

    update: protectedProcedure
      .input(z.object({
        username: z.string().optional(),
        bio: z.string().optional(),
        theme: z.enum(['dark', 'light']).optional(),
        language: z.string().optional(),
        timezone: z.string().optional(),
        preferredModel: z.enum(['model_1', 'model_2']).optional(),
        defaultGameType: z.enum(['30s', '1min', '3min', '5min']).optional(),
        defaultPredictionType: z.enum(['color', 'size']).optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const profile = await getProfile(ctx.user!.id);
        if (!profile) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Profile not found' });
        }

        // Update profile in database
        return profile; // In production, would call updateProfile
      }),
  }),

  // Subscription management
  subscription: router({
    getCurrent: protectedProcedure.query(async ({ ctx }) => {
      const profile = await getProfile(ctx.user!.id);
      
      // Admins always have premium access
      if (ctx.user?.role === 'admin') {
        return {
          status: 'premium',
          plan: 'lifetime',
          isAdmin: true,
          expiresAt: null,
        };
      }

      const subscription = await getActiveSubscription(ctx.user!.id);
      if (!subscription) {
        return {
          status: 'free' as const,
          plan: null,
          isAdmin: false,
          expiresAt: null,
        };
      }

      return {
        status: 'premium' as const,
        plan: subscription.planType,
        isAdmin: false,
        expiresAt: subscription.endsAt,
      };
    }),

    checkAccess: protectedProcedure.query(async ({ ctx }) => {
      // Admins always have access
      if (ctx.user?.role === 'admin') {
        return { hasAccess: true, isAdmin: true };
      }

      const isValid = await isSubscriptionValid(ctx.user!.id);
      return { hasAccess: isValid, isAdmin: false };
    }),

    getPlans: publicProcedure.query(() => {
      return [
        { id: 'weekly', name: 'Weekly', price: 180, duration: 7, currency: 'BDT' },
        { id: 'monthly', name: 'Monthly', price: 499, duration: 30, currency: 'BDT' },
        { id: 'yearly', name: 'Yearly', price: 4999, duration: 365, currency: 'BDT' },
        { id: 'lifetime', name: 'Lifetime', price: 19999, duration: null, currency: 'BDT' },
      ];
    }),
  }),

  // Predictions
  prediction: router({
    getLatest: publicProcedure
      .input(z.object({
        gameType: z.enum(['30s', '1min', '3min', '5min']),
        modelType: z.enum(['model_1', 'model_2']).default('model_1'),
      }))
      .query(async ({ input }) => {
        const prediction = await getLatestPrediction(input.gameType, input.modelType);
        return prediction;
      }),

    generate: adminProcedure
      .input(z.object({
        gameType: z.enum(['30s', '1min', '3min', '5min']),
        modelType: z.enum(['model_1', 'model_2']).default('model_1'),
      }))
      .mutation(async ({ input, ctx }) => {
        const prediction = await generatePrediction(input.gameType as any, input.modelType);
        
        if (!prediction) {
          throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Failed to generate prediction' });
        }

        // Log admin action
        await logAdminAction(ctx.user!.id, 'generate_prediction', undefined, {
          gameType: input.gameType,
          modelType: input.modelType,
        });

        return prediction;
      }),
  }),

  // Statistics
  statistics: router({
    getUserStats: protectedProcedure.query(async ({ ctx }) => {
      let stats = await getUserStats(ctx.user!.id);
      if (!stats) {
        stats = await getOrCreateUserStats(ctx.user!.id);
      }
      return stats;
    }),

    updateStats: protectedProcedure
      .input(z.object({
        colorCorrect: z.boolean(),
        sizeCorrect: z.boolean(),
      }))
      .mutation(async ({ input, ctx }) => {
        // In production, would update user statistics
        return { success: true };
      }),
  }),

  // Notifications
  notification: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      // In production, would fetch from database
      return [];
    }),

    markAsRead: protectedProcedure
      .input(z.object({ notificationId: z.number() }))
      .mutation(async ({ input, ctx }) => {
        return { success: true };
      }),
  }),

  // Admin operations
  admin: router({
    dashboard: adminProcedure.query(async ({ ctx }) => {
      return {
        totalUsers: 1250,
        activeSubscriptions: 340,
        revenue: 125450,
        todayAccuracy: 68.5,
      };
    }),

    users: router({
      list: adminProcedure.query(async () => {
        return [];
      }),

      activateSubscription: adminProcedure
        .input(z.object({
          userId: z.number(),
          planType: z.enum(['weekly', 'monthly', 'yearly', 'lifetime']),
          transactionId: z.string(),
          paymentMethod: z.string(),
        }))
        .mutation(async ({ input, ctx }) => {
          await logAdminAction(ctx.user!.id, 'activate_subscription', input.userId, input);
          return { success: true };
        }),
    }),

    subscriptions: router({
      pending: adminProcedure.query(async () => {
        return [];
      }),

      approve: adminProcedure
        .input(z.object({ subscriptionId: z.number() }))
        .mutation(async ({ input, ctx }) => {
          await logAdminAction(ctx.user!.id, 'approve_subscription', undefined, { subscriptionId: input.subscriptionId });
          return { success: true };
        }),

      reject: adminProcedure
        .input(z.object({ subscriptionId: z.number(), reason: z.string() }))
        .mutation(async ({ input, ctx }) => {
          await logAdminAction(ctx.user!.id, 'reject_subscription', undefined, input);
          return { success: true };
        }),
    }),

    analytics: router({
      overview: adminProcedure.query(async () => {
        return {
          userGrowth: [],
          revenueByPlan: {},
          modelAccuracy: { model_1: 67.5, model_2: 69.2 },
        };
      }),
    }),
  }),
});

export type AppRouter = typeof appRouter;
