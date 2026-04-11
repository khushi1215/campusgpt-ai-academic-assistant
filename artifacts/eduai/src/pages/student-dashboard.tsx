import { useAuth } from "@/contexts/AuthContext";
import { useGetStudentStats, getGetStudentStatsQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { motion } from "framer-motion";
import { GraduationCap, Clock, BookOpen, MessageSquare, TrendingUp, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";

export default function StudentDashboard() {
  const { user } = useAuth();
  const { data: stats, isLoading } = useGetStudentStats(user?.userId || 0, {
    query: {
      enabled: !!user?.userId,
      queryKey: getGetStudentStatsQueryKey(user?.userId || 0)
    }
  });

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-heading font-bold text-foreground">Welcome back, {user?.name?.split(' ')[0]}</h1>
          <p className="text-muted-foreground mt-1">Here is an overview of your academic progress.</p>
        </div>
        <div className="flex gap-3">
          <Link href="/student/chat">
            <Button variant="secondary" className="glass-card shadow-sm gap-2">
              <MessageSquare className="w-4 h-4" /> AI Assistant
            </Button>
          </Link>
          <Link href="/student/summarizer">
            <Button className="gap-2 shadow-md shadow-primary/20">
              <BookOpen className="w-4 h-4" /> Summarize Notes
            </Button>
          </Link>
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-2xl" />
          ))}
        </div>
      ) : (
        <motion.div 
          variants={container}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          <motion.div variants={item}>
            <Card className="glass-card border-none h-full hover:shadow-lg transition-all duration-300 relative overflow-hidden group">
              <div className="absolute right-0 top-0 w-24 h-24 bg-primary/10 rounded-bl-[100px] -mr-4 -mt-4 transition-transform group-hover:scale-110" />
              <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
                <CardTitle className="text-sm font-medium text-muted-foreground">Current CGPA</CardTitle>
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                  <GraduationCap className="h-4 w-4" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-heading font-bold">{stats?.cgpa?.toFixed(2) || "0.00"}</div>
                <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                  {stats?.cgpaStatus === 'Excellent' || stats?.cgpaStatus === 'Good' ? (
                    <><TrendingUp className="w-3 h-3 text-green-500" /> <span className="text-green-500 font-medium">{stats?.cgpaStatus}</span></>
                  ) : (
                    <><AlertCircle className="w-3 h-3 text-orange-500" /> <span className="text-orange-500 font-medium">{stats?.cgpaStatus}</span></>
                  )}
                </p>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div variants={item}>
            <Card className="glass-card border-none h-full hover:shadow-lg transition-all duration-300 relative overflow-hidden group">
              <div className="absolute right-0 top-0 w-24 h-24 bg-secondary/10 rounded-bl-[100px] -mr-4 -mt-4 transition-transform group-hover:scale-110" />
              <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
                <CardTitle className="text-sm font-medium text-muted-foreground">Attendance</CardTitle>
                <div className="w-8 h-8 rounded-full bg-secondary/20 flex items-center justify-center text-blue-500">
                  <Clock className="h-4 w-4" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-heading font-bold">{stats?.attendance || 0}%</div>
                <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                  {stats?.attendanceStatus === 'Good' ? (
                    <><TrendingUp className="w-3 h-3 text-green-500" /> <span className="text-green-500 font-medium">{stats?.attendanceStatus}</span></>
                  ) : (
                    <><AlertCircle className="w-3 h-3 text-destructive" /> <span className="text-destructive font-medium">{stats?.attendanceStatus}</span></>
                  )}
                </p>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div variants={item}>
            <Card className="glass-card border-none h-full hover:shadow-lg transition-all duration-300 relative overflow-hidden group">
              <div className="absolute right-0 top-0 w-24 h-24 bg-accent/20 rounded-bl-[100px] -mr-4 -mt-4 transition-transform group-hover:scale-110" />
              <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
                <CardTitle className="text-sm font-medium text-muted-foreground">Active Courses</CardTitle>
                <div className="w-8 h-8 rounded-full bg-accent/30 flex items-center justify-center text-purple-600">
                  <BookOpen className="h-4 w-4" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-heading font-bold">{stats?.totalCourses || 0}</div>
                <p className="text-xs text-muted-foreground mt-1">Enrolled this semester</p>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div variants={item}>
            <Card className="glass-card border-none h-full hover:shadow-lg transition-all duration-300 relative overflow-hidden group">
              <div className="absolute right-0 top-0 w-24 h-24 bg-primary/5 rounded-bl-[100px] -mr-4 -mt-4 transition-transform group-hover:scale-110" />
              <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
                <CardTitle className="text-sm font-medium text-muted-foreground">AI Interactions</CardTitle>
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                  <MessageSquare className="h-4 w-4" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-heading font-bold">{stats?.chatCount || 0}</div>
                <p className="text-xs text-muted-foreground mt-1">Queries processed</p>
              </CardContent>
            </Card>
          </motion.div>
        </motion.div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-8">
        <div className="lg:col-span-2">
          <Card className="glass-card border-none h-full">
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
              <CardDescription>Your latest academic updates</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex gap-4 items-start p-4 rounded-xl bg-background/40">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex flex-shrink-0 items-center justify-center text-primary">
                    <BookOpen className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-medium">New study plan generated</h4>
                    <p className="text-sm text-muted-foreground">Based on your recent mid-term results.</p>
                  </div>
                  <span className="text-xs text-muted-foreground ml-auto">2h ago</span>
                </div>
                <div className="flex gap-4 items-start p-4 rounded-xl bg-background/40">
                  <div className="w-10 h-10 rounded-full bg-secondary/20 flex flex-shrink-0 items-center justify-center text-blue-500">
                    <MessageSquare className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-medium">Chat session with AI</h4>
                    <p className="text-sm text-muted-foreground">Discussed machine learning concepts.</p>
                  </div>
                  <span className="text-xs text-muted-foreground ml-auto">Yesterday</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
        <div>
          <Card className="glass-card border-none h-full bg-primary/5">
            <CardContent className="pt-6">
              <div className="text-center space-y-4">
                <div className="mx-auto w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center text-primary mb-4">
                  <GraduationCap className="w-8 h-8" />
                </div>
                <h3 className="font-heading font-semibold text-lg">Need Guidance?</h3>
                <p className="text-sm text-muted-foreground">Get personalized academic advice and career pathways based on your performance.</p>
                <div className="grid gap-2 mt-6">
                  <Link href="/student/academic">
                    <Button className="w-full shadow-md shadow-primary/20" variant="default">Academic Path</Button>
                  </Link>
                  <Link href="/student/career">
                    <Button className="w-full bg-background hover:bg-background/80 text-foreground" variant="outline">Career Explorer</Button>
                  </Link>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
