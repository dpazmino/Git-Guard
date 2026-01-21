import { randomUUID } from "crypto";
import type { Repository, InsertRepository, AnalysisResult, DocumentPerspective, Group, InsertGroup, AggregateAnalysis, BRD } from "@shared/schema";

export interface IStorage {
  getRepository(id: string): Promise<Repository | undefined>;
  getAllRepositories(): Promise<Repository[]>;
  createRepository(data: InsertRepository): Promise<Repository>;
  updateRepository(id: string, data: Partial<Repository>): Promise<Repository | undefined>;
  deleteRepository(id: string): Promise<void>;
  getAnalysis(repositoryId: string): Promise<AnalysisResult | undefined>;
  saveAnalysis(repositoryId: string, perspectives: DocumentPerspective[], brd?: BRD): Promise<AnalysisResult>;
  updateAnalysisBRD(repositoryId: string, brd: BRD): Promise<AnalysisResult | undefined>;
  getGroup(id: string): Promise<Group | undefined>;
  getAllGroups(): Promise<Group[]>;
  createGroup(data: InsertGroup): Promise<Group>;
  updateGroup(id: string, data: Partial<Group>): Promise<Group | undefined>;
  deleteGroup(id: string): Promise<void>;
  saveGroupAnalysis(groupId: string, analysis: AggregateAnalysis): Promise<Group | undefined>;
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
  private groups: Map<string, Group>;

  constructor() {
    this.repositories = new Map();
    this.analyses = new Map();
    this.groups = new Map();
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

  async saveAnalysis(repositoryId: string, perspectives: DocumentPerspective[], brd?: BRD): Promise<AnalysisResult> {
    const analysis: AnalysisResult = {
      id: randomUUID(),
      repositoryId,
      createdAt: new Date().toISOString(),
      perspectives,
      brd,
    };
    
    this.analyses.set(repositoryId, analysis);
    return analysis;
  }

  async updateAnalysisBRD(repositoryId: string, brd: BRD): Promise<AnalysisResult | undefined> {
    const existing = this.analyses.get(repositoryId);
    if (!existing) return undefined;
    
    const updated = { ...existing, brd };
    this.analyses.set(repositoryId, updated);
    return updated;
  }

  async getGroup(id: string): Promise<Group | undefined> {
    return this.groups.get(id);
  }

  async getAllGroups(): Promise<Group[]> {
    return Array.from(this.groups.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async createGroup(data: InsertGroup): Promise<Group> {
    const id = randomUUID();
    const group: Group = {
      id,
      name: data.name,
      description: data.description,
      repositoryIds: data.repositoryIds,
      status: "pending",
      createdAt: new Date().toISOString(),
    };
    
    this.groups.set(id, group);
    return group;
  }

  async updateGroup(id: string, data: Partial<Group>): Promise<Group | undefined> {
    const existing = this.groups.get(id);
    if (!existing) return undefined;
    
    const updated = { ...existing, ...data };
    this.groups.set(id, updated);
    return updated;
  }

  async deleteGroup(id: string): Promise<void> {
    this.groups.delete(id);
  }

  async saveGroupAnalysis(groupId: string, analysis: AggregateAnalysis): Promise<Group | undefined> {
    const existing = this.groups.get(groupId);
    if (!existing) return undefined;
    
    const updated: Group = {
      ...existing,
      status: "completed",
      aggregateAnalysis: analysis,
    };
    this.groups.set(groupId, updated);
    return updated;
  }
}

export const storage = new MemStorage();
