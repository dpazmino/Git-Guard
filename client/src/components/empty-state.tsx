import { Button } from "@/components/ui/button";
import { GitBranch, Plus, Sparkles } from "lucide-react";

interface EmptyStateProps {
  onNewAnalysis: () => void;
}

export function EmptyState({ onNewAnalysis }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center h-[60vh] text-center px-4">
      <div className="relative mb-6">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary/10">
          <GitBranch className="h-10 w-10 text-primary" />
        </div>
        <div className="absolute -bottom-1 -right-1 flex h-8 w-8 items-center justify-center rounded-full bg-primary">
          <Sparkles className="h-4 w-4 text-primary-foreground" />
        </div>
      </div>
      <h2 className="text-2xl font-semibold mb-2">No repositories analyzed yet</h2>
      <p className="text-muted-foreground max-w-md mb-6">
        Get started by analyzing a GitHub or GitLab repository. We'll generate comprehensive business requirement documents from multiple stakeholder perspectives.
      </p>
      <Button onClick={onNewAnalysis} size="lg" data-testid="button-empty-new-analysis">
        <Plus className="mr-2 h-5 w-5" />
        Analyze Your First Repository
      </Button>
    </div>
  );
}
