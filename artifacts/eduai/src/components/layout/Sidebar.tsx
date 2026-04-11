import { useAuth } from "@/contexts/AuthContext";
import { 
  Sidebar, 
  SidebarContent, 
  SidebarFooter, 
  SidebarHeader, 
  SidebarMenu, 
  SidebarMenuButton, 
  SidebarMenuItem,
  useSidebar
} from "@/components/ui/sidebar";
import { Link, useLocation } from "wouter";
import { 
  BookOpen, 
  LayoutDashboard, 
  MessageSquare, 
  FileText, 
  GraduationCap, 
  Compass, 
  UserCircle,
  Users,
  Calendar,
  LogOut
} from "lucide-react";
import { Button } from "@/components/ui/button";

const NAV_ITEMS = {
  student: [
    { title: "Dashboard", url: "/student/dashboard", icon: LayoutDashboard },
    { title: "AI Chat", url: "/student/chat", icon: MessageSquare },
    { title: "Summarizer", url: "/student/summarizer", icon: FileText },
    { title: "Courses", url: "/student/courses", icon: BookOpen },
    { title: "Academic Path", url: "/student/academic", icon: GraduationCap },
    { title: "Career Guide", url: "/student/career", icon: Compass },
    { title: "Profile", url: "/student/profile", icon: UserCircle },
  ],
  faculty: [
    { title: "Dashboard", url: "/faculty/dashboard", icon: LayoutDashboard },
    { title: "AI Chat", url: "/faculty/chat", icon: MessageSquare },
    { title: "Summarizer", url: "/faculty/summarizer", icon: FileText },
    { title: "Courses", url: "/faculty/courses", icon: BookOpen },
  ],
  admin: [
    { title: "Dashboard", url: "/admin/dashboard", icon: LayoutDashboard },
    { title: "Manage Users", url: "/admin/users", icon: Users },
  ]
};

export function AppSidebar({ role }: { role: string }) {
  const [location] = useLocation();
  const { logout, user } = useAuth();
  
  const items = NAV_ITEMS[role as keyof typeof NAV_ITEMS] || [];

  return (
    <Sidebar className="border-r border-card-border bg-card/50 backdrop-blur-xl">
      <SidebarHeader className="p-4">
        <div className="flex items-center gap-2 px-2">
          <div className="h-8 w-8 rounded-xl bg-primary/20 flex items-center justify-center text-primary font-bold">
            C
          </div>
          <div>
            <span className="font-heading font-semibold text-lg tracking-tight">CampusGPT</span>
            <p className="text-[10px] text-muted-foreground leading-none">AI Academic Assistant</p>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent className="px-2">
        <SidebarMenu>
          {items.map((item) => (
            <SidebarMenuItem key={item.title}>
              <SidebarMenuButton asChild isActive={location === item.url} tooltip={item.title}>
                <Link href={item.url} className="flex items-center gap-3">
                  <item.icon className="h-4 w-4" />
                  <span>{item.title}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter className="p-4">
        <div className="mb-4 px-2 text-sm text-muted-foreground truncate">
          {user?.name}
        </div>
        <Button variant="ghost" className="w-full justify-start gap-2" onClick={() => logout()}>
          <LogOut className="h-4 w-4" />
          <span>Log out</span>
        </Button>
      </SidebarFooter>
    </Sidebar>
  );
}
