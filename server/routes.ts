import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertRepositorySchema } from "@shared/schema";
import { analyzeRepository } from "./ai-agent";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Get all repositories
  app.get("/api/repositories", async (req, res) => {
    try {
      const repositories = await storage.getAllRepositories();
      res.json(repositories);
    } catch (error) {
      console.error("Error fetching repositories:", error);
      res.status(500).json({ error: "Failed to fetch repositories" });
    }
  });

  // Get single repository
  app.get("/api/repositories/:id", async (req, res) => {
    try {
      const repository = await storage.getRepository(req.params.id);
      if (!repository) {
        return res.status(404).json({ error: "Repository not found" });
      }
      res.json(repository);
    } catch (error) {
      console.error("Error fetching repository:", error);
      res.status(500).json({ error: "Failed to fetch repository" });
    }
  });

  // Create new repository and start analysis
  app.post("/api/repositories", async (req, res) => {
    try {
      const validatedData = insertRepositorySchema.parse(req.body);
      const repository = await storage.createRepository(validatedData);
      
      // Start analysis in background
      analyzeRepository(repository.id).catch((error) => {
        console.error("Analysis failed:", error);
      });
      
      res.status(201).json(repository);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors[0].message });
      }
      console.error("Error creating repository:", error);
      res.status(500).json({ error: "Failed to create repository" });
    }
  });

  // Get analysis for repository
  app.get("/api/repositories/:id/analysis", async (req, res) => {
    try {
      const analysis = await storage.getAnalysis(req.params.id);
      if (!analysis) {
        return res.status(404).json({ error: "Analysis not found" });
      }
      res.json(analysis);
    } catch (error) {
      console.error("Error fetching analysis:", error);
      res.status(500).json({ error: "Failed to fetch analysis" });
    }
  });

  // Delete repository
  app.delete("/api/repositories/:id", async (req, res) => {
    try {
      await storage.deleteRepository(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting repository:", error);
      res.status(500).json({ error: "Failed to delete repository" });
    }
  });

  // SSE endpoint for analysis progress
  app.get("/api/repositories/:id/progress", async (req, res) => {
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");

    const repositoryId = req.params.id;
    
    const sendUpdate = async () => {
      const repository = await storage.getRepository(repositoryId);
      if (repository) {
        res.write(`data: ${JSON.stringify({ status: repository.status })}\n\n`);
        
        if (repository.status === "completed" || repository.status === "failed") {
          res.end();
          return true;
        }
      }
      return false;
    };

    // Send initial status
    await sendUpdate();

    // Poll for updates every 2 seconds
    const interval = setInterval(async () => {
      const done = await sendUpdate();
      if (done) {
        clearInterval(interval);
      }
    }, 2000);

    req.on("close", () => {
      clearInterval(interval);
    });
  });

  return httpServer;
}
