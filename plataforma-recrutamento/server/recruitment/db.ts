import { and, desc, eq } from "drizzle-orm";
import {
  applicationHistory,
  applications,
  candidates,
  jobs,
  users,
  platformSettings,
  type InsertApplication,
  type InsertCandidate,
  type InsertJob,
  type InsertPlatformSettings,
} from "../../drizzle/schema";
import { getDb } from "../db";
import type {
  applicationInputSchema,
  applicationStatusSchema,
  jobInputSchema,
  platformSettingsSchema,
} from "./contracts";
import { z } from "zod";
import { applicationHistoryEntry, initialJobLifecycle, updatedJobLifecycle } from "./domain";

type JobInput = z.infer<typeof jobInputSchema>;
type ApplicationInput = z.infer<typeof applicationInputSchema>;
type SettingsInput = z.infer<typeof platformSettingsSchema>;
type ApplicationStatus = z.infer<typeof applicationStatusSchema>;

export const defaultSettings = {
  companyName: "Point Media",
  tagline: "Faça parte de uma equipe que transforma ideias em experiências relevantes.",
  about: "",
  website: "",
  contactEmail: "",
  contactPhone: "",
  address: "",
  privacyUrl: "",
  applicationNotificationsEnabled: true,
};

function assertDatabase<T>(db: T): asserts db is NonNullable<T> {
  if (!db) throw new Error("Banco de dados indisponível. Tente novamente em instantes.");
}

// [ESTUDO] O slug vira parte da URL pública. Normalizamos acentos e símbolos para
// manter endereços legíveis e estáveis, sem expor o id interno da vaga.
function slugify(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 120);
}

export async function getPublicSettings() {
  const db = await getDb();
  if (!db) return defaultSettings;
  const [settings] = await db.select().from(platformSettings).limit(1);
  return settings ?? defaultSettings;
}

export async function saveSettings(input: SettingsInput, userId: number) {
  const db = await getDb();
  assertDatabase(db);
  const values: InsertPlatformSettings = { id: 1, ...input, updatedByUserId: userId };
  await db.insert(platformSettings).values(values).onDuplicateKeyUpdate({
    set: { ...input, updatedByUserId: userId },
  });
  return getPublicSettings();
}

export const demoJobs: Omit<InsertJob, "id" | "createdByUserId" | "slug" | "createdAt" | "updatedAt" | "publishedAt" | "closedAt">[] = [
  { title: "Pessoa Desenvolvedora Front-end", department: "Tecnologia", location: "São Paulo, SP", workplaceType: "hybrid", employmentType: "full_time", level: "Pleno", salaryRange: "R$ 7.000 a R$ 10.000", description: "Construa interfaces digitais claras, acessíveis e performáticas em parceria com produto e design.", requirements: "React; TypeScript; HTML e CSS; Git; experiência com APIs REST.", benefits: "Plano de desenvolvimento; horário flexível; ambiente colaborativo.", status: "published" },
  { title: "Pessoa Desenvolvedora Back-end", department: "Tecnologia", location: "Remoto", workplaceType: "remote", employmentType: "full_time", level: "Pleno", salaryRange: "R$ 8.000 a R$ 12.000", description: "Evolua serviços confiáveis e escaláveis que sustentam produtos digitais de alto impacto.", requirements: "Node.js; TypeScript; bancos relacionais; APIs REST; testes automatizados.", benefits: "Trabalho remoto; verba para cursos; acompanhamento técnico.", status: "published" },
  { title: "Pessoa Desenvolvedora Full Stack", department: "Tecnologia", location: "Rio de Janeiro, RJ", workplaceType: "hybrid", employmentType: "full_time", level: "Sênior", salaryRange: "R$ 12.000 a R$ 16.000", description: "Atue de ponta a ponta no desenvolvimento de experiências digitais e serviços robustos.", requirements: "React; Node.js; TypeScript; SQL; arquitetura de software; code review.", benefits: "Modelo híbrido; participação em projetos estratégicos; trilha de liderança.", status: "published" },
  { title: "Pessoa Desenvolvedora Mobile", department: "Tecnologia", location: "Remoto", workplaceType: "remote", employmentType: "contract", level: "Pleno", salaryRange: "R$ 8.000 a R$ 11.000", description: "Crie experiências mobile consistentes para Android e iOS com foco em usabilidade.", requirements: "React Native ou Flutter; integração com APIs; publicação em lojas; testes.", benefits: "Contrato flexível; projeto de impacto; equipe multidisciplinar.", status: "published" },
  { title: "Pessoa Analista de Dados", department: "Dados e estratégia", location: "São Paulo, SP", workplaceType: "onsite", employmentType: "full_time", level: "Júnior", salaryRange: "R$ 4.500 a R$ 6.500", description: "Transforme dados em recomendações práticas para decisões de produto, comunicação e negócio.", requirements: "SQL; planilhas; visualização de dados; pensamento analítico; boa comunicação.", benefits: "Mentoria; cursos; contato com diferentes áreas do negócio.", status: "published" },
  { title: "Pessoa Product Designer", department: "Design", location: "Belo Horizonte, MG", workplaceType: "hybrid", employmentType: "full_time", level: "Pleno", salaryRange: "R$ 7.000 a R$ 10.000", description: "Projete jornadas digitais intuitivas conectando necessidades reais de pessoas e objetivos do negócio.", requirements: "Figma; pesquisa; prototipação; design system; colaboração com produto e tecnologia.", benefits: "Modelo híbrido; verba para eventos; cultura de feedback.", status: "published" },
  { title: "Pessoa Coordenadora de Projetos", department: "Operações", location: "São Paulo, SP", workplaceType: "hybrid", employmentType: "full_time", level: "Pleno", salaryRange: "R$ 7.500 a R$ 10.500", description: "Organize projetos multidisciplinares, conecte times e ajude a transformar planos em entregas.", requirements: "Gestão de projetos; comunicação; organização; familiaridade com métodos ágeis.", benefits: "Modelo híbrido; plano de desenvolvimento; autonomia.", status: "published" },
];

