import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  listPublishedJobs: vi.fn(),
  getOrCreateCandidate: vi.fn(),
  getApplicationForUser: vi.fn(),
  createApplication: vi.fn(),
  getApplicationDetail: vi.fn(),
  getCandidateProfile: vi.fn(),
  updateApplicationStatus: vi.fn(),
  getPublicSettings: vi.fn(),
  createJob: vi.fn(),
  updateJob: vi.fn(),
  storagePut: vi.fn(),
  storageGetSignedUrl: vi.fn(),
  notifyOwner: vi.fn(),
}));

vi.mock("./db", () => ({
  defaultSettings: { applicationNotificationsEnabled: true },
  getPublicSettings: mocks.getPublicSettings,
  listPublishedJobs: mocks.listPublishedJobs,
  getPublishedJobBySlug: vi.fn(),
  listAdminJobs: vi.fn(),
  getAdminJobById: vi.fn(),
  createJob: mocks.createJob,
  updateJob: mocks.updateJob,
  getOrCreateCandidate: mocks.getOrCreateCandidate,
  getApplicationForUser: mocks.getApplicationForUser,
  createApplication: mocks.createApplication,
  listApplicationsForCandidate: vi.fn(),
  getCandidateProfile: mocks.getCandidateProfile,
  listAdminApplications: vi.fn(),
  getApplicationDetail: mocks.getApplicationDetail,
  updateApplicationStatus: mocks.updateApplicationStatus,
  getAdminOverview: vi.fn(),
  saveSettings: vi.fn(),
}));

vi.mock("../storage", () => ({ storagePut: mocks.storagePut, storageGetSignedUrl: mocks.storageGetSignedUrl }));
vi.mock("../_core/notification", () => ({ notifyOwner: mocks.notifyOwner }));

import { recruitmentRouter } from "./router";
import type { TrpcContext } from "../_core/context";

const resume = { name: "curriculo.pdf", mimeType: "application/pdf" as const, size: 12, base64: "dGVzdC1jdXJyaWN1bG8=" };
const applicationInput = {
  jobId: 12, fullName: "Pessoa Candidata", email: "pessoa@example.com", phone: "+55 11 99999-9999", city: "São Paulo", state: "SP", professionalArea: "Design", yearsExperience: 4, skills: "Figma, UI", portfolioUrl: "", linkedinUrl: "", availability: "Em até 30 dias", education: "Design", courses: "Acessibilidade", presentation: "Profissional com experiência consistente em produtos digitais.", resume,
};

function context(role: "user" | "admin" = "user", userId = 7): TrpcContext {
  return {
    user: { id: userId, openId: `${role}-${userId}`, name: "Pessoa de Teste", email: "teste@example.com", loginMethod: "oauth", role, createdAt: new Date(), updatedAt: new Date(), lastSignedIn: new Date() },
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: () => undefined } as TrpcContext["res"],
  };
}

