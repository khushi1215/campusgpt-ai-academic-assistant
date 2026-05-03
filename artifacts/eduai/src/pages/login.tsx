import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useLogin } from "@workspace/api-client-react";
import { useAuth } from "@/contexts/AuthContext";
import { useLocation, Link } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { motion } from "framer-motion";
import { GraduationCap, Users, UserCog, ArrowLeft } from "lucide-react";

const loginSchema = z.object({
  emailUserId: z.string().min(1, "Email or User ID is required"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  role: z.enum(["student", "faculty", "admin"]),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function Login() {
  const [role, setRole] = useState<"student" | "faculty" | "admin">("student");
  const { login: loginContext } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      emailUserId: "",
      password: "",
      role: "student",
    },
  });

  const loginMutation = useLogin();

  const onSubmit = (data: LoginFormValues) => {
    loginMutation.mutate(
      { data },
      {
        onSuccess: (res) => {
          loginContext(res.token, res.role, res.userId, res.name, res.email);
          setLocation(`/${res.role}/dashboard`);
          toast({
            title: "Welcome back!",
            description: `Successfully logged in as ${res.name}`,
          });
        },
        onError: (err) => {
          toast({
            variant: "destructive",
            title: "Login Failed",
            description: err.data?.error || "Invalid credentials. Please try again.",
          });
        },
      }
    );
  };

  const roles = [
    { id: "student", label: "Student", icon: GraduationCap },
    { id: "faculty", label: "Faculty", icon: Users },
    { id: "admin", label: "Admin", icon: UserCog },
  ] as const;

  return (
    <div className="min-h-screen bg-background relative flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,_var(--tw-gradient-stops))] from-primary/10 via-background to-secondary/10 z-0 pointer-events-none" />
      
      <div className="absolute top-8 left-8 z-10">
        <Link href="/">
          <Button variant="ghost" className="gap-2 rounded-full">
            <ArrowLeft className="h-4 w-4" /> Back to Home
          </Button>
        </Link>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <div className="glass-card p-8 rounded-[2rem] shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-3xl -mr-10 -mt-10" />
          <div className="absolute bottom-0 left-0 w-32 h-32 bg-secondary/10 rounded-full blur-3xl -ml-10 -mb-10" />
          
          <div className="relative z-10">
            <div className="text-center mb-8">
              <div className="inline-flex h-12 w-12 rounded-xl bg-primary/20 items-center justify-center text-primary font-bold text-2xl mb-4">
                C
              </div>
              <h1 className="text-3xl font-heading font-bold mb-1">Login to CampusGPT</h1>
              <p className="text-muted-foreground text-sm">Sign in to continue to your dashboard</p>
            </div>

            <div className="grid grid-cols-3 gap-3 mb-8">
              {roles.map((r) => {
                const Icon = r.icon;
                const isSelected = role === r.id;
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => {
                      setRole(r.id);
                      form.setValue("role", r.id);
                    }}
                    className={`flex flex-col items-center justify-center p-3 rounded-2xl transition-all duration-200 border ${
                      isSelected 
                        ? "bg-primary/10 border-primary text-primary shadow-sm" 
                        : "bg-background/50 border-transparent text-muted-foreground hover:bg-background/80"
                    }`}
                  >
                    <Icon className="h-5 w-5 mb-2" />
                    <span className="text-xs font-medium">{r.label}</span>
                  </button>
                );
              })}
            </div>

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="emailUserId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email or ID</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder={`Enter your ${role} ID or email`} 
                          className="rounded-xl h-12 bg-background/50 border-white/20 focus:border-primary/50 focus:bg-background transition-all"
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Password</FormLabel>
                      <FormControl>
                        <Input 
                          type="password" 
                          placeholder="••••••••" 
                          className="rounded-xl h-12 bg-background/50 border-white/20 focus:border-primary/50 focus:bg-background transition-all"
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button 
                  type="submit" 
                  className="w-full rounded-xl h-12 text-md font-medium mt-6 shadow-lg shadow-primary/20"
                  disabled={loginMutation.isPending}
                >
                  {loginMutation.isPending ? "Signing in..." : "Sign In"}
                </Button>
                <div className="text-center mt-3">
                  <Link href="/forgot-password">
                    <button type="button" className="text-sm text-primary hover:underline font-medium">
                      Forgot Password?
                    </button>
                  </Link>
                </div>
              </form>
            </Form>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