// [ESTUDO] Este bootstrap é idempotente: ele só insere uma vaga quando o slug
// ainda não existe. Assim, a listagem pode garantir os dados de demonstração
// sem criar duplicatas em cada carregamento.
async function ensureDemoJobs() {
  const db = await getDb();
  if (!db) return;
  const [creator] = await db.select({ id: users.id }).from(users).limit(1);
  const existing = await db.select({ slug: jobs.slug }).from(jobs);
  const existingSlugs = new Set(existing.map(item => item.slug));
  const pending = demoJobs.filter(job => !existingSlugs.has(slugify(job.title))).map(job => ({ ...job, slug: slugify(job.title), createdByUserId: creator?.id ?? null, publishedAt: new Date() }));
  if (pending.length) await db.insert(jobs).values(pending);
}

export async function listPublishedJobs(filters: { search: string; department: string; workplaceType?: "remote" | "hybrid" | "onsite" }) {
  const db = await getDb();
  if (!db) return [];
  // [ESTUDO] O banco é a fonte dos dados; o filtro textual acontece depois para
  // manter o mesmo comportamento no ambiente MySQL local e no banco hospedado.
  await ensureDemoJobs();
  const rows = await db.select().from(jobs).where(eq(jobs.status, "published")).orderBy(desc(jobs.publishedAt));
  const query = filters.search.toLocaleLowerCase();
  return rows.filter(job => {
    const haystack = `${job.title} ${job.department} ${job.location} ${job.description}`.toLocaleLowerCase();
    return (!query || haystack.includes(query))
      && (!filters.department || job.department === filters.department)
      && (!filters.workplaceType || job.workplaceType === filters.workplaceType);
  });
}

export async function getPublishedJobBySlug(slug: string) {
  const db = await getDb();
  if (!db) return null;
  const [job] = await db.select().from(jobs).where(and(eq(jobs.slug, slug), eq(jobs.status, "published"))).limit(1);
  return job ?? null;
}

export async function listAdminJobs() {
  const db = await getDb();
  assertDatabase(db);
  const [jobRows, applicationRows] = await Promise.all([
    db.select().from(jobs).orderBy(desc(jobs.updatedAt)),
    db.select({ jobId: applications.jobId }).from(applications),
  ]);
  return jobRows.map(job => ({
    ...job,
    applicationsCount: applicationRows.filter(application => application.jobId === job.id).length,
  }));
}

export async function getAdminJobById(id: number) {
  const db = await getDb();
  assertDatabase(db);
  const [job] = await db.select().from(jobs).where(eq(jobs.id, id)).limit(1);
  return job ?? null;
}

