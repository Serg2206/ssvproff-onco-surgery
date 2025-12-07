import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import {
  getPublishedArticles,
  getArticleBySlug,
  getArticleById,
  createArticle,
  updateArticle,
  getArticlesByCategory,
  searchArticles,
  getAllCategories,
  getCategoryBySlug,
  createCategory,
  getArticleComments,
  createComment,
  getPendingComments,
  approveComment,
} from "./db";
import { TRPCError } from "@trpc/server";
import { postToFacebookPage, generateOpenGraphTags, createShareableLink } from "./facebook";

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

  // Article procedures
  articles: router({
    // Get published articles with pagination
    list: publicProcedure
      .input(
        z.object({
          limit: z.number().int().min(1).max(100).default(10),
          offset: z.number().int().min(0).default(0),
        })
      )
      .query(({ input }) => getPublishedArticles(input.limit, input.offset)),

    // Get single article by slug
    getBySlug: publicProcedure
      .input(z.object({ slug: z.string() }))
      .query(({ input }) => getArticleBySlug(input.slug)),

    // Get single article by ID
    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(({ input }) => getArticleById(input.id)),

    // Get articles by category
    getByCategory: publicProcedure
      .input(
        z.object({
          categoryId: z.number(),
          limit: z.number().int().min(1).max(100).default(10),
          offset: z.number().int().min(0).default(0),
        })
      )
      .query(({ input }) => getArticlesByCategory(input.categoryId, input.limit, input.offset)),

    // Search articles
    search: publicProcedure
      .input(
        z.object({
          query: z.string().min(1),
          limit: z.number().int().min(1).max(100).default(10),
          offset: z.number().int().min(0).default(0),
        })
      )
      .query(({ input }) => searchArticles(input.query, input.limit, input.offset)),

    // Create article (contributors and admins only)
    create: protectedProcedure
      .input(
        z.object({
          title: z.string().min(1).max(500),
          slug: z.string().min(1).max(500),
          content: z.string().min(1),
          excerpt: z.string().optional(),
          categoryId: z.number().optional(),
          status: z.enum(["draft", "published", "archived"]).default("draft"),
        })
      )
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "contributor" && ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN" });
        }

        return createArticle({
          ...input,
          authorId: ctx.user.id,
          publishedAt: input.status === "published" ? new Date() : null,
        });
      }),

    // Update article (only author or admin)
    update: protectedProcedure
      .input(
        z.object({
          id: z.number(),
          title: z.string().min(1).max(500).optional(),
          content: z.string().min(1).optional(),
          excerpt: z.string().optional(),
          status: z.enum(["draft", "published", "archived"]).optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const article = await getArticleById(input.id);
        if (!article) {
          throw new TRPCError({ code: "NOT_FOUND" });
        }

        if (article.authorId !== ctx.user.id && ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN" });
        }

        const updates: any = { ...input };
        delete updates.id;

        if (input.status === "published" && article.status !== "published") {
          updates.publishedAt = new Date();
        }

        return updateArticle(input.id, updates);
      }),
  }),

  // Category procedures
  categories: router({
    list: publicProcedure.query(() => getAllCategories()),

    getBySlug: publicProcedure
      .input(z.object({ slug: z.string() }))
      .query(({ input }) => getCategoryBySlug(input.slug)),

    create: protectedProcedure
      .input(
        z.object({
          name: z.string().min(1).max(255),
          slug: z.string().min(1).max(255),
          description: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN" });
        }

        return createCategory(input);
      }),
  }),

  // Facebook integration procedures
  facebook: router({
    shareArticle: publicProcedure
      .input(
        z.object({
          articleSlug: z.string(),
          baseUrl: z.string(),
        })
      )
      .query(({ input }) => {
        return createShareableLink(input.articleSlug, input.baseUrl, "facebook");
      }),

    getOpenGraphTags: publicProcedure
      .input(
        z.object({
          articleId: z.number(),
          baseUrl: z.string(),
        })
      )
      .query(async ({ input }) => {
        const article = await getArticleById(input.articleId);
        if (!article) {
          throw new TRPCError({ code: "NOT_FOUND" });
        }
        return generateOpenGraphTags(article, input.baseUrl);
      }),
  }),

  // Newsletter procedures
  newsletter: router({
    subscribe: publicProcedure
      .input(z.object({ email: z.string().email() }))
      .mutation(async ({ input }) => {
        // TODO: Implement email subscription logic
        // This would typically save to a newsletter subscribers table
        // and send a confirmation email
        return {
          success: true,
          message: "Спасибо за подписку!",
        };
      }),
  }),

  // Comment procedures
  comments: router({
    getByArticle: publicProcedure
      .input(z.object({ articleId: z.number() }))
      .query(({ input }) => getArticleComments(input.articleId)),

    create: protectedProcedure
      .input(
        z.object({
          articleId: z.number(),
          content: z.string().min(1).max(5000),
        })
      )
      .mutation(async ({ ctx, input }) => {
        return createComment({
          articleId: input.articleId,
          authorId: ctx.user.id,
          content: input.content,
          status: "pending",
        });
      }),

    // Admin procedures
    getPending: protectedProcedure
      .query(async ({ ctx }) => {
        if (ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        return getPendingComments();
      }),

    approve: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        return approveComment(input.id);
      }),
  }),
});

export type AppRouter = typeof appRouter;
