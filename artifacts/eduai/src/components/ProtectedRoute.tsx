import { useAuth } from "@/contexts/AuthContext";
import { Redirect } from "wouter";
import { ReactNode } from "react";
import { AppLayout } from "./layout/AppLayout";

interface ProtectedRouteProps {
  children: ReactNode;
  allowedRoles?: string[];
}

export function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div></div>;
  }

  if (!user) {
    return <Redirect to="/login" />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // Redirect to their default dashboard
    return <Redirect to={`/${user.role}/dashboard`} />;
  }

  return <AppLayout>{children}</AppLayout>;
}
