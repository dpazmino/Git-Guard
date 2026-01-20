import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  GitBranch,
  ExternalLink,
  Clock,
  AlertTriangle,
  CheckCircle2,
  Loader2,
  Code2,
  Shield,
  Package,
} from "lucide-react";
import { SiGithub, SiGitlab } from "react-icons/si";
import type { Repository } from "@shared/schema";
import { Link } from "wouter";

interface RepositoryCardProps {
  repository: Repository;
}

const statusConfig = {
  pending: {
    icon: Clock,
    label: "Pending",
    variant: "secondary" as const,
  },
  analyzing: {
    icon: Loader2,
    label: "Analyzing",
    variant: "default" as const,
    animate: true,
  },
  completed: {
    icon: CheckCircle2,
    label: "Completed",
    variant: "default" as const,
  },
  failed: {
    icon: AlertTriangle,
    label: "Failed",
    variant: "destructive" as const,
  },
};

export function RepositoryCard({ repository }: RepositoryCardProps) {
  const status = statusConfig[repository.status];
  const StatusIcon = status.icon;
  const PlatformIcon = repository.platform === "github" ? SiGithub : SiGitlab;

  return (
    <Card className="hover-elevate transition-all duration-200" data-testid={`card-repo-${repository.id}`}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-muted">
              <PlatformIcon className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <CardTitle className="text-base font-medium truncate">
                {repository.name}
              </CardTitle>
              <p className="text-sm text-muted-foreground truncate">
                {repository.owner}
              </p>
            </div>
          </div>
          <Badge
            variant={status.variant}
            className="shrink-0"
            data-testid={`badge-status-${repository.id}`}
          >
            <StatusIcon
              className={`mr-1 h-3 w-3 ${status.animate ? "animate-spin" : ""}`}
            />
            {status.label}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {repository.metrics && repository.status === "completed" && (
          <div className="grid grid-cols-3 gap-3">
            <div className="flex flex-col items-center rounded-md bg-muted/50 p-2">
              <Code2 className="h-4 w-4 text-muted-foreground mb-1" />
              <span className="text-sm font-medium">
                {repository.metrics.linesOfCode?.toLocaleString() || "-"}
              </span>
              <span className="text-xs text-muted-foreground">Lines</span>
            </div>
            <div className="flex flex-col items-center rounded-md bg-muted/50 p-2">
              <Shield className="h-4 w-4 text-muted-foreground mb-1" />
              <span className="text-sm font-medium">
                {repository.metrics.securityIssues || 0}
              </span>
              <span className="text-xs text-muted-foreground">Issues</span>
            </div>
            <div className="flex flex-col items-center rounded-md bg-muted/50 p-2">
              <Package className="h-4 w-4 text-muted-foreground mb-1" />
              <span className="text-sm font-medium">
                {repository.metrics.dependencies || 0}
              </span>
              <span className="text-xs text-muted-foreground">Deps</span>
            </div>
          </div>
        )}
        <div className="flex items-center justify-between gap-2 pt-2">
          <a
            href={repository.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
            data-testid={`link-external-${repository.id}`}
          >
            <ExternalLink className="h-3 w-3" />
            View Repo
          </a>
          {repository.status === "completed" && (
            <Link href={`/analysis/${repository.id}`}>
              <Button size="sm" data-testid={`button-view-analysis-${repository.id}`}>
                View Analysis
              </Button>
            </Link>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
