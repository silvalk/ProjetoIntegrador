import { describe, expect, it } from "vitest";
import { appRouter } from "../routers";
import type { TrpcContext } from "../_core/context";

function contextWithRole(role: "user" | "admin" | null): TrpcContext {
  return {
    user: role ? {
      id: 1,
      openId: `${role}-test`,
      name: "Pessoa de Teste",
      email: "teste@example.com",
      loginMethod: "oauth",
      role,
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    } : null,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: () => undefined } as TrpcContext["res"],
  };
}

describe("permissões do recrutamento", () => {
  it("bloqueia a área administrativa para usuários candidatos", async () => {
    const caller = appRouter.createCaller(contextWithRole("user"));
    await expect(caller.recruitment.admin.overview()).rejects.toMatchObject({ code: "FORBIDDEN" });
  });

  it("exige autenticação para consultar as candidaturas próprias", async () => {
    const caller = appRouter.createCaller(contextWithRole(null));
    await expect(caller.recruitment.applications.mine()).rejects.toMatchObject({ code: "UNAUTHORIZED" });
  });

  it("exige autenticação para consultar o perfil do candidato", async () => {
    const caller = appRouter.createCaller(contextWithRole(null));
    await expect(caller.recruitment.applications.profile()).rejects.toMatchObject({ code: "UNAUTHORIZED" });
  });
});
