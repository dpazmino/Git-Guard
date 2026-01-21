import { useQuery } from "@tanstack/react-query";
import { useParams, Link } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Progress } from "@/components/ui/progress";
import {
  ArrowLeft,
  Layers,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  Info,
  ArrowUp,
  ArrowRight,
  ArrowDown,
  TrendingUp,
  TrendingDown,
  Minus,
  Target,
  GitBranch,
  Briefcase,
  Package,
  Code2,
  Cog,
  Shield,
  AlertOctagon,
  Clock,
  Activity,
} from "lucide-react";
import type { Group, Repository } from "@shared/schema";

const categoryConfig = {
  executive: { icon: Briefcase, color: "text-chart-1", label: "Executive" },
  product: { icon: Package, color: "text-chart-2", label: "Product" },
  technical: { icon: Code2, color: "text-chart-4", label: "Technical" },
  operational: { icon: Cog, color: "text-chart-3", label: "Operational" },
};

const severityConfig = {
  info: { icon: Info, color: "text-blue-500", bg: "bg-blue-500/10" },
  warning: { icon: AlertTriangle, color: "text-yellow-500", bg: "bg-yellow-500/10" },
  critical: { icon: AlertTriangle, color: "text-red-500", bg: "bg-red-500/10" },
};

const priorityConfig = {
  low: { icon: ArrowDown, label: "Low", color: "text-muted-foreground" },
  medium: { icon: ArrowRight, label: "Medium", color: "text-yellow-500" },
  high: { icon: ArrowUp, label: "High", color: "text-red-500" },
};

