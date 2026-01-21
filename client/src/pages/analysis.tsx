import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useParams, Link } from "wouter";
import { PerspectiveViewer } from "@/components/perspective-viewer";
import { MetricsOverview } from "@/components/metrics-overview";
import { AnalysisProgress } from "@/components/analysis-progress";
import { BRDViewer } from "@/components/brd-viewer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ArrowLeft,
  ExternalLink,
  Download,
  Share2,
  RefreshCw,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  FileText,
} from "lucide-react";
import { SiGithub, SiGitlab } from "react-icons/si";
import type { Repository, AnalysisResult } from "@shared/schema";

export function Analysis() {
  const params = useParams<{ id: string }>();
  const repoId = params.id;
  const queryClient = useQueryClient();
  const [progressSteps, setProgressSteps] = useState({
    fetch: "pending" as const,
    parse: "pending" as const,
    analyze: "pending" as const,
    generate: "pending" as const,
  });
  const [progressPercent, setProgressPercent] = useState(0);

  const { data: repository, isLoading: repoLoading } = useQuery<Repository>({
    queryKey: ["/api/repositories", repoId],
    refetchInterval: (data) => {
      const repo = data?.state?.data;
      // Poll every 2 seconds while analyzing
      if (repo?.status === "pending" || repo?.status === "analyzing") {
        return 2000;
      }
      return false;
    },
  });

  const { data: analysis, isLoading: analysisLoading } = useQuery<AnalysisResult>({
    queryKey: ["/api/repositories", repoId, "analysis"],
    enabled: repository?.status === "completed",
  });

  // Simulate progress steps based on repository status
  useEffect(() => {
    if (!repository) return;
    
    if (repository.status === "pending") {
      setProgressSteps({
        fetch: "in_progress",
        parse: "pending",
        analyze: "pending",
        generate: "pending",
      });
      setProgressPercent(10);
    } else if (repository.status === "analyzing") {
      // Animate through steps while analyzing
      const timer1 = setTimeout(() => {
        setProgressSteps({
          fetch: "completed",
          parse: "in_progress",
          analyze: "pending",
          generate: "pending",
        });
        setProgressPercent(35);
      }, 1000);

      const timer2 = setTimeout(() => {
        setProgressSteps({
          fetch: "completed",
          parse: "completed",
          analyze: "in_progress",
          generate: "pending",
        });
        setProgressPercent(60);
      }, 3000);

      return () => {
        clearTimeout(timer1);
        clearTimeout(timer2);
      };
    } else if (repository.status === "completed") {
      setProgressSteps({
        fetch: "completed",
        parse: "completed",
        analyze: "completed",
        generate: "completed",
      });
      setProgressPercent(100);
    } else if (repository.status === "failed") {
      setProgressPercent(0);
    }
  }, [repository?.status]);

  if (repoLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Skeleton className="h-9 w-9" />
          <div className="space-y-2">
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-4 w-32" />
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-24 rounded-lg" />
          ))}
        </div>
        <Skeleton className="h-96 rounded-lg" />
      </div>
    );
  }

  if (!repository) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh]">
        <AlertTriangle className="h-12 w-12 text-muted-foreground mb-4" />
        <h2 className="text-xl font-semibold mb-2">Repository not found</h2>
        <p className="text-muted-foreground mb-4">
          The repository you're looking for doesn't exist or has been removed.
        </p>
        <Link href="/">
          <Button>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Dashboard
          </Button>
        </Link>
      </div>
    );
  }

  const PlatformIcon = repository.platform === "github" ? SiGithub : SiGitlab;
  const isAnalyzing = repository.status === "analyzing" || repository.status === "pending";
  const isCompleted = repository.status === "completed";
  const isFailed = repository.status === "failed";

  const analysisSteps = [
    { id: "fetch", label: "Fetching repository data", status: progressSteps.fetch },
    { id: "parse", label: "Parsing code structure", status: progressSteps.parse },
    { id: "analyze", label: "AI analysis in progress", status: progressSteps.analyze },
    { id: "generate", label: "Generating documents", status: progressSteps.generate },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <Link href="/">
            <Button variant="ghost" size="icon" data-testid="button-back">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-md bg-muted">
              <PlatformIcon className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-semibold flex items-center gap-2 flex-wrap">
                {repository.name}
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
              <p className="text-sm text-muted-foreground">{repository.owner}</p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <a
            href={repository.url}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Button variant="outline" size="sm" data-testid="button-view-repo">
              <ExternalLink className="mr-2 h-4 w-4" />
              View Repo
            </Button>
          </a>
          {isCompleted && (
            <>
              <Button variant="outline" size="sm" data-testid="button-share">
                <Share2 className="mr-2 h-4 w-4" />
                Share
              </Button>
              <Button variant="outline" size="sm" data-testid="button-download">
                <Download className="mr-2 h-4 w-4" />
                Export
              </Button>
            </>
          )}
          <Button variant="outline" size="sm" data-testid="button-refresh">
            <RefreshCw className="mr-2 h-4 w-4" />
            Re-analyze
          </Button>
        </div>
      </div>

      {isAnalyzing && (
        <div className="max-w-md mx-auto">
          <AnalysisProgress steps={analysisSteps} progress={progressPercent} />
        </div>
      )}

      {isCompleted && (
        <Tabs defaultValue="documents" className="space-y-6">
          <TabsList data-testid="tabs-main">
            <TabsTrigger value="documents" data-testid="tab-documents">
              Documents
            </TabsTrigger>
            <TabsTrigger value="brd" data-testid="tab-brd" className="flex items-center gap-2">
              <FileText className="h-4 w-4" />
              BRD
            </TabsTrigger>
            <TabsTrigger value="metrics" data-testid="tab-metrics">
              Metrics
            </TabsTrigger>
          </TabsList>

          <TabsContent value="documents" className="mt-0">
            {analysisLoading ? (
              <div className="space-y-4">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-64 w-full" />
              </div>
            ) : analysis?.perspectives ? (
              <PerspectiveViewer perspectives={analysis.perspectives} />
            ) : (
              <Card>
                <CardContent className="flex items-center justify-center h-40">
                  <p className="text-muted-foreground">
                    Analysis data not available
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="brd" className="mt-0">
            {analysisLoading ? (
              <div className="space-y-4">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-64 w-full" />
              </div>
            ) : analysis?.brd ? (
              <BRDViewer brd={analysis.brd} />
            ) : (
              <Card>
                <CardContent className="flex items-center justify-center h-40">
                  <p className="text-muted-foreground">
                    Business Requirements Document not available
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="metrics" className="mt-0">
            <MetricsOverview repository={repository} />
          </TabsContent>
        </Tabs>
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
              We encountered an error while analyzing this repository. This could be due to:
            </p>
            <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1 mb-4">
              <li>The repository is private or inaccessible</li>
              <li>Rate limiting from the source platform</li>
              <li>Unsupported repository structure</li>
            </ul>
            <Button data-testid="button-retry">
              <RefreshCw className="mr-2 h-4 w-4" />
              Try Again
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
