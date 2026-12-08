import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { COOKIE_NAME } from "@shared/const";
import { optionalEthAddressSchema, ethAddressSchema } from "@shared/wallet";
import { getSessionCookieOptions } from "./_core/cookies";
import { ENV } from "./_core/env";
import { notifyOwner } from "./_core/notification";
import { sendWaitlistConfirmation } from "./email";
import { systemRouter } from "./_core/systemRouter";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";
import {
  claimBadge,
  createPost,
  deletePost,
  emailAlreadyOnWaitlist,
  getAllPosts,
  getCacheEntry,
  getPostBySlug,
  getPublishedPosts,
  getUserBadges,
  getWaitlistCount,
  getWorkerProfile,
  joinWaitlist,
  setCacheEntry,
  updatePost,
  upsertWorkerProfile,
  walletAlreadyOnWaitlist,
} from "./db";

/** Set with COORDINATOR_URL. Empty skips coordinator calls. No baked-in host. */
function coordinatorBase(): string | null {
  return ENV.coordinatorUrl || null;
}
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

async function fetchWithCache<T>(
  key: string,
  url: string,
  fallback: T
): Promise<{ data: T; fromCache: boolean; updatedAt: Date | null }> {
  const cached = await getCacheEntry(key).catch(() => undefined);
  const now = Date.now();

  if (cached && now - cached.updatedAt.getTime() < CACHE_TTL_MS) {
    try {
      return { data: JSON.parse(cached.value) as T, fromCache: true, updatedAt: cached.updatedAt };
    } catch { /* fall through */ }
  }

  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json() as T;
    await setCacheEntry(key, JSON.stringify(data)).catch(() => {});
    return { data, fromCache: false, updatedAt: new Date() };
  } catch {
    if (cached) {
      try {
        return { data: JSON.parse(cached.value) as T, fromCache: true, updatedAt: cached.updatedAt };
      } catch { /* fall through */ }
    }
    return { data: fallback, fromCache: false, updatedAt: null };
  }
}