export function GroupAnalysis() {
  const params = useParams<{ id: string }>();
  const groupId = params.id;

  const { data: group, isLoading: groupLoading } = useQuery<Group>({
    queryKey: ["/api/groups", groupId],
    refetchInterval: (data) => {
      const g = data?.state?.data;
      if (g?.status === "pending" || g?.status === "analyzing") {
        return 2000;
      }
      return false;
    },
  });

  const { data: repositories } = useQuery<Repository[]>({
    queryKey: ["/api/repositories"],
  });

  if (groupLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Skeleton className="h-9 w-9" />
          <div className="space-y-2">
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-4 w-32" />
          </div>
        </div>
        <Skeleton className="h-96 rounded-lg" />
      </div>
    );
  }

  if (!group) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh]">
        <AlertTriangle className="h-12 w-12 text-muted-foreground mb-4" />
        <h2 className="text-xl font-semibold mb-2">Group not found</h2>
        <p className="text-muted-foreground mb-4">
          The group you're looking for doesn't exist or has been removed.
        </p>
        <Link href="/groups">
          <Button>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Groups
          </Button>
        </Link>
      </div>
    );
  }

  const groupRepos = repositories?.filter((r) => group.repositoryIds.includes(r.id)) || [];
  const isAnalyzing = group.status === "analyzing" || group.status === "pending";
  const isCompleted = group.status === "completed";
  const isFailed = group.status === "failed";
  const analysis = group.aggregateAnalysis;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <Link href="/groups">
            <Button variant="ghost" size="icon" data-testid="button-back-groups">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary/10">
              <Layers className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h1 className="text-xl font-semibold flex items-center gap-2 flex-wrap">
                {group.name}
                {isCompleted && (
                  <Badge variant="default" className="ml-2">
                    <CheckCircle2 className="mr-1 h-3 w-3" />
                    Completed
                  </Badge>
                )}
                {isAnalyzing && (
                  <Badge variant="secondary" className="ml-2">
                    <Loader2 className="mr-1 h-3 w-3 animate-spin" />
                    Analyzing
                  </Badge>
                )}
                {isFailed && (
                  <Badge variant="destructive" className="ml-2">
                    <AlertTriangle className="mr-1 h-3 w-3" />
                    Failed
                  </Badge>
                )}
              </h1>
              <p className="text-sm text-muted-foreground">
                {groupRepos.length} repositories
              </p>
            </div>
          </div>
        </div>
      </div>

      {isAnalyzing && (
        <Card className="max-w-md mx-auto">
          <CardContent className="flex flex-col items-center justify-center py-10">
            <Loader2 className="h-12 w-12 text-primary mb-4 animate-spin" />
            <h3 className="text-lg font-semibold mb-2">Generating Aggregate Analysis</h3>
            <p className="text-muted-foreground text-center">
              Synthesizing insights from {groupRepos.length} repositories...
            </p>
          </CardContent>
        </Card>
      )}

      {isFailed && (
        <Card className="border-destructive/50">
          <CardHeader>
            <CardTitle className="text-destructive flex items-center gap-2">
              <AlertTriangle className="h-5 w-5" />
              Analysis Failed
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-4">
              We encountered an error while generating the aggregate analysis.
            </p>
            <Link href="/groups">
              <Button variant="outline">Back to Groups</Button>
            </Link>
          </CardContent>
        </Card>
      )}

      {isCompleted && analysis && (
        <ScrollArea className="h-[calc(100vh-12rem)]">
          <div className="space-y-6 pr-4">
            <div className="grid gap-4 md:grid-cols-4">
              <Card className="md:col-span-3">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2">
                    <Target className="h-5 w-5 text-primary" />
                    Portfolio Summary
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground leading-relaxed">{analysis.summary}</p>
                </CardContent>
              </Card>

              {analysis.overallHealth && (
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base flex items-center gap-2">
                      <TrendingUp className="h-4 w-4" />
                      Health Score
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="text-3xl font-bold text-center">
                      {analysis.overallHealth.score}%
                    </div>
                    <Progress value={analysis.overallHealth.score} className="h-2" />
                    <Badge variant="outline" className="w-full justify-center">
                      {analysis.overallHealth.label}
                    </Badge>
                  </CardContent>
                </Card>
              )}
            </div>

            {analysis.executiveMetrics && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2">
                    <Briefcase className="h-5 w-5 text-primary" />
                    Executive Dashboard
                  </CardTitle>
                  <CardDescription>
                    Key metrics for executive decision-making
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    <Card className="bg-muted/30">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm flex items-center gap-2">
                          <Activity className="h-4 w-4 text-orange-500" />
                          Technical Debt
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-2xl font-bold">{analysis.executiveMetrics.totalTechDebt.score}%</span>
                          <Badge 
                            variant="outline" 
                            className={
                              analysis.executiveMetrics.totalTechDebt.trend === "improving" 
                                ? "text-green-500 border-green-500/50" 
                                : analysis.executiveMetrics.totalTechDebt.trend === "worsening"
                                ? "text-red-500 border-red-500/50"
                                : "text-muted-foreground"
                            }
                          >
                            {analysis.executiveMetrics.totalTechDebt.trend === "improving" && <TrendingDown className="h-3 w-3 mr-1" />}
                            {analysis.executiveMetrics.totalTechDebt.trend === "worsening" && <TrendingUp className="h-3 w-3 mr-1" />}
                            {analysis.executiveMetrics.totalTechDebt.trend === "stable" && <Minus className="h-3 w-3 mr-1" />}
                            {analysis.executiveMetrics.totalTechDebt.trend}
                          </Badge>
                        </div>
                        <Progress value={100 - analysis.executiveMetrics.totalTechDebt.score} className="h-1.5" />
                        <p className="text-xs text-muted-foreground">{analysis.executiveMetrics.totalTechDebt.description}</p>
                      </CardContent>
                    </Card>

                    <Card className="bg-muted/30">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm flex items-center gap-2">
                          <Shield className="h-4 w-4 text-red-500" />
                          Security Vulnerabilities
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-2">
                        <div className="grid grid-cols-4 gap-2 text-center">
                          <div>
                            <div className="text-lg font-bold text-red-500">{analysis.executiveMetrics.securityVulnerabilities.critical}</div>
                            <div className="text-xs text-muted-foreground">Critical</div>
                          </div>
                          <div>
                            <div className="text-lg font-bold text-orange-500">{analysis.executiveMetrics.securityVulnerabilities.high}</div>
                            <div className="text-xs text-muted-foreground">High</div>
                          </div>
                          <div>
                            <div className="text-lg font-bold text-yellow-500">{analysis.executiveMetrics.securityVulnerabilities.medium}</div>
                            <div className="text-xs text-muted-foreground">Medium</div>
                          </div>
                          <div>
                            <div className="text-lg font-bold text-muted-foreground">{analysis.executiveMetrics.securityVulnerabilities.low}</div>
                            <div className="text-xs text-muted-foreground">Low</div>
                          </div>
                        </div>
                        <p className="text-xs text-muted-foreground">{analysis.executiveMetrics.securityVulnerabilities.summary}</p>
                      </CardContent>
                    </Card>

                    <Card className="bg-muted/30">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm flex items-center gap-2">
                          <Clock className="h-4 w-4 text-yellow-500" />
                          Outdated Dependencies
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-2xl font-bold">{analysis.executiveMetrics.outdatedDependencies.count}</span>
                          {analysis.executiveMetrics.outdatedDependencies.criticalUpdates > 0 && (
                            <Badge variant="destructive" className="text-xs">
                              {analysis.executiveMetrics.outdatedDependencies.criticalUpdates} critical
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground">{analysis.executiveMetrics.outdatedDependencies.description}</p>
                      </CardContent>
                    </Card>

                    <Card className="bg-muted/30">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm flex items-center gap-2">
                          <Code2 className="h-4 w-4 text-blue-500" />
                          Code Quality
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-2xl font-bold">{analysis.executiveMetrics.codeQuality.score}%</span>
                          <Badge 
                            variant="outline" 
                            className={
                              analysis.executiveMetrics.codeQuality.grade === "A" ? "text-green-500 border-green-500/50" :
                              analysis.executiveMetrics.codeQuality.grade === "B" ? "text-blue-500 border-blue-500/50" :
                              analysis.executiveMetrics.codeQuality.grade === "C" ? "text-yellow-500 border-yellow-500/50" :
                              "text-red-500 border-red-500/50"
                            }
                          >
                            Grade {analysis.executiveMetrics.codeQuality.grade}
                          </Badge>
                        </div>
                        <Progress value={analysis.executiveMetrics.codeQuality.score} className="h-1.5" />
                        <p className="text-xs text-muted-foreground">{analysis.executiveMetrics.codeQuality.description}</p>
                      </CardContent>
                    </Card>

                    <Card className="bg-muted/30 md:col-span-2">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm flex items-center gap-2">
                          <AlertOctagon className="h-4 w-4 text-purple-500" />
                          Risk Assessment
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div className="flex items-center gap-3">
                          <Badge 
                            className={
                              analysis.executiveMetrics.riskAssessment.level === "low" ? "bg-green-500/20 text-green-500 border-green-500/50" :
                              analysis.executiveMetrics.riskAssessment.level === "medium" ? "bg-yellow-500/20 text-yellow-500 border-yellow-500/50" :
                              analysis.executiveMetrics.riskAssessment.level === "high" ? "bg-orange-500/20 text-orange-500 border-orange-500/50" :
                              "bg-red-500/20 text-red-500 border-red-500/50"
                            }
                          >
                            {analysis.executiveMetrics.riskAssessment.level.toUpperCase()} RISK
                          </Badge>
                        </div>
                        {analysis.executiveMetrics.riskAssessment.factors.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {analysis.executiveMetrics.riskAssessment.factors.map((factor, i) => (
                              <Badge key={i} variant="outline" className="text-xs">
                                {factor}
                              </Badge>
                            ))}
                          </div>
                        )}
                        <p className="text-xs text-muted-foreground">{analysis.executiveMetrics.riskAssessment.recommendation}</p>
                      </CardContent>
                    </Card>
                  </div>
                </CardContent>
              </Card>
            )}

            <Card>
              <CardHeader className="pb-3">
                <CardTitle>Included Repositories</CardTitle>
                <CardDescription>Repositories analyzed in this group</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {groupRepos.map((repo) => (
                    <Link key={repo.id} href={`/analysis/${repo.id}`}>
                      <Badge
                        variant="outline"
                        className="cursor-pointer hover-elevate"
                        data-testid={`badge-repo-${repo.id}`}
                      >
                        <GitBranch className="mr-1 h-3 w-3" />
                        {repo.owner}/{repo.name}
                      </Badge>
                    </Link>
                  ))}
                </div>
              </CardContent>
            </Card>

            {analysis.keyInsights.length > 0 && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle>Key Insights</CardTitle>
                  <CardDescription>
                    Cross-cutting findings from all repositories
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {analysis.keyInsights.map((insight, idx) => {
                    const severityKey = (insight.severity && insight.severity in severityConfig)
                      ? insight.severity as keyof typeof severityConfig
                      : "info";
                    const severity = severityConfig[severityKey];
                    const SeverityIcon = severity.icon;
                    const categoryKey = (insight.category && insight.category in categoryConfig)
                      ? insight.category as keyof typeof categoryConfig
                      : "technical";
                    const category = categoryConfig[categoryKey];
                    
                    return (
                      <div
                        key={idx}
                        className={`flex gap-3 p-3 rounded-md ${severity.bg}`}
                        data-testid={`insight-${idx}`}
                      >
                        <SeverityIcon className={`h-5 w-5 shrink-0 mt-0.5 ${severity.color}`} />
                        <div className="flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className="font-medium text-sm">{insight.title}</p>
                            <Badge variant="outline" className="text-xs">
                              {category.label}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mt-1">
                            {insight.description}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </CardContent>
              </Card>
            )}

            {analysis.crossRepoPatterns.length > 0 && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle>Cross-Repository Patterns</CardTitle>
                  <CardDescription>
                    Common themes observed across multiple repositories
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {analysis.crossRepoPatterns.map((pattern, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-md bg-muted/50"
                      data-testid={`pattern-${idx}`}
                    >
                      <p className="font-medium text-sm">{pattern.title}</p>
                      <p className="text-sm text-muted-foreground mt-1">
                        {pattern.description}
                      </p>
                      {pattern.affectedRepos.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {pattern.affectedRepos.map((repo, i) => (
                            <Badge key={i} variant="outline" className="text-xs">
                              {repo}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            {analysis.prioritizedActions.length > 0 && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle>Prioritized Actions</CardTitle>
                  <CardDescription>
                    Recommended next steps for the entire portfolio
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {analysis.prioritizedActions.map((action, idx) => {
                    const priorityKey = (action.priority && action.priority in priorityConfig)
                      ? action.priority as keyof typeof priorityConfig
                      : "medium";
                    const priority = priorityConfig[priorityKey];
                    const PriorityIcon = priority.icon;
                    
                    return (
                      <div
                        key={idx}
                        className="flex gap-3 p-3 rounded-md bg-muted/50"
                        data-testid={`action-${idx}`}
                      >
                        <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5 text-primary" />
                        <div className="flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className="font-medium text-sm">{action.title}</p>
                            <Badge variant="outline" className="text-xs">
                              <PriorityIcon className={`h-3 w-3 mr-1 ${priority.color}`} />
                              {priority.label}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mt-1">
                            {action.description}
                          </p>
                          {action.impact && (
                            <p className="text-xs text-primary mt-2">
                              Impact: {action.impact}
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </CardContent>
              </Card>
            )}
          </div>
        </ScrollArea>
      )}
    </div>
  );
}
