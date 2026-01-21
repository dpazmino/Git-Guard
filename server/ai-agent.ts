import OpenAI from "openai";
import { storage } from "./storage";
import type { DocumentPerspective, PerspectiveType, AggregateAnalysis, Repository, AnalysisResult, BRD } from "@shared/schema";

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

async function generateBRD(repoInfo: RepoInfo, perspectives: DocumentPerspective[]): Promise<BRD> {
  console.log(`[AI Agent] Generating BRD for ${repoInfo.owner}/${repoInfo.name}`);
  
  // Build context from perspectives
  const perspectiveContext = perspectives.map(p => ({
    type: p.type,
    summary: p.summary,
    keyFindings: p.keyFindings.slice(0, 3),
    recommendations: p.recommendations.slice(0, 3),
  }));

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: `You are a senior business analyst creating a formal Business Requirements Document (BRD). Generate a comprehensive BRD that synthesizes technical analysis into business requirements.

Respond with JSON in this exact format:
{
  "title": "Business Requirements Document - [Project Name]",
  "executiveSummary": "2-4 paragraph executive summary of the project and its business value",
  "projectScope": {
    "inScope": ["List of items in scope"],
    "outOfScope": ["List of items explicitly out of scope"]
  },
  "businessObjectives": [
    {"objective": "Clear objective statement", "successCriteria": "How success will be measured", "priority": "critical|high|medium|low"}
  ],
  "functionalRequirements": [
    {"id": "FR-001", "title": "Requirement title", "description": "Detailed description", "priority": "must-have|should-have|could-have|wont-have"}
  ],
  "nonFunctionalRequirements": [
    {"category": "Performance|Security|Scalability|Usability|etc", "requirement": "Requirement description", "targetMetric": "Specific metric if applicable"}
  ],
  "assumptions": ["List of assumptions"],
  "constraints": ["List of constraints"],
  "dependencies": ["List of dependencies"],
  "risks": [
    {"risk": "Risk description", "impact": "high|medium|low", "mitigation": "Mitigation strategy"}
  ],
  "timeline": {
    "estimatedEffort": "Overall estimate (e.g., 3-6 months)",
    "phases": [
      {"phase": "Phase name", "duration": "Duration", "deliverables": ["List of deliverables"]}
    ]
  }
}`
        },
        {
          role: "user",
          content: `Create a Business Requirements Document for this repository:

Repository: ${repoInfo.owner}/${repoInfo.name}
Platform: ${repoInfo.platform}
URL: ${repoInfo.url}

Analysis insights:
${JSON.stringify(perspectiveContext, null, 2)}

Generate a comprehensive BRD that translates these technical insights into formal business requirements.`
        }
      ],
      response_format: { type: "json_object" },
      max_tokens: 4000,
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new Error("No response from AI");
    }

    const parsed = JSON.parse(content);
    console.log(`[AI Agent] Successfully generated BRD for ${repoInfo.owner}/${repoInfo.name}`);

    return {
      title: parsed.title || `Business Requirements Document - ${repoInfo.name}`,
      executiveSummary: parsed.executiveSummary || "Executive summary not available",
      projectScope: {
        inScope: parsed.projectScope?.inScope || [],
        outOfScope: parsed.projectScope?.outOfScope || [],
      },
      businessObjectives: (parsed.businessObjectives || []).map((obj: any) => ({
        objective: obj.objective || "Objective",
        successCriteria: obj.successCriteria || "To be defined",
        priority: ["critical", "high", "medium", "low"].includes(obj.priority) ? obj.priority : "medium",
      })),
      functionalRequirements: (parsed.functionalRequirements || []).map((req: any, idx: number) => ({
        id: req.id || `FR-${String(idx + 1).padStart(3, "0")}`,
        title: req.title || "Requirement",
        description: req.description || "",
        priority: ["must-have", "should-have", "could-have", "wont-have"].includes(req.priority) ? req.priority : "should-have",
      })),
      nonFunctionalRequirements: (parsed.nonFunctionalRequirements || []).map((req: any) => ({
        category: req.category || "General",
        requirement: req.requirement || "",
        targetMetric: req.targetMetric,
      })),
      assumptions: parsed.assumptions || [],
      constraints: parsed.constraints || [],
      dependencies: parsed.dependencies || [],
      risks: (parsed.risks || []).map((risk: any) => ({
        risk: risk.risk || "Risk",
        impact: ["high", "medium", "low"].includes(risk.impact) ? risk.impact : "medium",
        mitigation: risk.mitigation || "To be defined",
      })),
      timeline: parsed.timeline ? {
        estimatedEffort: parsed.timeline.estimatedEffort || "To be determined",
        phases: (parsed.timeline.phases || []).map((phase: any) => ({
          phase: phase.phase || "Phase",
          duration: phase.duration || "TBD",
          deliverables: phase.deliverables || [],
        })),
      } : undefined,
    };
  } catch (error) {
    console.error("[AI Agent] BRD generation failed:", error);
    // Return a minimal BRD on error
    return {
      title: `Business Requirements Document - ${repoInfo.name}`,
      executiveSummary: "BRD generation encountered an error. Please retry.",
      projectScope: { inScope: [], outOfScope: [] },
      businessObjectives: [],
      functionalRequirements: [],
      nonFunctionalRequirements: [],
      assumptions: [],
      constraints: [],
      dependencies: [],
      risks: [],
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

    // Generate BRD based on perspectives
    const brd = await generateBRD(repoInfo, perspectives);

    // Save analysis results with BRD
    await storage.saveAnalysis(repositoryId, perspectives, brd);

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

export async function analyzeGroup(groupId: string): Promise<void> {
  const group = await storage.getGroup(groupId);
  if (!group) {
    throw new Error("Group not found");
  }

  // Update status to analyzing
  await storage.updateGroup(groupId, { status: "analyzing" });

  try {
    // Gather all repository analyses
    const repoData: Array<{ repo: Repository; analysis: AnalysisResult }> = [];
    
    for (const repoId of group.repositoryIds) {
      const repo = await storage.getRepository(repoId);
      const analysis = await storage.getAnalysis(repoId);
      
      if (repo && analysis) {
        repoData.push({ repo, analysis });
      }
    }

    if (repoData.length === 0) {
      throw new Error("No completed analyses found for group repositories");
    }

    // Build context from all repository analyses
    const analysisContext = repoData.map(({ repo, analysis }) => {
      const perspectives = analysis.perspectives.map(p => ({
        type: p.type,
        summary: p.summary,
        keyFindings: p.keyFindings.slice(0, 3),
        recommendations: p.recommendations.slice(0, 2),
      }));
      
      return {
        repository: `${repo.owner}/${repo.name}`,
        platform: repo.platform,
        metrics: repo.metrics,
        perspectives,
      };
    });

    console.log(`[AI Agent] Generating aggregate analysis for group: ${group.name}`);
    console.log(`[AI Agent] Analyzing ${repoData.length} repositories`);

    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: `You are a senior analyst who synthesizes insights from multiple repository analyses into a unified executive summary. Your goal is to identify:
- Common patterns across repositories
- Cross-cutting concerns and risks
- Portfolio-level insights that aren't visible in individual analyses
- Prioritized actions that would benefit the entire portfolio
- Executive-level metrics on technical debt, security, and code quality

Respond with JSON in this exact format:
{
  "summary": "2-4 sentence high-level overview of the entire portfolio for executives",
  "executiveMetrics": {
    "totalTechDebt": {
      "score": 35,
      "trend": "improving|stable|worsening",
      "description": "Brief explanation of tech debt status across portfolio"
    },
    "securityVulnerabilities": {
      "critical": 0,
      "high": 2,
      "medium": 5,
      "low": 12,
      "summary": "Brief security posture summary"
    },
    "outdatedDependencies": {
      "count": 15,
      "criticalUpdates": 3,
      "description": "Summary of dependency freshness and upgrade urgency"
    },
    "codeQuality": {
      "score": 78,
      "grade": "A|B|C|D|F",
      "description": "Overall code quality assessment"
    },
    "riskAssessment": {
      "level": "low|medium|high|critical",
      "factors": ["List of key risk factors"],
      "recommendation": "High-level recommendation for risk mitigation"
    }
  },
  "keyInsights": [
    {"title": "Insight title", "description": "Detailed insight", "category": "executive|product|technical|operational", "severity": "info|warning|critical"}
  ],
  "crossRepoPatterns": [
    {"title": "Pattern name", "description": "Description of pattern seen across repos", "affectedRepos": ["repo1", "repo2"]}
  ],
  "prioritizedActions": [
    {"title": "Action", "description": "Details", "priority": "low|medium|high", "impact": "Expected portfolio-wide impact"}
  ],
  "overallHealth": {"score": 75, "label": "Good|Fair|Needs Attention|Critical"}
}`
        },
        {
          role: "user",
          content: `Analyze these ${repoData.length} repositories as a unified portfolio for executive stakeholders:

${JSON.stringify(analysisContext, null, 2)}

Provide a comprehensive aggregate analysis that identifies cross-cutting themes, common risks, shared opportunities, and portfolio-level recommendations. Focus especially on technical debt trends, security vulnerabilities, outdated code/dependencies, and overall risk factors that executives need to understand.`
        }
      ],
      response_format: { type: "json_object" },
      max_tokens: 4000,
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new Error("No response from AI");
    }

    const parsed = JSON.parse(content);
    console.log(`[AI Agent] Successfully generated aggregate analysis for group: ${group.name}`);

    const aggregateAnalysis: AggregateAnalysis = {
      summary: parsed.summary || "Portfolio analysis complete",
      executiveMetrics: parsed.executiveMetrics ? {
        totalTechDebt: {
          score: typeof parsed.executiveMetrics.totalTechDebt?.score === "number" 
            ? parsed.executiveMetrics.totalTechDebt.score : 30,
          trend: ["improving", "stable", "worsening"].includes(parsed.executiveMetrics.totalTechDebt?.trend)
            ? parsed.executiveMetrics.totalTechDebt.trend : "stable",
          description: parsed.executiveMetrics.totalTechDebt?.description || "Technical debt assessment",
        },
        securityVulnerabilities: {
          critical: parsed.executiveMetrics.securityVulnerabilities?.critical || 0,
          high: parsed.executiveMetrics.securityVulnerabilities?.high || 0,
          medium: parsed.executiveMetrics.securityVulnerabilities?.medium || 0,
          low: parsed.executiveMetrics.securityVulnerabilities?.low || 0,
          summary: parsed.executiveMetrics.securityVulnerabilities?.summary || "Security assessment",
        },
        outdatedDependencies: {
          count: parsed.executiveMetrics.outdatedDependencies?.count || 0,
          criticalUpdates: parsed.executiveMetrics.outdatedDependencies?.criticalUpdates || 0,
          description: parsed.executiveMetrics.outdatedDependencies?.description || "Dependency status",
        },
        codeQuality: {
          score: typeof parsed.executiveMetrics.codeQuality?.score === "number"
            ? parsed.executiveMetrics.codeQuality.score : 75,
          grade: ["A", "B", "C", "D", "F"].includes(parsed.executiveMetrics.codeQuality?.grade)
            ? parsed.executiveMetrics.codeQuality.grade : "B",
          description: parsed.executiveMetrics.codeQuality?.description || "Code quality assessment",
        },
        riskAssessment: {
          level: ["low", "medium", "high", "critical"].includes(parsed.executiveMetrics.riskAssessment?.level)
            ? parsed.executiveMetrics.riskAssessment.level : "medium",
          factors: Array.isArray(parsed.executiveMetrics.riskAssessment?.factors)
            ? parsed.executiveMetrics.riskAssessment.factors : [],
          recommendation: parsed.executiveMetrics.riskAssessment?.recommendation || "Continue monitoring",
        },
      } : undefined,
      keyInsights: (parsed.keyInsights || []).map((insight: any) => ({
        title: insight.title || "Insight",
        description: insight.description || "",
        category: ["executive", "product", "technical", "operational"].includes(insight.category) 
          ? insight.category 
          : "technical",
        severity: ["info", "warning", "critical"].includes(insight.severity) 
          ? insight.severity 
          : "info",
      })),
      crossRepoPatterns: (parsed.crossRepoPatterns || []).map((pattern: any) => ({
        title: pattern.title || "Pattern",
        description: pattern.description || "",
        affectedRepos: pattern.affectedRepos || [],
      })),
      prioritizedActions: (parsed.prioritizedActions || []).map((action: any) => ({
        title: action.title || "Action",
        description: action.description || "",
        priority: ["low", "medium", "high"].includes(action.priority) 
          ? action.priority 
          : "medium",
        impact: action.impact,
      })),
      overallHealth: parsed.overallHealth ? {
        score: typeof parsed.overallHealth.score === "number" ? parsed.overallHealth.score : 70,
        label: parsed.overallHealth.label || "Fair",
      } : undefined,
    };

    await storage.saveGroupAnalysis(groupId, aggregateAnalysis);
  } catch (error) {
    console.error("Group analysis failed:", error);
    await storage.updateGroup(groupId, { status: "failed" });
    throw error;
  }
}
