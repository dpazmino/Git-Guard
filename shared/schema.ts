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

export const brdSchema = z.object({
  title: z.string(),
  executiveSummary: z.string(),
  projectScope: z.object({
    inScope: z.array(z.string()),
    outOfScope: z.array(z.string()),
  }),
  businessObjectives: z.array(z.object({
    objective: z.string(),
    successCriteria: z.string(),
    priority: z.enum(["critical", "high", "medium", "low"]),
  })),
  functionalRequirements: z.array(z.object({
    id: z.string(),
    title: z.string(),
    description: z.string(),
    priority: z.enum(["must-have", "should-have", "could-have", "wont-have"]),
  })),
  nonFunctionalRequirements: z.array(z.object({
    category: z.string(),
    requirement: z.string(),
    targetMetric: z.string().optional(),
  })),
  assumptions: z.array(z.string()),
  constraints: z.array(z.string()),
  dependencies: z.array(z.string()),
  risks: z.array(z.object({
    risk: z.string(),
    impact: z.enum(["high", "medium", "low"]),
    mitigation: z.string(),
  })),
  timeline: z.object({
    estimatedEffort: z.string(),
    phases: z.array(z.object({
      phase: z.string(),
      duration: z.string(),
      deliverables: z.array(z.string()),
    })),
  }).optional(),
});

export const analysisResultSchema = z.object({
  id: z.string(),
  repositoryId: z.string(),
  createdAt: z.string(),
  perspectives: z.array(documentPerspectiveSchema),
  brd: brdSchema.optional(),
});

export type BRD = z.infer<typeof brdSchema>;

export const insertRepositorySchema = z.object({
  url: z.string().url(),
});

export type Repository = z.infer<typeof repositorySchema>;
export type InsertRepository = z.infer<typeof insertRepositorySchema>;
export type DocumentPerspective = z.infer<typeof documentPerspectiveSchema>;
export type AnalysisResult = z.infer<typeof analysisResultSchema>;

export const groupSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().optional(),
  repositoryIds: z.array(z.string()),
  status: z.enum(analysisStatusTypes),
  createdAt: z.string(),
  aggregateAnalysis: z.object({
    summary: z.string(),
    executiveMetrics: z.object({
      totalTechDebt: z.object({
        score: z.number(),
        trend: z.enum(["improving", "stable", "worsening"]),
        description: z.string(),
      }),
      securityVulnerabilities: z.object({
        critical: z.number(),
        high: z.number(),
        medium: z.number(),
        low: z.number(),
        summary: z.string(),
      }),
      outdatedDependencies: z.object({
        count: z.number(),
        criticalUpdates: z.number(),
        description: z.string(),
      }),
      codeQuality: z.object({
        score: z.number(),
        grade: z.enum(["A", "B", "C", "D", "F"]),
        description: z.string(),
      }),
      riskAssessment: z.object({
        level: z.enum(["low", "medium", "high", "critical"]),
        factors: z.array(z.string()),
        recommendation: z.string(),
      }),
    }).optional(),
    keyInsights: z.array(z.object({
      title: z.string(),
      description: z.string(),
      category: z.enum(["executive", "product", "technical", "operational"]),
      severity: z.enum(["info", "warning", "critical"]).optional(),
    })),
    crossRepoPatterns: z.array(z.object({
      title: z.string(),
      description: z.string(),
      affectedRepos: z.array(z.string()),
    })),
    prioritizedActions: z.array(z.object({
      title: z.string(),
      description: z.string(),
      priority: z.enum(["low", "medium", "high"]),
      impact: z.string().optional(),
    })),
    overallHealth: z.object({
      score: z.number(),
      label: z.string(),
    }).optional(),
  }).optional(),
});

export const insertGroupSchema = z.object({
  name: z.string().min(1, "Group name is required"),
  description: z.string().optional(),
  repositoryIds: z.array(z.string()).min(1, "Select at least one repository"),
});

export type Group = z.infer<typeof groupSchema>;
export type InsertGroup = z.infer<typeof insertGroupSchema>;
export type AggregateAnalysis = NonNullable<Group["aggregateAnalysis"]>;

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