export const appRouter = router({
  system: systemRouter,

  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  // ── Updates signup ──────────────────────────────────────────────────────────
  waitlist: router({
    count: publicProcedure.query(async () => {
      return { count: await getWaitlistCount() };
    }),

    join: publicProcedure
      .input(
        z.object({
          email: z.string().trim().email("Enter an email address"),
          walletAddress: optionalEthAddressSchema,
        })
      )
      .mutation(async ({ input }) => {
        const email = input.email.trim();
        const wallet = input.walletAddress;

        if (await emailAlreadyOnWaitlist(email)) {
          throw new TRPCError({
            code: "CONFLICT",
            message: "This email is already signed up.",
          });
        }

        if (wallet && (await walletAlreadyOnWaitlist(wallet))) {
          throw new TRPCError({
            code: "CONFLICT",
            message: "This wallet address is already signed up.",
          });
        }

        await joinWaitlist({
          walletAddress: wallet ?? null,
          email,
          referralCode: null,
          referredBy: null,
        });

        const total = await getWaitlistCount();

        await notifyOwner({
          title: "New updates signup",
          content: `Email: ${email}${wallet ? `\nWallet: ${wallet}` : ""}\nTotal signups: ${total}`,
        }).catch(() => {});

        await sendWaitlistConfirmation({ email, walletAddress: wallet, position: total }).catch(() => {});

        return { success: true, position: total };
      }),
  }),

  // ── Worker Dashboard ────────────────────────────────────────────────────────
  dashboard: router({
    getProfile: protectedProcedure.query(async ({ ctx }) => {
      const profile = await getWorkerProfile(ctx.user.id);
      return profile ?? null;
    }),

    setWallet: protectedProcedure
      .input(
        z.object({
          walletAddress: ethAddressSchema,
        })
      )
      .mutation(async ({ ctx, input }) => {
        await upsertWorkerProfile({
          userId: ctx.user.id,
          walletAddress: input.walletAddress.trim(),
        });
        return { success: true };
      }),
  }),


  // ── Network Proxy ─────────────────────────────────────────────────────────
  network: router({
    getStats: publicProcedure.query(async () => {
      const base = coordinatorBase();
      const empty = {
        data: {
          total_tasks: 0,
          active_workers: 0,
          total_workers: 0,
          current_epoch: 0,
          best_accuracy: 0,
          networkStatus: base ? "unknown" : "unconfigured",
        },
        fromCache: false,
        updatedAt: null as Date | null,
      };
      if (!base) return empty;
      // /api/ai/stats returns { totalTasksCompleted, uniqueWorkers, networkStatus: "active", ... }
      const result = await fetchWithCache<{
        totalTasksCompleted: number;
        uniqueWorkers: number;
        networkStatus: string;
        bestAccuracyEver: number;
      }>(
        "coordinator:status",
        `${base}/api/ai/stats`,
        { totalTasksCompleted: 0, uniqueWorkers: 0, networkStatus: "unknown", bestAccuracyEver: 0 }
      );
      // Normalise to the shape the frontend expects
      const d = result.data;
      return {
        data: {
          total_tasks: d.totalTasksCompleted,
          active_workers: d.uniqueWorkers,
          total_workers: d.uniqueWorkers,
          current_epoch: 0,
          best_accuracy: d.bestAccuracyEver,
          networkStatus: d.networkStatus,
        },
        fromCache: result.fromCache,
        updatedAt: result.updatedAt,
      };
    }),

    getLeaderboard: publicProcedure.query(async () => {
      const base = coordinatorBase();
      if (!base) {
        return { data: [], fromCache: false, updatedAt: null as Date | null };
      }
      // /api/ai/leaderboard returns { leaderboard: [...], totalResults: N }
      const result = await fetchWithCache<{
        leaderboard: { wallet: string; tasks: number; avgAccuracy?: number }[];
        totalResults: number;
      }>(
        "coordinator:leaderboard",
        `${base}/api/ai/leaderboard`,
        { leaderboard: [], totalResults: 0 }
      );
      // Unwrap to the array the frontend expects
      return {
        data: result.data.leaderboard ?? [],
        fromCache: result.fromCache,
        updatedAt: result.updatedAt,
      };
    }),
  }),

  // ── Badges ──────────────────────────────────────────────────────────────────
  badges: router({
    getMy: protectedProcedure.query(async ({ ctx }) => {
      return getUserBadges(ctx.user.id);
    }),

    claim: protectedProcedure
      .input(z.object({
        milestone: z.enum(["tasks_100", "tasks_1000", "tasks_10000", "top_10"]),
        taskCount: z.number().int().min(0),
        isTop10: z.boolean().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const eligible =
          (input.milestone === "tasks_100" && input.taskCount >= 100) ||
          (input.milestone === "tasks_1000" && input.taskCount >= 1000) ||
          (input.milestone === "tasks_10000" && input.taskCount >= 10000) ||
          (input.milestone === "top_10" && input.isTop10 === true);

        if (!eligible) {
          throw new TRPCError({ code: "FORBIDDEN", message: "You have not reached this milestone yet." });
        }

        const existing = await getUserBadges(ctx.user.id);
        if (existing.some(b => b.milestone === input.milestone)) {
          throw new TRPCError({ code: "CONFLICT", message: "Badge already claimed." });
        }

        await claimBadge({ userId: ctx.user.id, milestone: input.milestone });
        return { success: true };
      }),
  }),

  // ── Blog ────────────────────────────────────────────────────────────────────
  blog: router({
    list: publicProcedure.query(async () => {
      return getPublishedPosts();
    }),

    getBySlug: publicProcedure
      .input(z.object({ slug: z.string() }))
      .query(async ({ input }) => {
        const post = await getPostBySlug(input.slug);
        if (!post) throw new TRPCError({ code: "NOT_FOUND", message: "Post not found" });
        return post;
      }),

    create: protectedProcedure
      .input(
        z.object({
          title: z.string().min(1).max(255),
          slug: z.string().min(1).max(255).regex(/^[a-z0-9-]+$/, "Slug must be lowercase alphanumeric with hyphens"),
          content: z.string().min(1),
          excerpt: z.string().max(500).optional(),
          published: z.boolean().default(false),
        })
      )
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
        }
        await createPost({
          ...input,
          excerpt: input.excerpt ?? null,
          authorId: ctx.user.id,
          publishedAt: input.published ? new Date() : null,
        });
        return { success: true };
      }),
  }),

  // ── Admin ───────────────────────────────────────────────────────────────────
  admin: router({
    listPosts: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user.role !== "admin") throw new TRPCError({ code: "FORBIDDEN" });
      return getAllPosts();
    }),

    updatePost: protectedProcedure
      .input(z.object({
        id: z.number().int(),
        title: z.string().min(1).max(255).optional(),
        content: z.string().min(1).optional(),
        excerpt: z.string().max(500).optional(),
        published: z.boolean().optional(),
        slug: z.string().min(1).max(255).regex(/^[a-z0-9-]+$/).optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") throw new TRPCError({ code: "FORBIDDEN" });
        const { id, ...data } = input;
        const updateData: Record<string, unknown> = { ...data };
        if (data.published === true) updateData.publishedAt = new Date();
        if (data.published === false) updateData.publishedAt = null;
        await updatePost(id, updateData as Parameters<typeof updatePost>[1]);
        return { success: true };
      }),

    deletePost: protectedProcedure
      .input(z.object({ id: z.number().int() }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") throw new TRPCError({ code: "FORBIDDEN" });
        await deletePost(input.id);
        return { success: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;
