import OpenAI from "openai";
import { storage } from "./storage";
import type { DocumentPerspective, PerspectiveType } from "@shared/schema";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

interface RepoInfo {
  url: string;
  name: string;
  owner: string;
  platform: string;
}

const perspectivePrompts: Record<PerspectiveType, { system: string; user: (repo: RepoInfo) => string }> = {
  executive: {
    system: `You are a senior business analyst who translates technical repositories into executive-level insights. Focus on:
- Business impact and strategic value
- ROI implications and cost considerations
- Risk assessment (compliance, security, market)
- Competitive advantages or gaps
- Resource and timeline implications

Respond with JSON in this exact format:
{
  "title": "Executive Summary",
  "summary": "2-3 sentence high-level overview for C-level executives",
  "keyFindings": [
    {"title": "Finding title", "description": "Detailed finding", "severity": "info|warning|critical"}
  ],
  "recommendations": [
    {"title": "Recommendation", "description": "Details", "priority": "low|medium|high", "impact": "Expected business impact"}
  ],
  "content": "<p>Detailed HTML content with executive insights</p>"
}`,
    user: (repo) => `Analyze this ${repo.platform} repository for executive stakeholders:
Repository: ${repo.owner}/${repo.name}
URL: ${repo.url}

Based on the repository name and context, provide an executive summary covering business value, risks, and strategic recommendations. Generate realistic insights as if you analyzed the codebase.`,
  },
  
  product: {
    system: `You are a product manager who analyzes repositories for product insights. Focus on:
- User-facing features and capabilities
- Feature gaps vs competitors or roadmap
- User experience considerations
- Adoption risks and user impact
- Integration possibilities

Respond with JSON in this exact format:
{
  "title": "Product Analysis",
  "summary": "2-3 sentence product-focused overview",
  "keyFindings": [
    {"title": "Finding title", "description": "Detailed finding", "severity": "info|warning|critical"}
  ],
  "recommendations": [
    {"title": "Recommendation", "description": "Details", "priority": "low|medium|high", "impact": "Expected product impact"}
  ],
  "content": "<p>Detailed HTML content with product insights</p>"
}`,
    user: (repo) => `Analyze this ${repo.platform} repository from a product perspective:
Repository: ${repo.owner}/${repo.name}
URL: ${repo.url}

Provide product analysis covering features, user impact, and roadmap recommendations. Generate realistic insights as if you analyzed the codebase.`,
  },
  
  technical: {
    system: `You are a senior software architect who performs technical analysis. Focus on:
- Architecture patterns and code quality
- Technical debt assessment
- Security vulnerabilities and concerns
- Scalability and performance considerations
- Dependency risks and upgrade paths
- Best practices compliance

Respond with JSON in this exact format:
{
  "title": "Technical Assessment",
  "summary": "2-3 sentence technical overview",
  "keyFindings": [
    {"title": "Finding title", "description": "Detailed finding", "severity": "info|warning|critical"}
  ],
  "recommendations": [
    {"title": "Recommendation", "description": "Details", "priority": "low|medium|high", "impact": "Expected technical impact"}
  ],
  "content": "<p>Detailed HTML content with technical analysis</p>"
}`,
    user: (repo) => `Perform technical analysis of this ${repo.platform} repository:
Repository: ${repo.owner}/${repo.name}
URL: ${repo.url}

Provide technical assessment covering architecture, security, tech debt, and improvement recommendations. Generate realistic insights as if you analyzed the codebase.`,
  },
  
  operational: {
    system: `You are a DevOps/SRE specialist who analyzes operational aspects. Focus on:
- Deployment complexity and CI/CD
- Monitoring and observability gaps
- Support burden and maintenance needs
- Common failure modes and runbook needs
- Infrastructure requirements
- Incident response considerations

Respond with JSON in this exact format:
{
  "title": "Operational Review",
  "summary": "2-3 sentence operational overview",
  "keyFindings": [
    {"title": "Finding title", "description": "Detailed finding", "severity": "info|warning|critical"}
  ],
  "recommendations": [
    {"title": "Recommendation", "description": "Details", "priority": "low|medium|high", "impact": "Expected operational impact"}
  ],
  "content": "<p>Detailed HTML content with operational insights</p>"
}`,
    user: (repo) => `Analyze operational aspects of this ${repo.platform} repository:
Repository: ${repo.owner}/${repo.name}
URL: ${repo.url}

Provide operational analysis covering deployment, monitoring, and maintenance recommendations. Generate realistic insights as if you analyzed the codebase.`,
  },
};

