import { Link, useLocation } from "wouter";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
} from "@/components/ui/sidebar";
import {
  LayoutDashboard,
  GitBranch,
  FileText,
  Settings,
  Plus,
  Sparkles,
  Layers,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Repository } from "@shared/schema";

interface AppSidebarProps {
  repositories: Repository[];
  onNewAnalysis: () => void;
}

const navItems = [
  {
    title: "Dashboard",
    url: "/",
    icon: LayoutDashboard,
  },
  {
    title: "All Analyses",
    url: "/analyses",
    icon: FileText,
  },
  {
    title: "Groups",
    url: "/groups",
    icon: Layers,
  },
];

export function AppSidebar({ repositories, onNewAnalysis }: AppSidebarProps) {
  const [location] = useLocation();

  return (
    <Sidebar>
      <SidebarHeader className="p-4">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary">
            <Sparkles className="h-4 w-4 text-primary-foreground" />
          </div>
          <div className="flex flex-col">
            <span className="font-semibold text-sm">RepoInsights</span>
            <span className="text-xs text-muted-foreground">AI-Powered Analysis</span>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <div className="px-2 mb-3">
              <Button
                className="w-full justify-start gap-2"
                onClick={onNewAnalysis}
                data-testid="button-new-analysis"
              >
                <Plus className="h-4 w-4" />
                New Analysis
              </Button>
            </div>
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    isActive={location === item.url}
                  >
                    <Link href={item.url} data-testid={`link-${item.title.toLowerCase().replace(" ", "-")}`}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {repositories.length > 0 && (
          <SidebarGroup>
            <SidebarGroupLabel>Recent Repositories</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {repositories.slice(0, 5).map((repo) => (
                  <SidebarMenuItem key={repo.id}>
                    <SidebarMenuButton
                      asChild
                      isActive={location === `/analysis/${repo.id}`}
                    >
                      <Link
                        href={`/analysis/${repo.id}`}
                        data-testid={`link-repo-${repo.id}`}
                      >
                        <GitBranch className="h-4 w-4" />
                        <span className="truncate">{repo.name}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}
      </SidebarContent>
      <SidebarFooter className="p-4">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild>
              <Link href="/settings" data-testid="link-settings">
                <Settings className="h-4 w-4" />
                <span>Settings</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
