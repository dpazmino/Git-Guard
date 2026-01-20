import { randomUUID } from "crypto";
import type { Repository, InsertRepository, AnalysisResult, DocumentPerspective } from "@shared/schema";

export interface IStorage {
  getRepository(id: string): Promise<Repository | undefined>;
  getAllRepositories(): Promise<Repository[]>;
  createRepository(data: InsertRepository): Promise<Repository>;
  updateRepository(id: string, data: Partial<Repository>): Promise<Repository | undefined>;
  deleteRepository(id: string): Promise<void>;
  getAnalysis(repositoryId: string): Promise<AnalysisResult | undefined>;
  saveAnalysis(repositoryId: string, perspectives: DocumentPerspective[]): Promise<AnalysisResult>;
}

function parseRepoUrl(url: string): { owner: string; name: string; platform: "github" | "gitlab" } {
  const urlObj = new URL(url);
  const pathParts = urlObj.pathname.split("/").filter(Boolean);
  const platform = urlObj.hostname.includes("gitlab") ? "gitlab" : "github";
  
  return {
    owner: pathParts[0] || "unknown",
    name: pathParts[1]?.replace(".git", "") || "unknown",
    platform,
  };
}

export class MemStorage implements IStorage {
  private repositories: Map<string, Repository>;
  private analyses: Map<string, AnalysisResult>;

  constructor() {
    this.repositories = new Map();
    this.analyses = new Map();
  }

  async getRepository(id: string): Promise<Repository | undefined> {
    return this.repositories.get(id);
  }

  async getAllRepositories(): Promise<Repository[]> {
    return Array.from(this.repositories.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async createRepository(data: InsertRepository): Promise<Repository> {
    const id = randomUUID();
    const parsed = parseRepoUrl(data.url);
    
    const repository: Repository = {
      id,
      url: data.url,
      name: parsed.name,
      owner: parsed.owner,
      platform: parsed.platform,
      status: "pending",
      createdAt: new Date().toISOString(),
    };
    
    this.repositories.set(id, repository);
    return repository;
  }

  async updateRepository(id: string, data: Partial<Repository>): Promise<Repository | undefined> {
    const existing = this.repositories.get(id);
    if (!existing) return undefined;
    
    const updated = { ...existing, ...data };
    this.repositories.set(id, updated);
    return updated;
  }

  async deleteRepository(id: string): Promise<void> {
    this.repositories.delete(id);
    this.analyses.delete(id);
  }

  async getAnalysis(repositoryId: string): Promise<AnalysisResult | undefined> {
    return this.analyses.get(repositoryId);
  }

  async saveAnalysis(repositoryId: string, perspectives: DocumentPerspective[]): Promise<AnalysisResult> {
    const analysis: AnalysisResult = {
      id: randomUUID(),
      repositoryId,
      createdAt: new Date().toISOString(),
      perspectives,
    };
    
    this.analyses.set(repositoryId, analysis);
    return analysis;
  }
}

export const storage = new MemStorage();
