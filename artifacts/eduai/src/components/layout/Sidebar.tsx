import { useAuth } from "@/contexts/AuthContext";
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
  LogOut,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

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
    { title: "Profile", url: "/faculty/profile", icon: UserCircle },
  ],
  admin: [
    { title: "Dashboard", url: "/admin/dashboard", icon: LayoutDashboard },
    { title: "Manage Users", url: "/admin/users", icon: Users },
    { title: "Profile", url: "/admin/profile", icon: UserCircle },
  ],
};

interface AppSidebarProps {
  role: string;
  userName: string;
  isOpen: boolean;
  onClose: () => void;
}

export function AppSidebar({ role, userName, isOpen, onClose }: AppSidebarProps) {
  const [location] = useLocation();
  const { logout } = useAuth();
  const items = NAV_ITEMS[role as keyof typeof NAV_ITEMS] || [];

  return (
    <>
      {/* Sidebar panel — fixed on desktop, drawer on mobile */}
      <aside
        className={cn(
          "fixed top-0 left-0 h-full w-64 z-50 flex flex-col",
          "bg-white dark:bg-gray-900 border-r border-border/40",
          "shadow-2xl transition-transform duration-300 ease-in-out",
          // Desktop: always visible
          "lg:translate-x-0",
          // Mobile: slide in/out
          isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        {/* Logo / brand */}
        <div className="flex items-center justify-between p-4 border-b border-border/30">
          <div className="flex items-center gap-2 px-1">
            <div className="h-8 w-8 rounded-xl bg-primary/20 flex items-center justify-center text-primary font-bold flex-shrink-0">
              C
            </div>
            <div>
              <span className="font-heading font-semibold text-lg tracking-tight text-gray-900 dark:text-white">
                CampusGPT
              </span>
              <p className="text-[10px] text-muted-foreground leading-none">AI Academic Assistant</p>
            </div>
          </div>
          {/* Close button — mobile only */}
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden h-8 w-8 text-muted-foreground hover:text-foreground"
            onClick={onClose}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Nav items */}
        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          {items.map((item) => {
            const active = location === item.url;
            return (
              <Link key={item.title} href={item.url}>
                <div
                  onClick={onClose}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 cursor-pointer",
                    active
                      ? "bg-primary/10 text-primary"
                      : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white"
                  )}
                >
                  <item.icon className={cn("h-4 w-4 flex-shrink-0", active ? "text-primary" : "text-gray-500 dark:text-gray-400")} />
                  <span>{item.title}</span>
                  {active && (
                    <div className="ml-auto h-1.5 w-1.5 rounded-full bg-primary" />
                  )}
                </div>
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-border/30 space-y-3">
          <div className="flex items-center gap-3 px-3 py-2">
            <div className="h-8 w-8 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-sm font-semibold text-primary flex-shrink-0">
              {userName?.[0]?.toUpperCase() || "U"}
            </div>
            <span className="text-sm font-medium text-gray-900 dark:text-white truncate">{userName}</span>
          </div>
          <Button
            variant="ghost"
            className="w-full justify-start gap-2 text-gray-700 dark:text-gray-300 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-xl"
            onClick={() => { logout(); onClose(); }}
          >
            <LogOut className="h-4 w-4" />
            <span>Log out</span>
          </Button>
        </div>
      </aside>
    </>
  );
}
