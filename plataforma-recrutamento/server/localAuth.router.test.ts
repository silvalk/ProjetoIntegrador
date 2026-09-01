import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getUserByEmail: vi.fn(),
  createLocalUser: vi.fn(),
  upsertUser: vi.fn(),
  createSessionToken: vi.fn(),
}));

vi.mock("./db", () => ({
  getUserByEmail: mocks.getUserByEmail,
  createLocalUser: mocks.createLocalUser,
  upsertUser: mocks.upsertUser,
}));

vi.mock("./_core/sdk", () => ({
  sdk: { createSessionToken: mocks.createSessionToken },
}));

import { appRouter } from "./routers";
import { hashLocalPassword } from "./localAuth";
import type { TrpcContext } from "./_core/context";

const localUser = {
  id: 1,
  openId: "local_123",
  name: "Conta Local",
  email: "conta@local.test",
  passwordHash: null,
  loginMethod: "local",
  role: "admin" as const,
  createdAt: new Date(),
  updatedAt: new Date(),
  lastSignedIn: new Date(),
};

function createContext() {
  const cookies: Array<{ name: string; value: string; options: Record<string, unknown> }> = [];
  const ctx = {
    user: null,
    req: { protocol: "http", headers: {} },
    res: { cookie: (name: string, value: string, options: Record<string, unknown>) => cookies.push({ name, value, options }), clearCookie: () => undefined },
  } as unknown as TrpcContext;
  return { ctx, cookies };
}

describe("rotas de autenticação local", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.createSessionToken.mockResolvedValue("session-local");
  });

  it("cria a conta e define um cookie compatível com localhost", async () => {
    mocks.getUserByEmail.mockResolvedValue(undefined);
    mocks.createLocalUser.mockResolvedValue(localUser);
    const { ctx, cookies } = createContext();
    const result = await appRouter.createCaller(ctx).auth.localRegister({ name: "Conta Local", email: "conta@local.test", password: "senha-segura-123" });
    expect(result.user.role).toBe("admin");
    expect(mocks.createLocalUser).toHaveBeenCalledWith(expect.objectContaining({ email: "conta@local.test" }));
    expect(cookies[0]).toMatchObject({ value: "session-local", options: { secure: false, sameSite: "lax" } });
  });

  it("autentica uma senha local válida", async () => {
    mocks.getUserByEmail.mockResolvedValue({ ...localUser, passwordHash: await hashLocalPassword("senha-segura-123") });
    const { ctx, cookies } = createContext();
    const result = await appRouter.createCaller(ctx).auth.localLogin({ email: "conta@local.test", password: "senha-segura-123" });
    expect(result.user.email).toBe("conta@local.test");
    expect(mocks.upsertUser).toHaveBeenCalledWith(expect.objectContaining({ openId: "local_123" }));
    expect(cookies).toHaveLength(1);
  });
});
