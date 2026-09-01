import { describe, expect, it } from "vitest";
import { demoJobs } from "./db";

describe("vagas demonstrativas", () => {
  it("cobre programação e outras áreas com vagas publicadas", () => {
    const titles = demoJobs.map(job => job.title);
    expect(titles).toEqual(expect.arrayContaining([
      "Pessoa Desenvolvedora Front-end",
      "Pessoa Desenvolvedora Back-end",
      "Pessoa Desenvolvedora Full Stack",
      "Pessoa Desenvolvedora Mobile",
      "Pessoa Analista de Dados",
      "Pessoa Product Designer",
      "Pessoa Coordenadora de Projetos",
    ]));
    expect(demoJobs.every(job => job.status === "published")).toBe(true);
  });
});
