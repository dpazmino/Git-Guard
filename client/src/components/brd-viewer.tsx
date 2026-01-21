import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  FileText,
  Target,
  CheckCircle2,
  AlertTriangle,
  Clock,
  ArrowUp,
  ArrowRight,
  ArrowDown,
  Lightbulb,
  Shield,
  Link2,
} from "lucide-react";
import type { BRD } from "@shared/schema";

interface BRDViewerProps {
  brd: BRD;
}

const priorityConfig = {
  critical: { color: "text-red-500", bg: "bg-red-500/10", border: "border-red-500/50" },
  high: { color: "text-orange-500", bg: "bg-orange-500/10", border: "border-orange-500/50" },
  medium: { color: "text-yellow-500", bg: "bg-yellow-500/10", border: "border-yellow-500/50" },
  low: { color: "text-muted-foreground", bg: "bg-muted/50", border: "border-muted" },
};

const moscowConfig = {
  "must-have": { label: "Must Have", color: "bg-red-500/20 text-red-500 border-red-500/50" },
  "should-have": { label: "Should Have", color: "bg-orange-500/20 text-orange-500 border-orange-500/50" },
  "could-have": { label: "Could Have", color: "bg-yellow-500/20 text-yellow-500 border-yellow-500/50" },
  "wont-have": { label: "Won't Have", color: "bg-muted text-muted-foreground" },
};

const impactConfig = {
  high: { icon: ArrowUp, color: "text-red-500" },
  medium: { icon: ArrowRight, color: "text-yellow-500" },
  low: { icon: ArrowDown, color: "text-muted-foreground" },
};

