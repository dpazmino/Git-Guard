import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  Code2,
  TestTube2,
  AlertTriangle,
  Shield,
  Package,
  GitCommit,
  TrendingUp,
  TrendingDown,
} from "lucide-react";
import type { Repository } from "@shared/schema";

interface MetricsOverviewProps {
  repository: Repository;
}

export function MetricsOverview({ repository }: MetricsOverviewProps) {
  const metrics = repository.metrics;

  if (!metrics) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center h-40">
          <p className="text-muted-foreground">No metrics available yet</p>
        </CardContent>
      </Card>
    );
  }

  const metricCards = [
    {
      title: "Lines of Code",
      value: metrics.linesOfCode?.toLocaleString() || "-",
      icon: Code2,
      description: "Total production code",
    },
    {
      title: "Test Coverage",
      value: metrics.testCoverage ? `${metrics.testCoverage}%` : "-",
      icon: TestTube2,
      progress: metrics.testCoverage,
      description: "Code covered by tests",
    },
    {
      title: "Tech Debt Score",
      value: metrics.techDebtScore ? `${metrics.techDebtScore}/100` : "-",
      icon: AlertTriangle,
      progress: metrics.techDebtScore,
      inverted: true,
      description: "Lower is better",
    },
    {
      title: "Security Issues",
      value: metrics.securityIssues?.toString() || "0",
      icon: Shield,
      trend: metrics.securityIssues && metrics.securityIssues > 0 ? "down" : "up",
      description: "Vulnerabilities found",
    },
    {
      title: "Dependencies",
      value: metrics.dependencies?.toString() || "-",
      icon: Package,
      description: "External packages",
    },
    {
      title: "Last Commit",
      value: metrics.lastCommit || "-",
      icon: GitCommit,
      description: "Latest activity",
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {metricCards.map((metric, idx) => {
        const Icon = metric.icon;
        const TrendIcon = metric.trend === "up" ? TrendingUp : TrendingDown;
        const trendColor = metric.trend === "up" ? "text-green-500" : "text-red-500";

        return (
          <Card key={idx} data-testid={`metric-card-${idx}`}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 gap-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {metric.title}
              </CardTitle>
              <Icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="flex items-baseline gap-2">
                <div className="text-2xl font-bold">{metric.value}</div>
                {metric.trend && (
                  <TrendIcon className={`h-4 w-4 ${trendColor}`} />
                )}
              </div>
              {metric.progress !== undefined && (
                <Progress
                  value={metric.inverted ? 100 - metric.progress : metric.progress}
                  className="mt-3 h-2"
                />
              )}
              <p className="text-xs text-muted-foreground mt-2">
                {metric.description}
              </p>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
