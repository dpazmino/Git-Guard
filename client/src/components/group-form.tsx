import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Layers, Loader2 } from "lucide-react";
import { SiGithub, SiGitlab } from "react-icons/si";
import type { Repository } from "@shared/schema";

interface GroupFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  repositories: Repository[];
}

export function GroupForm({ open, onOpenChange, repositories }: GroupFormProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [selectedRepos, setSelectedRepos] = useState<string[]>([]);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const createMutation = useMutation({
    mutationFn: async (data: { name: string; description?: string; repositoryIds: string[] }) => {
      return apiRequest("POST", "/api/groups", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/groups"] });
      onOpenChange(false);
      resetForm();
      toast({
        title: "Group created",
        description: "Aggregate analysis is being generated. This may take a moment.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to create group",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const resetForm = () => {
    setName("");
    setDescription("");
    setSelectedRepos([]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim() && selectedRepos.length > 0) {
      createMutation.mutate({
        name: name.trim(),
        description: description.trim() || undefined,
        repositoryIds: selectedRepos,
      });
    }
  };

  const toggleRepo = (repoId: string) => {
    setSelectedRepos((prev) =>
      prev.includes(repoId)
        ? prev.filter((id) => id !== repoId)
        : [...prev, repoId]
    );
  };

  const selectAll = () => {
    setSelectedRepos(repositories.map((r) => r.id));
  };

  const deselectAll = () => {
    setSelectedRepos([]);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary/10">
                <Layers className="h-5 w-5 text-primary" />
              </div>
              <div>
                <DialogTitle>Create Group</DialogTitle>
                <DialogDescription>
                  Select repositories to analyze as a unified portfolio
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="group-name">Group Name</Label>
              <Input
                id="group-name"
                placeholder="e.g., Frontend Applications"
                value={name}
                onChange={(e) => setName(e.target.value)}
                data-testid="input-group-name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="group-description">Description (optional)</Label>
              <Textarea
                id="group-description"
                placeholder="Brief description of this group..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="resize-none"
                rows={2}
                data-testid="input-group-description"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>Select Repositories</Label>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={selectAll}
                    className="text-xs h-7"
                  >
                    Select All
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={deselectAll}
                    className="text-xs h-7"
                  >
                    Deselect All
                  </Button>
                </div>
              </div>
              <ScrollArea className="h-48 rounded-md border p-3">
                <div className="space-y-2">
                  {repositories.map((repo) => {
                    const PlatformIcon = repo.platform === "github" ? SiGithub : SiGitlab;
                    const isSelected = selectedRepos.includes(repo.id);
                    
                    return (
                      <label
                        key={repo.id}
                        className={`flex items-center gap-3 p-2 rounded-md cursor-pointer transition-colors ${
                          isSelected ? "bg-primary/10" : "hover:bg-muted"
                        }`}
                        data-testid={`checkbox-repo-${repo.id}`}
                      >
                        <Checkbox
                          checked={isSelected}
                          onCheckedChange={() => {
                            if (isSelected) {
                              setSelectedRepos(prev => prev.filter(id => id !== repo.id));
                            } else {
                              setSelectedRepos(prev => [...prev, repo.id]);
                            }
                          }}
                        />
                        <PlatformIcon className="h-4 w-4 text-muted-foreground" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{repo.name}</p>
                          <p className="text-xs text-muted-foreground">{repo.owner}</p>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </ScrollArea>
              {selectedRepos.length > 0 && (
                <p className="text-xs text-muted-foreground">
                  {selectedRepos.length} repositories selected
                </p>
              )}
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              data-testid="button-cancel-group"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={!name.trim() || selectedRepos.length === 0 || createMutation.isPending}
              data-testid="button-create-group-submit"
            >
              {createMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creating...
                </>
              ) : (
                "Create Group"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
