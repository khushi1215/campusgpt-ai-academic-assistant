import { useAuth } from "@/contexts/AuthContext";
import { useGetStudent, getGetStudentQueryKey, useUpdateStudentProfile } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { useState, useEffect } from "react";
import { UserCircle, Mail, Book, Save, Loader2, Award } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function Profile() {
  const { user } = useAuth();
  const { toast } = useToast();
  
  const { data: student, isLoading } = useGetStudent(user?.userId || 0, {
    query: {
      enabled: !!user?.userId,
      queryKey: getGetStudentQueryKey(user?.userId || 0)
    }
  });

  const updateMutation = useUpdateStudentProfile();

  const [careerInterests, setCareerInterests] = useState("");

  useEffect(() => {
    if (student?.careerInterests) {
      setCareerInterests(student.careerInterests.join(", "));
    }
  }, [student]);

  const handleSave = () => {
    if (!user?.userId) return;
    
    const interestsArray = careerInterests.split(',').map(i => i.trim()).filter(Boolean);
    
    updateMutation.mutate({
      id: user.userId,
      data: {
        careerInterests: interestsArray
      }
    }, {
      onSuccess: () => {
        toast({ title: "Profile updated successfully" });
      },
      onError: () => {
        toast({ title: "Failed to update profile", variant: "destructive" });
      }
    });
  };

  if (isLoading) {
    return <div className="space-y-6"><Skeleton className="h-64 w-full rounded-3xl" /></div>;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Card className="glass-card border-none overflow-hidden relative">
        <div className="h-32 bg-gradient-to-r from-primary/40 to-secondary/40 w-full" />
        <CardContent className="px-8 pb-8 -mt-12 relative z-10">
          <div className="flex flex-col md:flex-row gap-6 items-start md:items-end">
            <div className="w-24 h-24 rounded-2xl bg-background border-4 border-card flex items-center justify-center text-4xl font-bold text-primary shadow-xl">
              {student?.name?.charAt(0)}
            </div>
            <div className="flex-1">
              <h1 className="text-3xl font-heading font-bold">{student?.name}</h1>
              <div className="flex flex-wrap gap-4 mt-2 text-muted-foreground text-sm">
                <span className="flex items-center gap-1"><Mail className="w-4 h-4" /> {student?.emailUserId}</span>
                <span className="flex items-center gap-1"><Book className="w-4 h-4" /> {student?.department}</span>
                <span className="flex items-center gap-1"><Award className="w-4 h-4" /> Reg No: {student?.regNo}</span>
              </div>
            </div>
            <div className="bg-primary/10 px-4 py-2 rounded-xl text-center border border-primary/20">
              <div className="text-xs font-medium text-primary uppercase">CGPA</div>
              <div className="text-2xl font-bold text-primary">{student?.cgpa.toFixed(2)}</div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="glass-card border-none">
          <CardHeader>
            <CardTitle>Academic Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="text-sm font-medium text-muted-foreground mb-1">Attendance</div>
              <div className="text-lg">{student?.attendance}%</div>
            </div>
            <div>
              <div className="text-sm font-medium text-muted-foreground mb-2">Enrolled Courses</div>
              <div className="flex flex-wrap gap-2">
                {student?.courses.map(c => (
                  <Badge key={c} variant="outline" className="bg-background/50">{c}</Badge>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card border-none">
          <CardHeader>
            <CardTitle>Edit Profile</CardTitle>
            <CardDescription>Update your personal preferences</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Career Interests (Comma separated)</label>
              <Input 
                value={careerInterests}
                onChange={e => setCareerInterests(e.target.value)}
                placeholder="e.g. AI, Web Development, Finance"
                className="bg-background/50"
              />
            </div>
            <Button 
              onClick={handleSave} 
              disabled={updateMutation.isPending}
              className="w-full"
            >
              {updateMutation.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
              Save Changes
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
