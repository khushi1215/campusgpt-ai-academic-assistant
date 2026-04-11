import { useAuth } from "@/contexts/AuthContext";
import { useGetFacultyTimetable, getGetFacultyTimetableQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Clock, MapPin, Users, BookOpen } from "lucide-react";
import { motion } from "framer-motion";

export default function FacultyDashboard() {
  const { user } = useAuth();
  
  const { data: timetable, isLoading } = useGetFacultyTimetable(user?.userId || 0, {
    query: {
      enabled: !!user?.userId,
      queryKey: getGetFacultyTimetableQueryKey(user?.userId || 0)
    }
  });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-heading font-bold text-foreground">Faculty Portal</h1>
        <p className="text-muted-foreground mt-1">Welcome back, Professor {user?.name?.split(' ')[0]}. Here is your schedule for today.</p>
      </div>

      {isLoading ? (
        <Skeleton className="h-64 w-full rounded-2xl" />
      ) : (
        <Card className="glass-card border-none bg-gradient-to-br from-primary/10 to-transparent">
          <CardHeader className="pb-2">
            <CardTitle className="text-xl flex items-center justify-between">
              <span>Today's Schedule: {timetable?.day}</span>
              <span className="text-sm font-normal px-3 py-1 bg-primary/20 text-primary rounded-full">
                {timetable?.classCount} Classes
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {timetable?.classCount === 0 ? (
              <div className="py-8 text-center text-muted-foreground">
                <BookOpen className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>No classes scheduled for today. Enjoy your research time!</p>
              </div>
            ) : (
              <div className="space-y-4 mt-4">
                {timetable?.classes.map((cls, idx) => (
                  <motion.div 
                    key={idx}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    className="flex flex-col md:flex-row md:items-center justify-between p-4 rounded-xl bg-background/60 border border-border/50 hover:bg-background/80 transition-colors"
                  >
                    <div className="flex items-center gap-4 mb-2 md:mb-0">
                      <div className="w-12 h-12 rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold">
                        <Clock className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="font-heading font-bold text-lg">{cls.subject}</h4>
                        <p className="text-sm text-muted-foreground font-mono">{cls.time}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-6 text-sm text-muted-foreground ml-16 md:ml-0">
                      <div className="flex items-center gap-1.5 bg-secondary/20 text-secondary-foreground px-3 py-1 rounded-md">
                        <MapPin className="w-4 h-4" /> {cls.room}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Users className="w-4 h-4" /> Standard Batch
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
        <Card className="glass-card border-none">
          <CardHeader>
            <CardTitle>Quick Links</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-4">
             <a href="/faculty/chat" className="p-4 rounded-xl bg-background/50 hover:bg-primary/10 transition-colors text-center border border-border/50">
               <div className="w-10 h-10 mx-auto rounded-full bg-primary/20 text-primary flex items-center justify-center mb-2">
                 <Users className="w-5 h-5" />
               </div>
               <span className="font-medium text-sm">AI Assistant</span>
             </a>
             <a href="/faculty/summarizer" className="p-4 rounded-xl bg-background/50 hover:bg-secondary/10 transition-colors text-center border border-border/50">
               <div className="w-10 h-10 mx-auto rounded-full bg-secondary/20 text-blue-500 flex items-center justify-center mb-2">
                 <BookOpen className="w-5 h-5" />
               </div>
               <span className="font-medium text-sm">Summarize Notes</span>
             </a>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
