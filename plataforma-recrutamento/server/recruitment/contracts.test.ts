import { describe, expect, it } from "vitest";
import { applicationInputSchema, jobInputSchema } from "./contracts";

describe("contratos de recrutamento", () => {
  it("aceita uma vaga completa pronta para publicação", () => {
    const result = jobInputSchema.safeParse({
      title: "Pessoa Desenvolvedora Front-end",
      department: "Tecnologia",
      location: "São Paulo, SP",
      workplaceType: "hybrid",
      employmentType: "full_time",
      level: "Pleno",
      description: "Atuação na construção de produtos digitais e experiências consistentes.",
      requirements: "Experiência com React e domínio de boas práticas de acessibilidade.",
      status: "published",
    });
    expect(result.success).toBe(true);
  });

  it("rejeita um currículo acima do limite de segurança", () => {
    const result = applicationInputSchema.safeParse({
      jobId: 1,
      fullName: "Pessoa Candidata",
      email: "pessoa@example.com",
      phone: "+55 11 99999-9999",
      city: "São Paulo",
      state: "SP",
      professionalArea: "Design",
      yearsExperience: 4,
      skills: "Figma, UI, prototipação",
      availability: "Em até 30 dias",
      presentation: "Profissional com experiência em produtos digitais e times multidisciplinares.",
      resume: { name: "curriculo.pdf", mimeType: "application/pdf", size: 5 * 1024 * 1024 + 1, base64: "dGVzdC1jdXJyaWN1bG8=" },
    });
    expect(result.success).toBe(false);
  });
});