describe("regras de candidatura", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.listPublishedJobs.mockResolvedValue([{ id: 12, title: "Pessoa Designer" }]);
    mocks.getOrCreateCandidate.mockResolvedValue({ id: 41 });
    mocks.getApplicationForUser.mockResolvedValue(undefined);
    mocks.storagePut.mockResolvedValue({ key: "resumes/41/curriculo_hash.pdf", url: "/storage/resumes/41/curriculo_hash.pdf" });
    mocks.createApplication.mockResolvedValue({ id: 101, jobId: 12, candidateId: 41 });
    mocks.notifyOwner.mockResolvedValue(true);
    mocks.getPublicSettings.mockResolvedValue({ applicationNotificationsEnabled: true });
    mocks.createJob.mockResolvedValue({ id: 12, status: "published" });
    mocks.updateJob.mockResolvedValue({ id: 12, status: "closed" });
  });

  it("persiste currículo, candidatura, histórico inicial e alerta operacional", async () => {
    const caller = recruitmentRouter.createCaller(context());

    await expect(caller.applications.submit(applicationInput)).resolves.toMatchObject({ notified: true, application: { id: 101 } });
    expect(mocks.storagePut).toHaveBeenCalledWith(expect.stringContaining("resumes/41/curriculo.pdf"), expect.any(Buffer), "application/pdf");
    expect(mocks.createApplication).toHaveBeenCalledWith(expect.objectContaining({ jobId: 12, candidateId: 41, status: "received", currentStage: "Recebida", resumeKey: "resumes/41/curriculo_hash.pdf" }), 7);
    expect(mocks.notifyOwner).toHaveBeenCalledWith(expect.objectContaining({ title: "Nova candidatura recebida", content: expect.stringContaining("Pessoa Designer") }));
  });

  it("impede uma segunda candidatura para a mesma vaga", async () => {
    mocks.getApplicationForUser.mockResolvedValue({ id: 99 });
    const caller = recruitmentRouter.createCaller(context());

    await expect(caller.applications.submit(applicationInput)).rejects.toMatchObject({ code: "CONFLICT" });
    expect(mocks.storagePut).not.toHaveBeenCalled();
    expect(mocks.createApplication).not.toHaveBeenCalled();
  });

  it("entrega o currículo apenas ao candidato proprietário", async () => {
    mocks.getApplicationDetail.mockResolvedValue({ candidateUserId: 7, resumeKey: "resumes/41/curriculo_hash.pdf", resumeOriginalName: "curriculo.pdf" });
    mocks.storageGetSignedUrl.mockResolvedValue("https://signed.example/cv");
    const caller = recruitmentRouter.createCaller(context("user", 7));

    await expect(caller.applications.resumeUrl({ id: 101 })).resolves.toEqual({ url: "https://signed.example/cv", name: "curriculo.pdf" });
    expect(mocks.storageGetSignedUrl).toHaveBeenCalledWith("resumes/41/curriculo_hash.pdf");
  });

  it("bloqueia o currículo para qualquer usuário que não seja o candidato proprietário", async () => {
    mocks.getApplicationDetail.mockResolvedValue({ candidateUserId: 7, resumeKey: "resumes/41/curriculo_hash.pdf", resumeOriginalName: "curriculo.pdf" });
    const caller = recruitmentRouter.createCaller(context("user", 88));

    await expect(caller.applications.resumeUrl({ id: 101 })).rejects.toMatchObject({ code: "NOT_FOUND" });
    expect(mocks.storageGetSignedUrl).not.toHaveBeenCalled();
  });

  it("entrega o perfil e os processos do candidato autenticado", async () => {
    mocks.getCandidateProfile.mockResolvedValue({ candidate: { fullName: "Pessoa Candidata", skills: "React, TypeScript" }, applications: [{ id: 101, jobTitle: "Pessoa Desenvolvedora" }] });
    const caller = recruitmentRouter.createCaller(context("user", 7));

    await expect(caller.applications.profile()).resolves.toMatchObject({ candidate: { fullName: "Pessoa Candidata" }, applications: [{ id: 101 }] });
    expect(mocks.getCandidateProfile).toHaveBeenCalledWith(7);
  });

  it("retorna perfil vazio quando o candidato ainda não enviou candidatura", async () => {
    mocks.getCandidateProfile.mockResolvedValue(null);
    const caller = recruitmentRouter.createCaller(context("user", 7));

    await expect(caller.applications.profile()).resolves.toBeNull();
  });
});

describe("regras de seleção", () => {
  it("registra a atualização de etapa somente por administradores", async () => {
    mocks.updateApplicationStatus.mockResolvedValue({ applicationId: 101, status: "interview" });
    const caller = recruitmentRouter.createCaller(context("admin", 1));

    await expect(caller.admin.applications.updateStatus({ applicationId: 101, status: "interview", note: "Agendar conversa." })).resolves.toMatchObject({ status: "interview" });
    expect(mocks.updateApplicationStatus).toHaveBeenCalledWith(101, "interview", "Agendar conversa.", 1);
  });
});

describe("regras de vagas", () => {
  const jobInput = {
    title: "Pessoa Desenvolvedora Front-end",
    department: "Tecnologia",
    location: "São Paulo, SP",
    workplaceType: "hybrid" as const,
    employmentType: "full_time" as const,
    level: "Pleno",
    salaryRange: "",
    description: "Atuação na construção de produtos digitais com impacto mensurável.",
    requirements: "Experiência com React, TypeScript e práticas de acessibilidade.",
    benefits: "Modelo híbrido\nPlano de desenvolvimento",
    status: "published" as const,
  };

  it("cria uma vaga já publicada usando a identidade do administrador", async () => {
    const caller = recruitmentRouter.createCaller(context("admin", 3));

    await expect(caller.admin.jobs.create(jobInput)).resolves.toMatchObject({ id: 12, status: "published" });
    expect(mocks.createJob).toHaveBeenCalledWith(jobInput, 3);
  });

  it("envia uma edição de encerramento para preservar o ciclo operacional da vaga", async () => {
    const caller = recruitmentRouter.createCaller(context("admin", 3));
    const closedJob = { ...jobInput, status: "closed" as const };

    await expect(caller.admin.jobs.update({ id: 12, data: closedJob })).resolves.toMatchObject({ id: 12, status: "closed" });
    expect(mocks.updateJob).toHaveBeenCalledWith(12, closedJob);
  });

  it("mantém o registro explícito da mudança de etapa pelo responsável", async () => {
    mocks.updateApplicationStatus.mockResolvedValue({ applicationId: 101, status: "hired", history: [{ status: "hired", note: "Aprovação registrada." }] });
    const caller = recruitmentRouter.createCaller(context("admin", 3));

    const result = await caller.admin.applications.updateStatus({ applicationId: 101, status: "hired", note: "Aprovação registrada." });
    expect(result.history).toEqual([expect.objectContaining({ status: "hired", note: "Aprovação registrada." })]);
    expect(mocks.updateApplicationStatus).toHaveBeenCalledWith(101, "hired", "Aprovação registrada.", 3);
  });
});
