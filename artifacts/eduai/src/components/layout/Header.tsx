import { Button } from "@/components/ui/button";
import { Moon, Sun, Menu, UserCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";

interface MobileHeaderProps {
  userName: string;
  onMenuClick: () => void;
}

function useTheme() {
  const [theme, setTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    setTheme(document.documentElement.classList.contains("dark") ? "dark" : "light");
  }, []);

  const toggleTheme = () => {
    const next = theme === "light" ? "dark" : "light";
    setTheme(next);
    document.documentElement.classList.toggle("dark", next === "dark");
  };

  return { theme, toggleTheme };
}

export function MobileHeader({ userName, onMenuClick }: MobileHeaderProps) {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="lg:hidden flex items-center justify-between px-4 py-3 border-b border-border/40 bg-white dark:bg-gray-900 sticky top-0 z-30 shadow-sm">
      {/* Hamburger */}
      <Button
        variant="ghost"
        size="icon"
        className="h-9 w-9 text-gray-700 dark:text-gray-300"
        onClick={onMenuClick}
      >
        <Menu className="h-5 w-5" />
      </Button>

      {/* Brand name */}
      <span className="font-heading font-semibold text-base tracking-tight text-gray-900 dark:text-white">
        CampusGPT
      </span>

      {/* Right controls */}
      <div className="flex items-center gap-1">
        <Button variant="ghost" size="icon" className="h-9 w-9" onClick={toggleTheme}>
          {theme === "light" ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
        </Button>
        <div className="h-8 w-8 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-sm font-semibold text-primary">
          {userName?.[0]?.toUpperCase() || "U"}
        </div>
      </div>
    </header>
  );
}

export function Header() {
  const { theme, toggleTheme } = useTheme();
  const { user } = useAuth();

  return (
    <header className="hidden lg:flex h-16 items-center justify-between px-6 border-b border-border/40 bg-background/50 backdrop-blur-sm sticky top-0 z-30">
      <div className="flex items-center gap-4" />
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={toggleTheme} className="rounded-full">
          {theme === "light" ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
        </Button>
        <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center border border-primary/20 text-sm font-medium text-primary">
          {user?.name?.[0]?.toUpperCase() || "U"}
        </div>
      </div>
    </header>
  );
}
