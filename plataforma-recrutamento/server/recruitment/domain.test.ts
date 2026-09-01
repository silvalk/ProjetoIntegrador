import { describe, expect, it } from "vitest";
import { applicationHistoryEntry, applicationStageForStatus, initialJobLifecycle, updatedJobLifecycle } from "./domain";

describe("ciclo de vagas", () => {
  const now = new Date("2026-08-25T12:00:00.000Z");

  it("publica uma vaga nova somente quando o status é publicado", () => {
    expect(initialJobLifecycle("draft", now)).toEqual({ publishedAt: null, closedAt: null });
    expect(initialJobLifecycle("published", now)).toEqual({ publishedAt: now, closedAt: null });
  });

  it("encerra uma vaga e registra a data de fechamento", () => {
    expect(initialJobLifecycle("closed", now)).toEqual({ publishedAt: null, closedAt: now });
  });

  it("preserva a primeira publicação ao editar e só fecha vagas encerradas", () => {
    const publishedAt = new Date("2026-08-10T12:00:00.000Z");
    expect(updatedJobLifecycle("paused", publishedAt, now)).toEqual({ publishedAt, closedAt: null });
    expect(updatedJobLifecycle("closed", publishedAt, now)).toEqual({ publishedAt, closedAt: now });
    expect(updatedJobLifecycle("published", null, now)).toEqual({ publishedAt: now, closedAt: null });
  });
});

describe("etapas de candidatura", () => {
  it("traduz cada mudança de status para uma etapa persistível e legível", () => {
    expect(applicationStageForStatus("received")).toBe("Recebida");
    expect(applicationStageForStatus("screening")).toBe("Triagem");
    expect(applicationStageForStatus("interview")).toBe("Entrevista");
    expect(applicationStageForStatus("offer")).toBe("Proposta");
    expect(applicationStageForStatus("hired")).toBe("Contratação");
    expect(applicationStageForStatus("rejected")).toBe("Encerrada");
    expect(applicationStageForStatus("withdrawn")).toBe("Cancelada");
  });

  it("compõe o histórico com a nota informada ou com uma mensagem padrão da etapa", () => {
    expect(applicationHistoryEntry("interview", "Agendar conversa.")).toEqual({ status: "interview", stage: "Entrevista", note: "Agendar conversa." });
    expect(applicationHistoryEntry("hired", "   ")).toEqual({ status: "hired", stage: "Contratação", note: "Status atualizado para Contratação." });
  });
});
