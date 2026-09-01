import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("../_core/env", () => ({
  ENV: { forgeApiUrl: "https://forge.example", forgeApiKey: "test-key" },
}));

import { notifyOwner } from "../_core/notification";

describe("notificações operacionais", () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    global.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it("falha de forma segura quando o serviço de avisos está indisponível", async () => {
    global.fetch = vi.fn().mockRejectedValue(new Error("Serviço indisponível"));

    await expect(notifyOwner({
      title: "Nova candidatura recebida",
      content: "Uma pessoa se candidatou a uma vaga publicada.",
    })).resolves.toBe(false);
  });
});
