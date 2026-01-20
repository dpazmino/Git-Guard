import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { CheckCircle2, Loader2, Circle } from "lucide-react";

interface AnalysisProgressProps {
  steps: {
    id: string;
    label: string;
    status: "pending" | "in_progress" | "completed";
  }[];
  progress: number;
}

export function AnalysisProgress({ steps, progress }: AnalysisProgressProps) {
  return (
    <Card data-testid="card-analysis-progress">
      <CardHeader className="pb-3">
        <CardTitle className="text-base">Analysis Progress</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Progress value={progress} className="h-2" />
        <p className="text-sm text-muted-foreground text-center">
          {progress}% complete
        </p>
        <div className="space-y-3 pt-2">
          {steps.map((step) => {
            let Icon = Circle;
            let iconClass = "text-muted-foreground";
            
            if (step.status === "completed") {
              Icon = CheckCircle2;
              iconClass = "text-green-500";
            } else if (step.status === "in_progress") {
              Icon = Loader2;
              iconClass = "text-primary animate-spin";
            }

            return (
              <div
                key={step.id}
                className="flex items-center gap-3"
                data-testid={`step-${step.id}`}
              >
                <Icon className={`h-5 w-5 shrink-0 ${iconClass}`} />
                <span
                  className={`text-sm ${
                    step.status === "pending"
                      ? "text-muted-foreground"
                      : "text-foreground"
                  }`}
                >
                  {step.label}
                </span>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
