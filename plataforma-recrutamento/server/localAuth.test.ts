import { describe, expect, it } from "vitest";
import { hashLocalPassword, verifyLocalPassword } from "./localAuth";

describe("credenciais locais", () => {
  it("gera um hash não reversível e valida apenas a senha correta", async () => {
    const hash = await hashLocalPassword("senha-segura-123");
    expect(hash).not.toContain("senha-segura-123");
    await expect(verifyLocalPassword("senha-segura-123", hash)).resolves.toBe(true);
    await expect(verifyLocalPassword("senha-incorreta", hash)).resolves.toBe(false);
  });
});
