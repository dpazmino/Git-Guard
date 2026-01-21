import { useState } from "react";
import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider, useQuery } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/theme-provider";
import { ThemeToggle } from "@/components/theme-toggle";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { Dashboard } from "@/pages/dashboard";
import { Analysis } from "@/pages/analysis";
import { Analyses } from "@/pages/analyses";
import { Groups } from "@/pages/groups";
import { GroupAnalysis } from "@/pages/group-analysis";
import NotFound from "@/pages/not-found";
import type { Repository } from "@shared/schema";

function AppContent() {
  const [isFormOpen, setIsFormOpen] = useState(false);

  const { data: repositories = [] } = useQuery<Repository[]>({
    queryKey: ["/api/repositories"],
  });

  const handleNewAnalysis = () => {
    setIsFormOpen(true);
  };

  const style = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

  return (
    <SidebarProvider style={style as React.CSSProperties}>
      <div className="flex h-screen w-full">
        <AppSidebar
          repositories={repositories}
          onNewAnalysis={handleNewAnalysis}
        />
        <div className="flex flex-col flex-1 overflow-hidden">
          <header className="flex h-14 items-center justify-between gap-4 border-b px-4 shrink-0">
            <SidebarTrigger data-testid="button-sidebar-toggle" />
            <ThemeToggle />
          </header>
          <main className="flex-1 overflow-auto p-6">
            <Switch>
              <Route path="/">
                <Dashboard
                  onNewAnalysis={handleNewAnalysis}
                  isFormOpen={isFormOpen}
                  onFormOpenChange={setIsFormOpen}
                />
              </Route>
              <Route path="/analysis/:id">
                <Analysis />
              </Route>
              <Route path="/analyses">
                <Analyses />
              </Route>
              <Route path="/groups">
                <Groups />
              </Route>
              <Route path="/group/:id">
                <GroupAnalysis />
              </Route>
              <Route component={NotFound} />
            </Switch>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="dark">
        <TooltipProvider>
          <AppContent />
          <Toaster />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
