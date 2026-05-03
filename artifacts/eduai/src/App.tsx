import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/AuthContext";
import { ProtectedRoute } from "@/components/ProtectedRoute";

import Landing from "@/pages/landing";
import Login from "@/pages/login";
import ForgotPassword from "@/pages/forgot-password";
import NotFound from "@/pages/not-found";

import StudentDashboard from "@/pages/student-dashboard";
import Chatbot from "@/pages/chat";
import Summarizer from "@/pages/summarizer";
import Courses from "@/pages/courses";
import AcademicGuidance from "@/pages/academic-guidance";
import CareerGuidance from "@/pages/career-guidance";
import Profile from "@/pages/profile";

import FacultyDashboard from "@/pages/faculty-dashboard";

import AdminDashboard from "@/pages/admin-dashboard";
import AdminUsers from "@/pages/admin-users";

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/" component={Landing} />
      <Route path="/login" component={Login} />
      <Route path="/forgot-password" component={ForgotPassword} />

      {/* Student Routes */}
      <Route path="/student/dashboard">
        <ProtectedRoute allowedRoles={["student"]}><StudentDashboard /></ProtectedRoute>
      </Route>
      <Route path="/student/chat">
        <ProtectedRoute allowedRoles={["student"]}><Chatbot /></ProtectedRoute>
      </Route>
      <Route path="/student/summarizer">
        <ProtectedRoute allowedRoles={["student"]}><Summarizer /></ProtectedRoute>
      </Route>
      <Route path="/student/courses">
        <ProtectedRoute allowedRoles={["student"]}><Courses /></ProtectedRoute>
      </Route>
      <Route path="/student/academic">
        <ProtectedRoute allowedRoles={["student"]}><AcademicGuidance /></ProtectedRoute>
      </Route>
      <Route path="/student/career">
        <ProtectedRoute allowedRoles={["student"]}><CareerGuidance /></ProtectedRoute>
      </Route>
      <Route path="/student/profile">
        <ProtectedRoute allowedRoles={["student"]}><Profile /></ProtectedRoute>
      </Route>

      {/* Faculty Routes */}
      <Route path="/faculty/dashboard">
        <ProtectedRoute allowedRoles={["faculty"]}><FacultyDashboard /></ProtectedRoute>
      </Route>
      <Route path="/faculty/chat">
        <ProtectedRoute allowedRoles={["faculty"]}><Chatbot /></ProtectedRoute>
      </Route>
      <Route path="/faculty/summarizer">
        <ProtectedRoute allowedRoles={["faculty"]}><Summarizer /></ProtectedRoute>
      </Route>
      <Route path="/faculty/courses">
        <ProtectedRoute allowedRoles={["faculty"]}><Courses /></ProtectedRoute>
      </Route>
      <Route path="/faculty/profile">
        <ProtectedRoute allowedRoles={["faculty"]}><Profile /></ProtectedRoute>
      </Route>

      {/* Admin Routes */}
      <Route path="/admin/dashboard">
        <ProtectedRoute allowedRoles={["admin"]}><AdminDashboard /></ProtectedRoute>
      </Route>
      <Route path="/admin/users">
        <ProtectedRoute allowedRoles={["admin"]}><AdminUsers /></ProtectedRoute>
      </Route>
      <Route path="/admin/profile">
        <ProtectedRoute allowedRoles={["admin"]}><Profile /></ProtectedRoute>
      </Route>

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
        </AuthProvider>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
