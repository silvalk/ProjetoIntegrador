import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

function adminContext(): TrpcContext {
  const email = process.env.LOCAL_ADMIN_EMAIL ?? "";
  return {
    user: {
      id: 1,
      openId: "configured-admin",
      name: "Administrador",
      email,
      loginMethod: "local",
      role: "admin",
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    },
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: () => undefined } as TrpcContext["res"],
  };
}

describe("identificador administrativo configurado", () => {
  it("é retornado pelo procedimento leve de autenticação", async () => {
    const result = await appRouter.createCaller(adminContext()).auth.me();
    expect(result?.email).toBe(process.env.LOCAL_ADMIN_EMAIL ?? "");
  });
});
