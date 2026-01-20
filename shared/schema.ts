import { z } from "zod";
import { pgTable, text, varchar } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";

export const perspectiveTypes = ["executive", "product", "technical", "operational"] as const;
export type PerspectiveType = typeof perspectiveTypes[number];

export const analysisStatusTypes = ["pending", "analyzing", "completed", "failed"] as const;
export type AnalysisStatus = typeof analysisStatusTypes[number];

export const repositorySchema = z.object({
  id: z.string(),
  url: z.string().url(),
  name: z.string(),
  owner: z.string(),
  platform: z.enum(["github", "gitlab"]),
  status: z.enum(analysisStatusTypes),
  createdAt: z.string(),
  metrics: z.object({
    linesOfCode: z.number().optional(),
    testCoverage: z.number().optional(),
    techDebtScore: z.number().optional(),
    securityIssues: z.number().optional(),
    dependencies: z.number().optional(),
    lastCommit: z.string().optional(),
  }).optional(),
});

export const documentPerspectiveSchema = z.object({
  type: z.enum(perspectiveTypes),
  title: z.string(),
  summary: z.string(),
  keyFindings: z.array(z.object({
    title: z.string(),
    description: z.string(),
    severity: z.enum(["info", "warning", "critical"]).optional(),
  })),
  recommendations: z.array(z.object({
    title: z.string(),
    description: z.string(),
    priority: z.enum(["low", "medium", "high"]),
    impact: z.string().optional(),
  })),
  content: z.string(),
});

export const analysisResultSchema = z.object({
  id: z.string(),
  repositoryId: z.string(),
  createdAt: z.string(),
  perspectives: z.array(documentPerspectiveSchema),
});

export const insertRepositorySchema = z.object({
  url: z.string().url(),
});

export type Repository = z.infer<typeof repositorySchema>;
export type InsertRepository = z.infer<typeof insertRepositorySchema>;
export type DocumentPerspective = z.infer<typeof documentPerspectiveSchema>;
export type AnalysisResult = z.infer<typeof analysisResultSchema>;

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
