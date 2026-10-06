export type Role = "user" | "admin";
export type User = { id: number; name: string; email: string; role: Role; photoUrl: string | null };
export type WorkplaceType = "remote" | "hybrid" | "onsite";
export type EmploymentType = "full_time" | "contract" | "internship" | "freelance";
export type JobStatus = "draft" | "published" | "paused" | "closed";
export type ApplicationStatus = "received" | "screening" | "interview" | "offer" | "hired" | "rejected" | "withdrawn";
export type JobInput = {
  title: string; department: string; location: string; workplaceType: WorkplaceType;
  employmentType: EmploymentType; level: string; salaryRange?: string;
  description: string; requirements: string; benefits?: string; status: JobStatus;
};
export type Job = Omit<JobInput, "salaryRange" | "benefits"> & {
  id: number; slug: string; salaryRange: string | null; benefits: string | null;
  publishedAt: Date | null; closedAt: Date | null; createdAt: Date; updatedAt: Date;
  createdByUserId: number | null;
};
export type AdminJob = Job & { applicationsCount: number };
export type Candidate = {
  id: number; userId: number; fullName: string; email: string; phone: string; city: string;
  state: string; professionalArea: string; yearsExperience: number; skills: string;
  portfolioUrl: string | null; linkedinUrl: string | null; availability: string;
  education: string | null; courses: string | null; presentation: string; createdAt: Date; updatedAt: Date;
  photoUrl: string | null; resumeOriginalName: string | null; resumeMimeType: string | null; resumeSize: number | null;
};
export type DadosPerfil = Omit<Candidate, "id" | "userId" | "createdAt" | "updatedAt" | "photoUrl" | "resumeOriginalName" | "resumeMimeType" | "resumeSize">;
export type ArquivoEnvio = { name: string; mimeType: string; size: number; base64: string };
export type PerfilInput = DadosPerfil & { resume?: ArquivoEnvio };
export type PerfilProfissional = { user: User; candidate: Candidate | null; applications: ApplicationSummary[] };
export type Talento = Candidate & { applicationsCount: number };
export type PaginaTalentos = { data: Talento[]; total: number; currentPage: number; lastPage: number; areas: string[] };
export type DetalheTalento = { candidate: Talento; applications: ApplicationSummary[] };
export type ApplicationInput = DadosPerfil & {
  jobId: number; resume: { name: string; mimeType: string; size: number; base64: string };
};
export type ApplicationSummary = {
  id: number; status: ApplicationStatus; currentStage: string; submittedAt: Date; source: "candidate" | "admin";
  resumeOriginalName: string; jobId: number; jobTitle: string; jobDepartment: string; jobLocation: string;
};
export type AdminApplication = Pick<Candidate, "fullName" | "email" | "city" | "state" | "professionalArea" | "yearsExperience" | "skills"> & {
  applicationId: number; candidateId: number; jobId: number; jobTitle: string; department: string;
  status: ApplicationStatus; currentStage: string; submittedAt: Date; source: "candidate" | "admin";
};
export type ApplicationDetail = AdminApplication & Pick<Candidate, "phone" | "portfolioUrl" | "linkedinUrl" | "availability" | "education" | "courses" | "presentation"> & {
  resumeOriginalName: string;
  history: { id: number; status: ApplicationStatus; note: string; createdAt: Date }[];
};
export type PlatformSettings = {
  companyName: string; tagline: string; about: string; website: string; contactEmail: string;
  contactPhone: string; address: string; privacyUrl: string; applicationNotificationsEnabled: boolean;
};
export type Overview = {
  openJobs: number; totalApplications: number; activeCandidates: number; hiredCandidates: number;
  statusCounts: Partial<Record<ApplicationStatus, number>>; recentJobs: AdminJob[];
};

export type ApplicationRecord = {
  id: number; jobId: number; candidateId: number; status: ApplicationStatus; currentStage: string;
  resumeOriginalName: string; resumeMimeType: string; resumeSize: number; submittedAt: Date; updatedAt: Date;
};