export function BRDViewer({ brd }: BRDViewerProps) {
  return (
    <ScrollArea className="h-[calc(100vh-16rem)]">
      <div className="space-y-6 pr-4">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary/10">
              <FileText className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h2 className="text-xl font-semibold">{brd.title}</h2>
              <p className="text-sm text-muted-foreground">Formal business requirements document</p>
            </div>
          </div>
        </div>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Executive Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground leading-relaxed whitespace-pre-line">
              {brd.executiveSummary}
            </p>
          </CardContent>
        </Card>

        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-green-500" />
                In Scope
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {brd.projectScope.inScope.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-sm">
                    <span className="text-green-500 mt-1">•</span>
                    <span className="text-muted-foreground">{item}</span>
                  </li>
                ))}
                {brd.projectScope.inScope.length === 0 && (
                  <p className="text-sm text-muted-foreground">No items defined</p>
                )}
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-muted-foreground" />
                Out of Scope
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {brd.projectScope.outOfScope.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-sm">
                    <span className="text-muted-foreground mt-1">•</span>
                    <span className="text-muted-foreground">{item}</span>
                  </li>
                ))}
                {brd.projectScope.outOfScope.length === 0 && (
                  <p className="text-sm text-muted-foreground">No items defined</p>
                )}
              </ul>
            </CardContent>
          </Card>
        </div>

        {brd.businessObjectives.length > 0 && (
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Target className="h-4 w-4 text-primary" />
                Business Objectives
              </CardTitle>
              <CardDescription>Key objectives and success criteria</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {brd.businessObjectives.map((obj, idx) => {
                const priority = priorityConfig[obj.priority] || priorityConfig.medium;
                return (
                  <div
                    key={idx}
                    className={`p-3 rounded-md border ${priority.border} ${priority.bg}`}
                    data-testid={`objective-${idx}`}
                  >
                    <div className="flex items-center gap-2 flex-wrap mb-2">
                      <p className="font-medium text-sm">{obj.objective}</p>
                      <Badge variant="outline" className={`text-xs ${priority.color}`}>
                        {obj.priority}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Success Criteria: {obj.successCriteria}
                    </p>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        )}

        {brd.functionalRequirements.length > 0 && (
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Functional Requirements</CardTitle>
              <CardDescription>What the system must do</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {brd.functionalRequirements.map((req, idx) => {
                  const moscow = moscowConfig[req.priority] || moscowConfig["should-have"];
                  return (
                    <div
                      key={idx}
                      className="p-3 rounded-md bg-muted/30 border"
                      data-testid={`fr-${req.id}`}
                    >
                      <div className="flex items-center gap-2 flex-wrap mb-2">
                        <Badge variant="outline" className="text-xs font-mono">
                          {req.id}
                        </Badge>
                        <p className="font-medium text-sm flex-1">{req.title}</p>
                        <Badge className={`text-xs ${moscow.color}`}>
                          {moscow.label}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">{req.description}</p>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}

        {brd.nonFunctionalRequirements.length > 0 && (
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Shield className="h-4 w-4 text-blue-500" />
                Non-Functional Requirements
              </CardTitle>
              <CardDescription>Quality attributes and constraints</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {brd.nonFunctionalRequirements.map((req, idx) => (
                  <div
                    key={idx}
                    className="flex gap-3 p-3 rounded-md bg-muted/30"
                    data-testid={`nfr-${idx}`}
                  >
                    <Badge variant="outline" className="shrink-0 h-fit">
                      {req.category}
                    </Badge>
                    <div className="flex-1">
                      <p className="text-sm">{req.requirement}</p>
                      {req.targetMetric && (
                        <p className="text-xs text-primary mt-1">
                          Target: {req.targetMetric}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        <div className="grid gap-4 md:grid-cols-3">
          {brd.assumptions.length > 0 && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <Lightbulb className="h-4 w-4 text-yellow-500" />
                  Assumptions
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {brd.assumptions.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-sm">
                      <span className="text-yellow-500 mt-1">•</span>
                      <span className="text-muted-foreground">{item}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}

          {brd.constraints.length > 0 && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-orange-500" />
                  Constraints
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {brd.constraints.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-sm">
                      <span className="text-orange-500 mt-1">•</span>
                      <span className="text-muted-foreground">{item}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}

          {brd.dependencies.length > 0 && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <Link2 className="h-4 w-4 text-blue-500" />
                  Dependencies
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {brd.dependencies.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-sm">
                      <span className="text-blue-500 mt-1">•</span>
                      <span className="text-muted-foreground">{item}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}
        </div>

        {brd.risks.length > 0 && (
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-red-500" />
                Risks & Mitigations
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {brd.risks.map((risk, idx) => {
                  const impact = impactConfig[risk.impact] || impactConfig.medium;
                  const ImpactIcon = impact.icon;
                  return (
                    <div
                      key={idx}
                      className="p-3 rounded-md bg-red-500/5 border border-red-500/20"
                      data-testid={`risk-${idx}`}
                    >
                      <div className="flex items-center gap-2 flex-wrap mb-2">
                        <Badge variant="outline" className="text-xs">
                          <ImpactIcon className={`h-3 w-3 mr-1 ${impact.color}`} />
                          {risk.impact} impact
                        </Badge>
                        <p className="font-medium text-sm flex-1">{risk.risk}</p>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Mitigation: {risk.mitigation}
                      </p>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}

        {brd.timeline && (
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Clock className="h-4 w-4 text-primary" />
                Timeline
              </CardTitle>
              <CardDescription>
                Estimated effort: {brd.timeline.estimatedEffort}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {brd.timeline.phases.map((phase, idx) => (
                  <div key={idx} className="relative pl-6 pb-4 border-l-2 border-primary/30 last:border-l-0 last:pb-0">
                    <div className="absolute left-[-9px] top-0 h-4 w-4 rounded-full bg-primary" />
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-medium">{phase.phase}</p>
                        <Badge variant="outline" className="text-xs">
                          {phase.duration}
                        </Badge>
                      </div>
                      <ul className="space-y-1">
                        {phase.deliverables.map((d, i) => (
                          <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                            <CheckCircle2 className="h-3 w-3 mt-1 text-primary shrink-0" />
                            {d}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </ScrollArea>
  );
}