export async function createJob(input: JobInput, userId: number) {
  const db = await getDb();
  assertDatabase(db);
  const now = new Date();
  const lifecycle = initialJobLifecycle(input.status, now);
  const values: InsertJob = {
    ...input,
    slug: `${slugify(input.title)}-${Date.now().toString(36)}`,
    createdByUserId: userId,
    ...lifecycle,
  };
  await db.insert(jobs).values(values);
  const [job] = await db.select().from(jobs).where(eq(jobs.slug, values.slug)).limit(1);
  return job ?? null;
}

export async function updateJob(id: number, input: JobInput) {
  const db = await getDb();
  assertDatabase(db);
  const existing = await getAdminJobById(id);
  if (!existing) return null;
  const now = new Date();
  const lifecycle = updatedJobLifecycle(input.status, existing.publishedAt, now);
  await db.update(jobs).set({
    ...input,
    ...lifecycle,
  }).where(eq(jobs.id, id));
  return getAdminJobById(id);
}

export async function getOrCreateCandidate(userId: number, input: ApplicationInput) {
  const db = await getDb();
  assertDatabase(db);
  const values: InsertCandidate = {
    userId,
    fullName: input.fullName,
    email: input.email,
    phone: input.phone,
    city: input.city,
    state: input.state,
    professionalArea: input.professionalArea,
    yearsExperience: input.yearsExperience,
    skills: input.skills,
    portfolioUrl: input.portfolioUrl || null,
    linkedinUrl: input.linkedinUrl || null,
    availability: input.availability,
    education: input.education || null,
    courses: input.courses || null,
    presentation: input.presentation,
  };
  const [existing] = await db.select().from(candidates).where(eq(candidates.userId, userId)).limit(1);
  if (existing) {
    await db.update(candidates).set(values).where(eq(candidates.id, existing.id));
    return { ...existing, ...values };
  }
  await db.insert(candidates).values(values);
  const [created] = await db.select().from(candidates).where(eq(candidates.userId, userId)).limit(1);
  if (!created) throw new Error("Não foi possível criar o perfil do candidato.");
  return created;
}

export async function getApplicationForUser(jobId: number, candidateId: number) {
  const db = await getDb();
  assertDatabase(db);
  const [application] = await db.select().from(applications).where(and(eq(applications.jobId, jobId), eq(applications.candidateId, candidateId))).limit(1);
  return application;
}

export async function createApplication(values: Omit<InsertApplication, "id" | "submittedAt" | "updatedAt">, changedByUserId: number) {
  const db = await getDb();
  assertDatabase(db);
  await db.insert(applications).values(values);
  const [application] = await db.select().from(applications).where(and(eq(applications.jobId, values.jobId), eq(applications.candidateId, values.candidateId))).limit(1);
  if (!application) throw new Error("Não foi possível registrar a candidatura.");
  await db.insert(applicationHistory).values({
    applicationId: application.id,
    status: "received",
    note: "Candidatura enviada pelo candidato.",
    changedByUserId,
  });
  return application;
}

export async function listApplicationsForCandidate(userId: number) {
  const db = await getDb();
  assertDatabase(db);
  return db.select({
    id: applications.id,
    status: applications.status,
    currentStage: applications.currentStage,
    submittedAt: applications.submittedAt,
    jobId: jobs.id,
    jobTitle: jobs.title,
    jobDepartment: jobs.department,
    jobLocation: jobs.location,
  }).from(applications)
    .innerJoin(candidates, eq(applications.candidateId, candidates.id))
    .innerJoin(jobs, eq(applications.jobId, jobs.id))
    .where(eq(candidates.userId, userId))
    .orderBy(desc(applications.submittedAt));
}

export async function getCandidateProfile(userId: number) {
  const db = await getDb();
  assertDatabase(db);
  const [candidate] = await db.select().from(candidates).where(eq(candidates.userId, userId)).limit(1);
  if (!candidate) return null;
  const applicationRows = await db.select({
    id: applications.id,
    status: applications.status,
    currentStage: applications.currentStage,
    submittedAt: applications.submittedAt,
    resumeOriginalName: applications.resumeOriginalName,
    jobId: jobs.id,
    jobTitle: jobs.title,
    jobDepartment: jobs.department,
    jobLocation: jobs.location,
  }).from(applications)
    .innerJoin(jobs, eq(applications.jobId, jobs.id))
    .where(eq(applications.candidateId, candidate.id))
    .orderBy(desc(applications.submittedAt));
  return { candidate, applications: applicationRows };
}

