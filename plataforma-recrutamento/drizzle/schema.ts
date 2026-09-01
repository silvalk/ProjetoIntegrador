import { boolean, datetime, int, mysqlEnum, mysqlTable, text, timestamp, unique, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** OAuth identifier (openId) returned from the authentication callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  passwordHash: varchar("passwordHash", { length: 255 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
}, table => [unique("users_email_unique").on(table.email)]);

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

export const jobs = mysqlTable("jobs", {
  id: int("id").autoincrement().primaryKey(),
  slug: varchar("slug", { length: 190 }).notNull().unique(),
  title: varchar("title", { length: 160 }).notNull(),
  department: varchar("department", { length: 100 }).notNull(),
  location: varchar("location", { length: 120 }).notNull(),
  workplaceType: mysqlEnum("workplaceType", ["remote", "hybrid", "onsite"]).notNull(),
  employmentType: mysqlEnum("employmentType", ["full_time", "contract", "internship", "freelance"]).notNull(),
  level: varchar("level", { length: 60 }).notNull(),
  salaryRange: varchar("salaryRange", { length: 100 }),
  description: text("description").notNull(),
  requirements: text("requirements").notNull(),
  benefits: text("benefits"),
  status: mysqlEnum("status", ["draft", "published", "paused", "closed"]).notNull().default("draft"),
  publishedAt: datetime("publishedAt"),
  closedAt: datetime("closedAt"),
  createdByUserId: int("createdByUserId"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const candidates = mysqlTable("candidates", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique(),
  fullName: varchar("fullName", { length: 180 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  phone: varchar("phone", { length: 40 }).notNull(),
  city: varchar("city", { length: 100 }).notNull(),
  state: varchar("state", { length: 100 }).notNull(),
  professionalArea: varchar("professionalArea", { length: 120 }).notNull(),
  yearsExperience: int("yearsExperience").notNull(),
  skills: text("skills").notNull(),
  portfolioUrl: varchar("portfolioUrl", { length: 500 }),
  linkedinUrl: varchar("linkedinUrl", { length: 500 }),
  availability: varchar("availability", { length: 120 }).notNull(),
  education: text("education"),
  courses: text("courses"),
  presentation: text("presentation").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const applications = mysqlTable("applications", {
  id: int("id").autoincrement().primaryKey(),
  jobId: int("jobId").notNull(),
  candidateId: int("candidateId").notNull(),
  status: mysqlEnum("status", ["received", "screening", "interview", "offer", "hired", "rejected", "withdrawn"]).notNull().default("received"),
  currentStage: varchar("currentStage", { length: 100 }).notNull().default("Recebida"),
  resumeKey: varchar("resumeKey", { length: 500 }).notNull(),
  resumeOriginalName: varchar("resumeOriginalName", { length: 180 }).notNull(),
  resumeMimeType: varchar("resumeMimeType", { length: 150 }).notNull(),
  resumeSize: int("resumeSize").notNull(),
  submittedAt: timestamp("submittedAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, table => [unique("applications_job_candidate_unique").on(table.jobId, table.candidateId)]);

export const applicationHistory = mysqlTable("applicationHistory", {
  id: int("id").autoincrement().primaryKey(),
  applicationId: int("applicationId").notNull(),
  status: mysqlEnum("status", ["received", "screening", "interview", "offer", "hired", "rejected", "withdrawn"]).notNull(),
  note: text("note").notNull(),
  changedByUserId: int("changedByUserId").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const platformSettings = mysqlTable("platformSettings", {
  id: int("id").primaryKey(),
  companyName: varchar("companyName", { length: 120 }).notNull(),
  tagline: varchar("tagline", { length: 240 }).notNull(),
  about: text("about"),
  website: varchar("website", { length: 500 }),
  contactEmail: varchar("contactEmail", { length: 320 }),
  contactPhone: varchar("contactPhone", { length: 40 }),
  address: varchar("address", { length: 320 }),
  privacyUrl: varchar("privacyUrl", { length: 500 }),
  applicationNotificationsEnabled: boolean("applicationNotificationsEnabled").notNull().default(true),
  updatedByUserId: int("updatedByUserId").notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Job = typeof jobs.$inferSelect;
export type Candidate = typeof candidates.$inferSelect;
export type Application = typeof applications.$inferSelect;
export type InsertJob = typeof jobs.$inferInsert;
export type InsertCandidate = typeof candidates.$inferInsert;
export type InsertApplication = typeof applications.$inferInsert;
export type InsertPlatformSettings = typeof platformSettings.$inferInsert;
