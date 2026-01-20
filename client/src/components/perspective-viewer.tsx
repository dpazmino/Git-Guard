import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Briefcase,
  Package,
  Code2,
  Cog,
  AlertTriangle,
  CheckCircle2,
  Info,
  ArrowUp,
  ArrowRight,
  ArrowDown,
} from "lucide-react";
import type { DocumentPerspective, PerspectiveType } from "@shared/schema";

interface PerspectiveViewerProps {
  perspectives: DocumentPerspective[];
}

const perspectiveConfig: Record<
  PerspectiveType,
  { icon: typeof Briefcase; label: string; description: string; color: string }
> = {
  executive: {
    icon: Briefcase,
    label: "Executive",
    description: "Business impact, ROI, and strategic insights",
    color: "text-chart-1",
  },
  product: {
    icon: Package,
    label: "Product",
    description: "Features, user impact, and roadmap alignment",
    color: "text-chart-2",
  },
  technical: {
    icon: Code2,
    label: "Technical",
    description: "Architecture, tech debt, and security assessment",
    color: "text-chart-4",
  },
  operational: {
    icon: Cog,
    label: "Operational",
    description: "Deployment, monitoring, and support considerations",
    color: "text-chart-3",
  },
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

export function PerspectiveViewer({ perspectives }: PerspectiveViewerProps) {
  const [activeTab, setActiveTab] = useState<PerspectiveType>("executive");

  const activePerspective = perspectives.find((p) => p.type === activeTab);

  return (
    <div className="flex flex-col h-full">
      <Tabs
        value={activeTab}
        onValueChange={(v) => setActiveTab(v as PerspectiveType)}
        className="flex flex-col h-full"
      >
        <TabsList className="grid w-full grid-cols-4 mb-4" data-testid="tabs-perspectives">
          {perspectives.map((perspective) => {
            const config = perspectiveConfig[perspective.type];
            const Icon = config.icon;
            return (
              <TabsTrigger
                key={perspective.type}
                value={perspective.type}
                className="flex items-center gap-2"
                data-testid={`tab-${perspective.type}`}
              >
                <Icon className={`h-4 w-4 ${config.color}`} />
                <span className="hidden sm:inline">{config.label}</span>
              </TabsTrigger>
            );
          })}
        </TabsList>

        {perspectives.map((perspective) => {
          const config = perspectiveConfig[perspective.type];
          const Icon = config.icon;

          return (
            <TabsContent
              key={perspective.type}
              value={perspective.type}
              className="flex-1 mt-0"
              data-testid={`content-${perspective.type}`}
            >
              <ScrollArea className="h-[calc(100vh-16rem)]">
                <div className="space-y-6 pr-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-3">
                      <div className={`flex h-10 w-10 items-center justify-center rounded-md bg-muted`}>
                        <Icon className={`h-5 w-5 ${config.color}`} />
                      </div>
                      <div>
                        <h2 className="text-xl font-semibold">{perspective.title}</h2>
                        <p className="text-sm text-muted-foreground">{config.description}</p>
                      </div>
                    </div>
                    <p className="text-muted-foreground leading-relaxed mt-4">
                      {perspective.summary}
                    </p>
                  </div>

                  {perspective.keyFindings.length > 0 && (
                    <Card>
                      <CardHeader className="pb-3">
                        <CardTitle className="text-base">Key Findings</CardTitle>
                        <CardDescription>
                          Important insights discovered during analysis
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        {perspective.keyFindings.map((finding, idx) => {
                          const severityKey = (finding.severity && finding.severity in severityConfig) 
                            ? finding.severity as keyof typeof severityConfig
                            : "info";
                          const severity = severityConfig[severityKey];
                          const SeverityIcon = severity.icon;
                          return (
                            <div
                              key={idx}
                              className={`flex gap-3 p-3 rounded-md ${severity.bg}`}
                              data-testid={`finding-${perspective.type}-${idx}`}
                            >
                              <SeverityIcon className={`h-5 w-5 shrink-0 mt-0.5 ${severity.color}`} />
                              <div>
                                <p className="font-medium text-sm">{finding.title}</p>
                                <p className="text-sm text-muted-foreground mt-1">
                                  {finding.description}
                                </p>
                              </div>
                            </div>
                          );
                        })}
                      </CardContent>
                    </Card>
                  )}

                  {perspective.recommendations.length > 0 && (
                    <Card>
                      <CardHeader className="pb-3">
                        <CardTitle className="text-base">Recommendations</CardTitle>
                        <CardDescription>
                          Actionable steps to improve your project
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        {perspective.recommendations.map((rec, idx) => {
                          const priorityKey = (rec.priority && rec.priority in priorityConfig)
                            ? rec.priority as keyof typeof priorityConfig
                            : "medium";
                          const priority = priorityConfig[priorityKey];
                          const PriorityIcon = priority.icon;
                          return (
                            <div
                              key={idx}
                              className="flex gap-3 p-3 rounded-md bg-muted/50"
                              data-testid={`recommendation-${perspective.type}-${idx}`}
                            >
                              <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5 text-primary" />
                              <div className="flex-1">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <p className="font-medium text-sm">{rec.title}</p>
                                  <Badge variant="outline" className="text-xs">
                                    <PriorityIcon className={`h-3 w-3 mr-1 ${priority.color}`} />
                                    {priority.label}
                                  </Badge>
                                </div>
                                <p className="text-sm text-muted-foreground mt-1">
                                  {rec.description}
                                </p>
                                {rec.impact && (
                                  <p className="text-xs text-primary mt-2">
                                    Impact: {rec.impact}
                                  </p>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </CardContent>
                    </Card>
                  )}

                  {perspective.content && (
                    <Card>
                      <CardHeader className="pb-3">
                        <CardTitle className="text-base">Detailed Analysis</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="prose prose-sm dark:prose-invert max-w-none">
                          <div
                            dangerouslySetInnerHTML={{ __html: perspective.content }}
                            data-testid={`content-detail-${perspective.type}`}
                          />
                        </div>
                      </CardContent>
                    </Card>
                  )}
                </div>
              </ScrollArea>
            </TabsContent>
          );
        })}
      </Tabs>
    </div>
  );
}
