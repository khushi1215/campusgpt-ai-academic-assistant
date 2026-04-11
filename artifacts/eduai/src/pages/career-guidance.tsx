import { useState } from "react";
import { useGetCareerGuidance } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Briefcase, Loader2, Sparkles, TrendingUp, Award, FileText, IndianRupee } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Badge } from "@/components/ui/badge";

export default function CareerGuidance() {
  const { toast } = useToast();
  const [cgpa, setCgpa] = useState("");
  const [department, setDepartment] = useState("");
  const [interests, setInterests] = useState("");
  const [skills, setSkills] = useState("");

  const careerMutation = useGetCareerGuidance();

  const handleGetGuidance = () => {
    if (!cgpa || !department) {
      toast({
        title: "Missing Information",
        description: "Please provide at least your CGPA and Department.",
        variant: "destructive"
      });
      return;
    }

    const interestsArray = interests.split(',').map(i => i.trim()).filter(Boolean);

    careerMutation.mutate({
      data: {
        cgpa: parseFloat(cgpa),
        department,
        interests: interestsArray.length > 0 ? interestsArray : undefined,
        skills: skills || undefined
      }
    });
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-10">
      <div className="flex flex-col md:flex-row gap-6 items-start md:items-center justify-between bg-gradient-to-r from-purple-100 via-indigo-100 to-purple-200 dark:from-purple-900 dark:via-indigo-900 dark:to-purple-800 rounded-3xl p-8 border border-purple-200 dark:border-purple-700 backdrop-blur-sm shadow-sm">
        <div>
          <h1 className="text-3xl font-heading font-bold text-indigo-900 dark:text-white mb-2">AI Career Navigator</h1>
          <p className="text-gray-700 dark:text-gray-300 max-w-xl">Discover career paths, Indian salary ranges (in LPA), and skills tailored to your major and interests.</p>
        </div>
        <div className="w-24 h-24 bg-white dark:bg-white/10 rounded-full flex items-center justify-center shadow-inner flex-shrink-0">
          <Briefcase className="h-10 w-10 text-indigo-600 dark:text-primary" />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-1 space-y-6">
          <Card className="glass-card border-none sticky top-24">
            <CardHeader>
              <CardTitle>Your Profile</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">CGPA</label>
                <Input 
                  type="number" 
                  step="0.01" 
                  placeholder="e.g. 7.8" 
                  value={cgpa}
                  onChange={(e) => setCgpa(e.target.value)}
                  className="bg-background/50"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Department</label>
                <Input 
                  placeholder="e.g. CSE, ECE, MBA" 
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="bg-background/50"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Interests (comma-separated)</label>
                <Input 
                  placeholder="e.g. AI, Cloud, Finance" 
                  value={interests}
                  onChange={(e) => setInterests(e.target.value)}
                  className="bg-background/50"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Current Skills</label>
                <Input 
                  placeholder="e.g. Python, React, SQL" 
                  value={skills}
                  onChange={(e) => setSkills(e.target.value)}
                  className="bg-background/50"
                />
              </div>
              <Button 
                className="w-full mt-2 h-12"
                onClick={handleGetGuidance}
                disabled={careerMutation.isPending}
              >
                {careerMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Sparkles className="h-4 w-4 mr-2" />}
                Analyze Career
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-3">
          <AnimatePresence mode="wait">
            {!careerMutation.data && !careerMutation.isPending && (
              <motion.div 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }} 
                className="h-full min-h-[400px] flex flex-col items-center justify-center border border-dashed border-border/50 rounded-3xl bg-card/10 gap-4"
              >
                <IndianRupee className="h-12 w-12 text-muted-foreground/30" />
                <p className="text-muted-foreground">Submit your profile to see AI-generated career paths with Indian salary (LPA) data.</p>
              </motion.div>
            )}

            {careerMutation.isPending && (
              <motion.div 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }} 
                className="h-full min-h-[400px] flex items-center justify-center"
              >
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
              </motion.div>
            )}

            {careerMutation.data && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }} 
                animate={{ opacity: 1, y: 0 }} 
                className="space-y-8"
              >
                <div>
                  <h2 className="text-2xl font-heading font-bold mb-4 flex items-center gap-2">
                    <TrendingUp className="text-primary h-6 w-6" /> Recommended Paths
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {careerMutation.data.careerPaths.map((path, idx) => (
                      <Card key={idx} className="glass-card border-none hover:shadow-lg transition-all duration-300">
                        <CardHeader className="pb-2">
                          <CardTitle className="text-xl text-primary">{path.title}</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <p className="text-sm text-muted-foreground mb-4 min-h-[60px]">{path.description}</p>
                          <div className="flex items-center gap-4 text-sm font-medium flex-wrap">
                            <div className="flex items-center text-green-600 bg-green-500/10 px-2 py-1 rounded">
                              <IndianRupee className="h-3.5 w-3.5 mr-1" /> {path.avgSalary}
                            </div>
                            <div className="flex items-center text-blue-500 bg-blue-500/10 px-2 py-1 rounded">
                              <TrendingUp className="h-4 w-4 mr-1" /> {path.growthRate} Growth
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <Card className="glass-card border-none bg-primary/5">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-base flex items-center gap-2">
                        <Award className="h-5 w-5 text-primary" /> Skills to Learn
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex flex-wrap gap-2">
                        {careerMutation.data.skillsToLearn.map((skill, i) => (
                          <Badge key={i} variant="secondary" className="bg-background">{skill}</Badge>
                        ))}
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="glass-card border-none bg-secondary/10">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-base flex items-center gap-2">
                        <Briefcase className="h-5 w-5 text-blue-500" /> Certifications
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-2 text-sm">
                        {careerMutation.data.certifications.map((cert, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5 flex-shrink-0" />
                            {cert}
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>

                  <Card className="glass-card border-none bg-accent/10">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-base flex items-center gap-2">
                        <FileText className="h-5 w-5 text-purple-500" /> Resume Tips
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-2 text-sm text-muted-foreground">
                        {careerMutation.data.resumeTips.map((tip, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-purple-500 mt-1.5 flex-shrink-0" />
                            {tip}
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                </div>

                <Card className="glass-card border-none">
                  <CardContent className="p-6 text-center">
                    <p className="text-lg italic text-muted-foreground">"{careerMutation.data.overallAdvice}"</p>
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