async function generatePerspective(
  perspectiveType: PerspectiveType,
  repoInfo: RepoInfo
): Promise<DocumentPerspective> {
  const prompts = perspectivePrompts[perspectiveType];
  
  try {
    console.log(`[AI Agent] Generating ${perspectiveType} perspective for ${repoInfo.owner}/${repoInfo.name}`);
    console.log(`[AI Agent] Using model: gpt-4o-mini, base URL: ${process.env.AI_INTEGRATIONS_OPENAI_BASE_URL}`);
    
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: prompts.system },
        { role: "user", content: prompts.user(repoInfo) },
      ],
      response_format: { type: "json_object" },
      max_tokens: 2048,
    });

    console.log(`[AI Agent] Response received for ${perspectiveType}:`, JSON.stringify(response.choices[0], null, 2).slice(0, 500));

    const content = response.choices[0]?.message?.content;
    if (!content) {
      console.error(`[AI Agent] No content in response for ${perspectiveType}`);
      throw new Error("No response from AI");
    }

    const parsed = JSON.parse(content);
    console.log(`[AI Agent] Successfully parsed ${perspectiveType} perspective`);
    
    return {
      type: perspectiveType,
      title: parsed.title || `${perspectiveType.charAt(0).toUpperCase() + perspectiveType.slice(1)} View`,
      summary: parsed.summary || "Analysis summary not available",
      keyFindings: parsed.keyFindings || [],
      recommendations: parsed.recommendations || [],
      content: parsed.content || "",
    };
  } catch (error) {
    console.error(`[AI Agent] Error generating ${perspectiveType} perspective:`, error);
    if (error instanceof Error) {
      console.error(`[AI Agent] Error message: ${error.message}`);
      console.error(`[AI Agent] Error stack: ${error.stack}`);
    }
    
    // Return a fallback perspective
    return {
      type: perspectiveType,
      title: `${perspectiveType.charAt(0).toUpperCase() + perspectiveType.slice(1)} View`,
      summary: "Unable to generate analysis. Please try again.",
      keyFindings: [],
      recommendations: [],
      content: "<p>Analysis could not be completed.</p>",
    };
  }
}

export async function analyzeRepository(repositoryId: string): Promise<void> {
  const repository = await storage.getRepository(repositoryId);
  if (!repository) {
    throw new Error("Repository not found");
  }

  // Update status to analyzing
  await storage.updateRepository(repositoryId, { status: "analyzing" });

  try {
    const repoInfo: RepoInfo = {
      url: repository.url,
      name: repository.name,
      owner: repository.owner,
      platform: repository.platform,
    };

    // Generate all perspectives in parallel for efficiency
    const perspectiveTypes: PerspectiveType[] = ["executive", "product", "technical", "operational"];
    
    const perspectives = await Promise.all(
      perspectiveTypes.map((type) => generatePerspective(type, repoInfo))
    );

    // Save analysis results
    await storage.saveAnalysis(repositoryId, perspectives);

    // Generate some mock metrics
    const metrics = {
      linesOfCode: Math.floor(Math.random() * 50000) + 5000,
      testCoverage: Math.floor(Math.random() * 40) + 40,
      techDebtScore: Math.floor(Math.random() * 30) + 20,
      securityIssues: Math.floor(Math.random() * 5),
      dependencies: Math.floor(Math.random() * 50) + 10,
      lastCommit: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toLocaleDateString(),
    };

    // Update repository with completed status and metrics
    await storage.updateRepository(repositoryId, {
      status: "completed",
      metrics,
    });
  } catch (error) {
    console.error("Repository analysis failed:", error);
    await storage.updateRepository(repositoryId, { status: "failed" });
    throw error;
  }
}
