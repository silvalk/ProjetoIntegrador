import { z } from "zod";

export const jobStatusSchema = z.enum(["draft", "published", "paused", "closed"]);
export const applicationStatusSchema = z.enum([
  "received",
  "screening",
  "interview",
  "offer",
  "hired",
  "rejected",
  "withdrawn",
]);

export const jobInputSchema = z.object({
  title: z.string().trim().min(3).max(160),
  department: z.string().trim().min(2).max(100),
  location: z.string().trim().min(2).max(120),
  workplaceType: z.enum(["remote", "hybrid", "onsite"]),
  employmentType: z.enum(["full_time", "contract", "internship", "freelance"]),
  level: z.string().trim().min(2).max(60),
  salaryRange: z.string().trim().max(100).optional().default(""),
  description: z.string().trim().min(20).max(12000),
  requirements: z.string().trim().min(10).max(8000),
  benefits: z.string().trim().max(8000).optional().default(""),
  status: jobStatusSchema,
});

export const applicationInputSchema = z.object({
  jobId: z.number().int().positive(),
  fullName: z.string().trim().min(3).max(180),
  email: z.string().trim().email().max(320),
  phone: z.string().trim().min(8).max(40),
  city: z.string().trim().min(2).max(100),
  state: z.string().trim().min(2).max(100),
  professionalArea: z.string().trim().min(2).max(120),
  yearsExperience: z.number().int().min(0).max(60),
  skills: z.string().trim().min(2).max(1000),
  portfolioUrl: z.union([z.string().trim().url().max(500), z.literal("")]).default(""),
  linkedinUrl: z.union([z.string().trim().url().max(500), z.literal("")]).default(""),
  availability: z.string().trim().min(2).max(120),
  education: z.string().trim().max(1000).default(""),
  courses: z.string().trim().max(1000).default(""),
  presentation: z.string().trim().min(20).max(5000),
  resume: z.object({
    name: z.string().trim().min(3).max(180),
    mimeType: z.enum([
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ]),
    size: z.number().int().positive().max(5 * 1024 * 1024),
    base64: z.string().min(16).max(8 * 1024 * 1024),
  }),
});

export const platformSettingsSchema = z.object({
  companyName: z.string().trim().min(2).max(120),
  tagline: z.string().trim().min(10).max(240),
  about: z.string().trim().max(3000).default(""),
  website: z.union([z.string().trim().url().max(500), z.literal("")]).default(""),
  contactEmail: z.union([z.string().trim().email().max(320), z.literal("")]).default(""),
  contactPhone: z.string().trim().max(40).default(""),
  address: z.string().trim().max(320).default(""),
  privacyUrl: z.union([z.string().trim().url().max(500), z.literal("")]).default(""),
  applicationNotificationsEnabled: z.boolean().default(true),
});

export const applicationStatusUpdateSchema = z.object({
  applicationId: z.number().int().positive(),
  status: applicationStatusSchema,
  note: z.string().trim().max(1000).optional().default(""),
});

export const jobListInputSchema = z.object({
  search: z.string().trim().max(100).optional().default(""),
  department: z.string().trim().max(100).optional().default(""),
  workplaceType: z.enum(["remote", "hybrid", "onsite"]).optional(),
});
