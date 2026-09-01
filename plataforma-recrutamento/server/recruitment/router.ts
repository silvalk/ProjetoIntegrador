import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { notifyOwner } from "../_core/notification";
import { adminProcedure, protectedProcedure, publicProcedure, router } from "../_core/trpc";
import { storageGetSignedUrl, storagePut } from "../storage";
import {
  applicationInputSchema,
  applicationStatusUpdateSchema,
  jobInputSchema,
  jobListInputSchema,
  platformSettingsSchema,
} from "./contracts";
import * as recruitmentDb from "./db";

const idInput = z.object({ id: z.number().int().positive() });

// [ESTUDO] O navegador envia o currículo em base64. Antes do armazenamento,
// validamos caracteres, tamanho decodificado e diferença entre o tamanho declarado
// e o real para evitar arquivos corrompidos ou excessivamente grandes.
function decodeResume(base64: string, declaredSize: number) {
  if (!/^[A-Za-z0-9+/=]+$/.test(base64)) {
    throw new TRPCError({ code: "BAD_REQUEST", message: "O arquivo do currículo está inválido." });
  }
  const file = Buffer.from(base64, "base64");
  if (file.length === 0 || file.length > 5 * 1024 * 1024 || Math.abs(file.length - declaredSize) > 4) {
    throw new TRPCError({ code: "BAD_REQUEST", message: "O currículo deve ter no máximo 5 MB." });
  }
  return file;
}

export const recruitmentRouter = router({
  public: router({
    settings: publicProcedure.query(() => recruitmentDb.getPublicSettings()),
    jobs: publicProcedure.input(jobListInputSchema).query(({ input }) => recruitmentDb.listPublishedJobs(input)),
    jobBySlug: publicProcedure.input(z.object({ slug: z.string().trim().min(3).max(190) })).query(({ input }) => recruitmentDb.getPublishedJobBySlug(input.slug)),
  }),
  applications: router({
    submit: protectedProcedure.input(applicationInputSchema).mutation(async ({ input, ctx }) => {
      const publishedJobs = await recruitmentDb.listPublishedJobs({ search: "", department: "" });
      const targetJob = publishedJobs.find(item => item.id === input.jobId);
      if (!targetJob) throw new TRPCError({ code: "NOT_FOUND", message: "Esta vaga não está disponível para candidatura." });
      const candidate = await recruitmentDb.getOrCreateCandidate(ctx.user.id, input);
      const existing = await recruitmentDb.getApplicationForUser(input.jobId, candidate.id);
      if (existing) throw new TRPCError({ code: "CONFLICT", message: "Você já se candidatou a esta vaga." });
      const file = decodeResume(input.resume.base64, input.resume.size);
      const safeFileName = input.resume.name.replace(/[^a-zA-Z0-9._-]/g, "_");
      // [ESTUDO] Guardamos os bytes em armazenamento privado e apenas a chave no banco.
      // O arquivo nunca é salvo como BLOB nem devolvido por uma URL permanente.
      const storedResume = await storagePut(`resumes/${candidate.id}/${safeFileName}`, file, input.resume.mimeType);
      const application = await recruitmentDb.createApplication({
        jobId: input.jobId,
        candidateId: candidate.id,
        status: "received",
        currentStage: "Recebida",
        resumeKey: storedResume.key,
        resumeOriginalName: input.resume.name,
        resumeMimeType: input.resume.mimeType,
        resumeSize: file.length,
      }, ctx.user.id);
      const settings = await recruitmentDb.getPublicSettings();
      const notified = settings.applicationNotificationsEnabled
        ? await notifyOwner({ title: "Nova candidatura recebida", content: `${input.fullName} se candidatou à vaga ${targetJob.title}.` }).catch(() => false)
        : false;
      return { application, notified };
    }),
    mine: protectedProcedure.query(({ ctx }) => recruitmentDb.listApplicationsForCandidate(ctx.user.id)),
    // [ESTUDO] O id vem da sessão, não do formulário. Assim, um candidato só
    // consegue consultar o próprio perfil, mesmo que tente alterar a requisição.
    profile: protectedProcedure.query(({ ctx }) => recruitmentDb.getCandidateProfile(ctx.user.id)),
    resumeUrl: protectedProcedure.input(idInput).query(async ({ input, ctx }) => {
      const application = await recruitmentDb.getApplicationDetail(input.id);
      if (!application || application.candidateUserId !== ctx.user.id) throw new TRPCError({ code: "NOT_FOUND", message: "Candidatura não encontrada." });
      return { url: await storageGetSignedUrl(application.resumeKey), name: application.resumeOriginalName };
    }),
  }),
  admin: router({
    overview: adminProcedure.query(() => recruitmentDb.getAdminOverview()),
    jobs: router({
      list: adminProcedure.query(() => recruitmentDb.listAdminJobs()),
      byId: adminProcedure.input(idInput).query(({ input }) => recruitmentDb.getAdminJobById(input.id)),
      create: adminProcedure.input(jobInputSchema).mutation(({ input, ctx }) => recruitmentDb.createJob(input, ctx.user.id)),
      update: adminProcedure.input(z.object({ id: z.number().int().positive(), data: jobInputSchema })).mutation(({ input }) => recruitmentDb.updateJob(input.id, input.data)),
    }),
    applications: router({
      list: adminProcedure.input(z.object({ search: z.string().trim().max(100).optional(), status: z.enum(["received", "screening", "interview", "offer", "hired", "rejected", "withdrawn"]).optional(), jobId: z.number().int().positive().optional() })).query(({ input }) => recruitmentDb.listAdminApplications(input)),
      detail: adminProcedure.input(idInput).query(({ input }) => recruitmentDb.getApplicationDetail(input.id)),
      updateStatus: adminProcedure.input(applicationStatusUpdateSchema).mutation(({ input, ctx }) => recruitmentDb.updateApplicationStatus(input.applicationId, input.status, input.note, ctx.user.id)),
      resumeUrl: adminProcedure.input(idInput).query(async ({ input }) => {
        const application = await recruitmentDb.getApplicationDetail(input.id);
        if (!application) throw new TRPCError({ code: "NOT_FOUND", message: "Candidatura não encontrada." });
        return { url: await storageGetSignedUrl(application.resumeKey), name: application.resumeOriginalName };
      }),
    }),
    settings: router({
      get: adminProcedure.query(() => recruitmentDb.getPublicSettings()),
      save: adminProcedure.input(platformSettingsSchema).mutation(({ input, ctx }) => recruitmentDb.saveSettings(input, ctx.user.id)),
    }),
  }),
});