export async function listAdminApplications(filters: { search?: string; status?: ApplicationStatus; jobId?: number }) {
  const db = await getDb();
  assertDatabase(db);
  const rows = await db.select({
    applicationId: applications.id,
    status: applications.status,
    currentStage: applications.currentStage,
    submittedAt: applications.submittedAt,
    candidateId: candidates.id,
    fullName: candidates.fullName,
    email: candidates.email,
    city: candidates.city,
    state: candidates.state,
    professionalArea: candidates.professionalArea,
    yearsExperience: candidates.yearsExperience,
    skills: candidates.skills,
    jobId: jobs.id,
    jobTitle: jobs.title,
    department: jobs.department,
  }).from(applications)
    .innerJoin(candidates, eq(applications.candidateId, candidates.id))
    .innerJoin(jobs, eq(applications.jobId, jobs.id))
    .orderBy(desc(applications.submittedAt));
  const query = filters.search?.toLocaleLowerCase() ?? "";
  return rows.filter(row => (!query || `${row.fullName} ${row.email} ${row.professionalArea} ${row.skills}`.toLocaleLowerCase().includes(query))
    && (!filters.status || row.status === filters.status)
    && (!filters.jobId || row.jobId === filters.jobId));
}

export async function getApplicationDetail(applicationId: number) {
  const db = await getDb();
  assertDatabase(db);
  const [application] = await db.select({
    applicationId: applications.id,
    status: applications.status,
    currentStage: applications.currentStage,
    submittedAt: applications.submittedAt,
    resumeKey: applications.resumeKey,
    resumeOriginalName: applications.resumeOriginalName,
    candidateId: candidates.id,
    candidateUserId: candidates.userId,
    fullName: candidates.fullName,
    email: candidates.email,
    phone: candidates.phone,
    city: candidates.city,
    state: candidates.state,
    professionalArea: candidates.professionalArea,
    yearsExperience: candidates.yearsExperience,
    skills: candidates.skills,
    portfolioUrl: candidates.portfolioUrl,
    linkedinUrl: candidates.linkedinUrl,
    availability: candidates.availability,
    education: candidates.education,
    courses: candidates.courses,
    presentation: candidates.presentation,
    jobId: jobs.id,
    jobTitle: jobs.title,
    department: jobs.department,
  }).from(applications)
    .innerJoin(candidates, eq(applications.candidateId, candidates.id))
    .innerJoin(jobs, eq(applications.jobId, jobs.id))
    .where(eq(applications.id, applicationId)).limit(1);
  if (!application) return null;
  const history = await db.select().from(applicationHistory).where(eq(applicationHistory.applicationId, applicationId)).orderBy(desc(applicationHistory.createdAt));
  return { ...application, history };
}

export async function updateApplicationStatus(applicationId: number, status: ApplicationStatus, note: string, changedByUserId: number) {
  const db = await getDb();
  assertDatabase(db);
  const existing = await getApplicationDetail(applicationId);
  if (!existing) return null;
  const historyEntry = applicationHistoryEntry(status, note);
  await db.update(applications).set({ status, currentStage: historyEntry.stage }).where(eq(applications.id, applicationId));
  await db.insert(applicationHistory).values({ applicationId, status: historyEntry.status, note: historyEntry.note, changedByUserId });
  return getApplicationDetail(applicationId);
}

export async function getAdminOverview() {
  const db = await getDb();
  assertDatabase(db);
  const [jobRows, applicationRows] = await Promise.all([db.select().from(jobs), db.select().from(applications)]);
  const statusCounts = applicationRows.reduce<Record<string, number>>((acc, application) => {
    acc[application.status] = (acc[application.status] ?? 0) + 1;
    return acc;
  }, {});
  return {
    openJobs: jobRows.filter(job => job.status === "published").length,
    totalApplications: applicationRows.length,
    activeCandidates: applicationRows.filter(application => ["received", "screening", "interview", "offer"].includes(application.status)).length,
    hiredCandidates: applicationRows.filter(application => application.status === "hired").length,
    statusCounts,
    recentJobs: jobRows.sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime()).slice(0, 5).map(job => ({
      ...job,
      applicationsCount: applicationRows.filter(application => application.jobId === job.id).length,
    })),
  };
}
