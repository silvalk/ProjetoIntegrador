import { COOKIE_NAME, ONE_YEAR_MS } from "@shared/const";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import * as db from "./db";
import { getSessionCookieOptions } from "./_core/cookies";
import { sdk } from "./_core/sdk";
import { systemRouter } from "./_core/systemRouter";
import { hashLocalPassword, verifyLocalPassword } from "./localAuth";
import { publicProcedure, router } from "./_core/trpc";
import { recruitmentRouter } from "./recruitment/router";

export const appRouter = router({
    // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    localRegister: publicProcedure.input(z.object({
      name: z.string().trim().min(2).max(120),
      email: z.string().trim().email().max(320),
      password: z.string().min(8).max(128),
    })).mutation(async ({ input, ctx }) => {
      const email = input.email.toLowerCase();
      if (await db.getUserByEmail(email)) throw new TRPCError({ code: "CONFLICT", message: "Já existe uma conta com este e-mail." });
      const user = await db.createLocalUser({ name: input.name, email, passwordHash: await hashLocalPassword(input.password) });
      const sessionToken = await sdk.createSessionToken(user.openId, { name: user.name ?? input.name, expiresInMs: ONE_YEAR_MS });
      ctx.res.cookie(COOKIE_NAME, sessionToken, { ...getSessionCookieOptions(ctx.req), maxAge: ONE_YEAR_MS });
      return { user: { id: user.id, name: user.name, email: user.email, role: user.role } };
    }),
    localLogin: publicProcedure.input(z.object({
      email: z.string().trim().email().max(320),
      password: z.string().min(1).max(128),
    })).mutation(async ({ input, ctx }) => {
      const user = await db.getUserByEmail(input.email.toLowerCase());
      if (!user || !(await verifyLocalPassword(input.password, user.passwordHash))) throw new TRPCError({ code: "UNAUTHORIZED", message: "E-mail ou senha incorretos." });
      await db.upsertUser({ openId: user.openId, lastSignedIn: new Date() });
      const sessionToken = await sdk.createSessionToken(user.openId, { name: user.name ?? "", expiresInMs: ONE_YEAR_MS });
      ctx.res.cookie(COOKIE_NAME, sessionToken, { ...getSessionCookieOptions(ctx.req), maxAge: ONE_YEAR_MS });
      return { user: { id: user.id, name: user.name, email: user.email, role: user.role } };
    }),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),
  recruitment: recruitmentRouter,
});

export type AppRouter = typeof appRouter;
