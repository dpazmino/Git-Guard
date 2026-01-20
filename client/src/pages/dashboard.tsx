import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { RepositoryCard } from "@/components/repository-card";
import { RepositoryForm } from "@/components/repository-form";
import { EmptyState } from "@/components/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Repository } from "@shared/schema";

interface DashboardProps {
  onNewAnalysis: () => void;
  isFormOpen: boolean;
  onFormOpenChange: (open: boolean) => void;
}

export function Dashboard({ onNewAnalysis, isFormOpen, onFormOpenChange }: DashboardProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: repositories, isLoading } = useQuery<Repository[]>({
    queryKey: ["/api/repositories"],
    refetchInterval: (data) => {
      // Poll every 3 seconds if any repo is still analyzing
      const repos = data?.state?.data;
      if (repos?.some((repo) => repo.status === "pending" || repo.status === "analyzing")) {
        return 3000;
      }
      return false;
    },
  });

  const submitMutation = useMutation({
    mutationFn: async (url: string) => {
      return apiRequest("POST", "/api/repositories", { url });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/repositories"] });
      onFormOpenChange(false);
      toast({
        title: "Analysis started",
        description: "We're analyzing your repository. This may take a few minutes.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to start analysis",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold">Dashboard</h1>
          <p className="text-muted-foreground">Your repository analysis overview</p>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Card key={i}>
              <CardHeader className="pb-3">
                <div className="flex items-center gap-3">
                  <Skeleton className="h-10 w-10 rounded-md" />
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-3 w-24" />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-3 gap-3">
                  {[1, 2, 3].map((j) => (
                    <Skeleton key={j} className="h-16 rounded-md" />
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  const hasRepositories = repositories && repositories.length > 0;

  return (
    <div className="space-y-6">
      {hasRepositories ? (
        <>
          <div>
            <h1 className="text-2xl font-semibold">Dashboard</h1>
            <p className="text-muted-foreground">Your repository analysis overview</p>
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {repositories.map((repo) => (
              <RepositoryCard key={repo.id} repository={repo} />
            ))}
          </div>
        </>
      ) : (
        <EmptyState onNewAnalysis={onNewAnalysis} />
      )}

      <RepositoryForm
        open={isFormOpen}
        onOpenChange={onFormOpenChange}
        onSubmit={submitMutation.mutateAsync}
        isSubmitting={submitMutation.isPending}
      />
    </div>
  );
}
