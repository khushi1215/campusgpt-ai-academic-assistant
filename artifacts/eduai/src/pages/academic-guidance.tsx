import { useState } from "react";
import { useGetAcademicGuidance } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { GraduationCap, Loader2, Calendar, Target, Lightbulb, Compass } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";

export default function AcademicGuidance() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [cgpa, setCgpa] = useState("");
  const [attendance, setAttendance] = useState("");
  const [department, setDepartment] = useState("");
  const [concerns, setConcerns] = useState("");

  const guidanceMutation = useGetAcademicGuidance();

  const handleGetGuidance = () => {
    if (!cgpa || !attendance || !department) {
      toast({
        title: "Missing Information",
        description: "Please fill in CGPA, Attendance, and Department.",
        variant: "destructive"
      });
      return;
    }

    guidanceMutation.mutate({
      data: {
        cgpa: parseFloat(cgpa),
        attendance: parseFloat(attendance),
        department,
        concerns: concerns || undefined
      }
    });
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="text-center max-w-2xl mx-auto mb-10">
        <div className="w-16 h-16 bg-primary/10 text-primary rounded-2xl flex items-center justify-center mx-auto mb-4">
          <Compass className="h-8 w-8" />
        </div>
        <h1 className="text-3xl font-heading font-bold text-foreground">Academic Pathfinder</h1>
        <p className="text-muted-foreground mt-2">Enter your current academic standing to receive a personalized study timetable and improvement strategies.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-4">
          <Card className="glass-card border-none shadow-lg">
            <CardHeader>
              <CardTitle>Your Profile</CardTitle>
              <CardDescription>Current academic standing</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Current CGPA</label>
                <Input 
                  type="number" 
                  step="0.01" 
                  placeholder="e.g. 3.5" 
                  value={cgpa}
                  onChange={(e) => setCgpa(e.target.value)}
                  className="bg-background/50"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Attendance %</label>
                <Input 
                  type="number" 
                  placeholder="e.g. 85" 
                  value={attendance}
                  onChange={(e) => setAttendance(e.target.value)}
                  className="bg-background/50"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Department</label>
                <Input 
                  placeholder="e.g. Computer Science" 
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="bg-background/50"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Specific Concerns</label>
                <Textarea 
                  placeholder="Any particular subject you're struggling with?" 
                  value={concerns}
                  onChange={(e) => setConcerns(e.target.value)}
                  className="bg-background/50 resize-none"
                />
              </div>
              <Button 
                className="w-full mt-4 h-12 shadow-md shadow-primary/20"
                onClick={handleGetGuidance}
                disabled={guidanceMutation.isPending}
              >
                {guidanceMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <GraduationCap className="h-4 w-4 mr-2" />}
                Generate Path
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-8">
          <AnimatePresence mode="wait">
            {!guidanceMutation.data && !guidanceMutation.isPending && (
              <motion.div 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }} 
                exit={{ opacity: 0 }}
                className="h-full min-h-[400px] flex items-center justify-center border-2 border-dashed border-border/50 rounded-3xl bg-card/20 backdrop-blur-sm"
              >
                <div className="text-center opacity-50">
                  <Target className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <p>Fill out the form to generate your personalized study path.</p>
                </div>
              </motion.div>
            )}

            {guidanceMutation.isPending && (
              <motion.div 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }} 
                exit={{ opacity: 0 }}
                className="h-full min-h-[400px] flex items-center justify-center glass-card rounded-3xl border-none"
              >
                <div className="text-center space-y-4">
                  <Loader2 className="h-10 w-10 animate-spin text-primary mx-auto" />
                  <p className="text-muted-foreground font-medium animate-pulse">AI is analyzing your profile...</p>
                </div>
              </motion.div>
            )}

            {guidanceMutation.data && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }} 
                animate={{ opacity: 1, y: 0 }} 
                className="space-y-6"
              >
                <Card className="glass-card border-none bg-primary/5">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Lightbulb className="h-5 w-5 text-primary" /> Overall Strategy
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-lg leading-relaxed text-foreground/90">{guidanceMutation.data.overallAdvice}</p>
                  </CardContent>
                </Card>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card className="glass-card border-none">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Target className="h-5 w-5 text-secondary-foreground" /> Exam Strategy
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-muted-foreground">{guidanceMutation.data.examStrategy}</p>
                    </CardContent>
                  </Card>

                  <Card className="glass-card border-none">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Target className="h-5 w-5 text-destructive" /> Improvement Tips
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-2">
                        {guidanceMutation.data.improvementTips.map((tip, i) => (
                          <li key={i} className="flex gap-2 items-start text-sm text-muted-foreground">
                            <span className="w-1.5 h-1.5 rounded-full bg-destructive mt-1.5 flex-shrink-0" />
                            {tip}
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                </div>

                <Card className="glass-card border-none">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Calendar className="h-5 w-5 text-accent-foreground" /> Suggested Timetable
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm text-left">
                        <thead className="bg-background/50 text-muted-foreground">
                          <tr>
                            <th className="px-4 py-3 rounded-tl-lg">Day</th>
                            <th className="px-4 py-3">Time</th>
                            <th className="px-4 py-3">Subject</th>
                            <th className="px-4 py-3 rounded-tr-lg">Activity</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border/40">
                          {guidanceMutation.data.timetable.map((slot, i) => (
                            <tr key={i} className="hover:bg-background/20 transition-colors">
                              <td className="px-4 py-3 font-medium">{slot.day}</td>
                              <td className="px-4 py-3">{slot.time}</td>
                              <td className="px-4 py-3"><span className="px-2 py-1 rounded bg-secondary/20 text-secondary-foreground text-xs">{slot.subject}</span></td>
                              <td className="px-4 py-3 text-muted-foreground">{slot.activity}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
