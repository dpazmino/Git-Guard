import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { GroupForm } from "@/components/group-form";
import {
  Layers,
  Plus,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  ChevronRight,
  FolderOpen,
} from "lucide-react";
import type { Group, Repository } from "@shared/schema";

export function Groups() {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const queryClient = useQueryClient();

  const { data: groups, isLoading: groupsLoading } = useQuery<Group[]>({
    queryKey: ["/api/groups"],
    refetchInterval: (data) => {
      const items = data?.state?.data;
      if (items?.some((g) => g.status === "pending" || g.status === "analyzing")) {
        return 3000;
      }
      return false;
    },
  });

  const { data: repositories } = useQuery<Repository[]>({
    queryKey: ["/api/repositories"],
  });

  const completedRepos = repositories?.filter((r) => r.status === "completed") || [];

  if (groupsLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold">Groups</h1>
            <p className="text-muted-foreground">Aggregate analysis across multiple repositories</p>
          </div>
          <Skeleton className="h-9 w-32" />
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-48 rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  const hasGroups = groups && groups.length > 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Groups</h1>
          <p className="text-muted-foreground">Aggregate analysis across multiple repositories</p>
        </div>
        <Button
          onClick={() => setIsFormOpen(true)}
          disabled={completedRepos.length < 1}
          data-testid="button-create-group"
        >
          <Plus className="mr-2 h-4 w-4" />
          Create Group
        </Button>
      </div>

      {completedRepos.length < 1 && (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-10">
            <Layers className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Analyzed Repositories</h3>
            <p className="text-muted-foreground text-center max-w-md mb-4">
              To create a group analysis, you need at least one completed repository analysis.
              Go to the Dashboard to analyze some repositories first.
            </p>
            <Link href="/">
              <Button variant="outline">Go to Dashboard</Button>
            </Link>
          </CardContent>
        </Card>
      )}

      {hasGroups ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {groups.map((group) => (
            <GroupCard key={group.id} group={group} repositories={repositories || []} />
          ))}
        </div>
      ) : completedRepos.length >= 1 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-10">
            <FolderOpen className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Groups Yet</h3>
            <p className="text-muted-foreground text-center max-w-md mb-4">
              Create a group to get an aggregate analysis across multiple repositories.
              This provides portfolio-level insights and cross-cutting patterns.
            </p>
            <Button onClick={() => setIsFormOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Create Your First Group
            </Button>
          </CardContent>
        </Card>
      ) : null}

      <GroupForm
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        repositories={completedRepos}
      />
    </div>
  );
}

interface GroupCardProps {
  group: Group;
  repositories: Repository[];
}

function GroupCard({ group, repositories }: GroupCardProps) {
  const groupRepos = repositories.filter((r) => group.repositoryIds.includes(r.id));
  const isAnalyzing = group.status === "analyzing" || group.status === "pending";
  const isCompleted = group.status === "completed";
  const isFailed = group.status === "failed";

  return (
    <Card className="hover-elevate transition-all" data-testid={`card-group-${group.id}`}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary/10">
              <Layers className="h-5 w-5 text-primary" />
            </div>
            <div>
              <CardTitle className="text-base">{group.name}</CardTitle>
              <CardDescription>{groupRepos.length} repositories</CardDescription>
            </div>
          </div>
          {isCompleted && (
            <Badge variant="default" data-testid={`badge-group-status-${group.id}`}>
              <CheckCircle2 className="mr-1 h-3 w-3" />
              Completed
            </Badge>
          )}
          {isAnalyzing && (
            <Badge variant="secondary" data-testid={`badge-group-status-${group.id}`}>
              <Loader2 className="mr-1 h-3 w-3 animate-spin" />
              Analyzing
            </Badge>
          )}
          {isFailed && (
            <Badge variant="destructive" data-testid={`badge-group-status-${group.id}`}>
              <AlertTriangle className="mr-1 h-3 w-3" />
              Failed
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {group.description && (
          <p className="text-sm text-muted-foreground line-clamp-2">{group.description}</p>
        )}
        
        <div className="flex flex-wrap gap-1">
          {groupRepos.slice(0, 3).map((repo) => (
            <Badge key={repo.id} variant="outline" className="text-xs">
              {repo.name}
            </Badge>
          ))}
          {groupRepos.length > 3 && (
            <Badge variant="outline" className="text-xs">
              +{groupRepos.length - 3} more
            </Badge>
          )}
        </div>

        {isCompleted && group.aggregateAnalysis?.overallHealth && (
          <div className="flex items-center justify-between p-3 bg-muted/50 rounded-md">
            <span className="text-sm text-muted-foreground">Health Score</span>
            <div className="flex items-center gap-2">
              <span className="font-semibold">{group.aggregateAnalysis.overallHealth.score}%</span>
              <Badge variant="outline" className="text-xs">
                {group.aggregateAnalysis.overallHealth.label}
              </Badge>
            </div>
          </div>
        )}

        <Link href={`/group/${group.id}`}>
          <Button
            variant="outline"
            className="w-full"
            disabled={!isCompleted}
            data-testid={`button-view-group-${group.id}`}
          >
            {isCompleted ? "View Analysis" : isAnalyzing ? "Analyzing..." : "View Details"}
            <ChevronRight className="ml-2 h-4 w-4" />
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
}
