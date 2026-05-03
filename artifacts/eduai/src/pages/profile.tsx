import { useAuth } from "@/contexts/AuthContext";
import { useGetStudent, getGetStudentQueryKey, useUpdateStudentProfile } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useState, useEffect } from "react";
import { UserCircle, Mail, Book, Save, Loader2, Award, Lock, Eye, EyeOff, Shield, GraduationCap, CheckCircle2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const inputClass = "rounded-xl h-11 bg-background/50 border-border/50 focus-visible:ring-primary/40 focus-visible:border-primary/50 transition-all";
const labelClass = "text-xs font-semibold text-muted-foreground uppercase tracking-wider";

function PasswordField({
  label, value, onChange, error, placeholder,
}: { label: string; value: string; onChange: (v: string) => void; error?: string; placeholder?: string }) {
  const [show, setShow] = useState(false);
  return (
    <div className="grid gap-1.5">
      <Label className={labelClass}>{label}</Label>
      <div className="relative">
        <Input
          type={show ? "text" : "password"}
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder={placeholder}
          className={`${inputClass} pr-10`}
        />
        <button
          type="button"
          onClick={() => setShow(s => !s)}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
          tabIndex={-1}
        >
          {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
      {error && <p className="text-xs text-destructive mt-0.5">{error}</p>}
    </div>
  );
}

function ChangePasswordCard() {
  const { user, token } = useAuth();
  const { toast } = useToast();

  const [form, setForm] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [errors, setErrors] = useState<{ currentPassword?: string; newPassword?: string; confirmPassword?: string }>({});
  const [loading, setLoading] = useState(false);
  const [touched, setTouched] = useState(false);

  const validate = (f = form) => {
    const e: typeof errors = {};
    if (!f.currentPassword) e.currentPassword = "Current password is required";
    if (!f.newPassword || f.newPassword.length < 6) e.newPassword = "Password must be at least 6 characters";
    if (f.newPassword && f.newPassword === f.currentPassword) e.newPassword = "New password must differ from current";
    if (!f.confirmPassword) e.confirmPassword = "Please confirm your new password";
    else if (f.newPassword !== f.confirmPassword) e.confirmPassword = "Passwords do not match";
    return e;
  };

  const update = (field: keyof typeof form, value: string) => {
    const updated = { ...form, [field]: value };
    setForm(updated);
    if (touched) setErrors(validate(updated));
  };

  const isValid = Object.keys(validate()).length === 0;

  const handleSubmit = async () => {
    setTouched(true);
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setLoading(true);
    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        const msg = data.error ?? "Failed to update password";
        if (msg.toLowerCase().includes("current")) setErrors({ currentPassword: msg });
        else toast({ title: msg, variant: "destructive" });
        return;
      }
      toast({ title: "Password updated successfully", description: "Your new password is active immediately." });
      setForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
      setErrors({});
      setTouched(false);
    } catch {
      toast({ title: "Network error", description: "Please try again.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="glass-card border-none">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
            <Lock className="w-4 h-4 text-primary" />
          </div>
          <div>
            <CardTitle className="text-lg">Change Password</CardTitle>
            <CardDescription>Update your login password securely</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <PasswordField
          label="Current Password *"
          value={form.currentPassword}
          onChange={v => update("currentPassword", v)}
          error={errors.currentPassword}
          placeholder="Enter your current password"
        />
        <PasswordField
          label="New Password *"
          value={form.newPassword}
          onChange={v => update("newPassword", v)}
          error={errors.newPassword}
          placeholder="Minimum 6 characters"
        />
        <PasswordField
          label="Confirm New Password *"
          value={form.confirmPassword}
          onChange={v => update("confirmPassword", v)}
          error={errors.confirmPassword}
          placeholder="Re-enter new password"
        />

        {/* Strength indicator */}
        {form.newPassword && (
          <div className="space-y-1">
            <div className="flex gap-1">
              {[6, 8, 10].map((len, i) => (
                <div
                  key={i}
                  className={`h-1 flex-1 rounded-full transition-colors ${
                    form.newPassword.length >= len
                      ? i === 0 ? "bg-red-400" : i === 1 ? "bg-yellow-400" : "bg-green-400"
                      : "bg-muted"
                  }`}
                />
              ))}
            </div>
            <p className="text-[10px] text-muted-foreground">
              {form.newPassword.length < 6 ? "Too short" : form.newPassword.length < 8 ? "Weak" : form.newPassword.length < 10 ? "Fair" : "Strong"}
            </p>
          </div>
        )}

        <Button
          onClick={handleSubmit}
          disabled={loading}
          className="w-full rounded-xl shadow-md shadow-primary/20 mt-2"
        >
          {loading
            ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Updating...</>
            : <><CheckCircle2 className="w-4 h-4 mr-2" /> Update Password</>
          }
        </Button>
      </CardContent>
    </Card>
  );
}

export default function Profile() {
  const { user } = useAuth();
  const { toast } = useToast();

  const isStudent = user?.role === "student";

  const { data: student, isLoading } = useGetStudent(user?.userId || 0, {
    query: {
      enabled: isStudent && !!user?.userId,
      queryKey: getGetStudentQueryKey(user?.userId || 0),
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
    updateMutation.mutate({ id: user.userId, data: { careerInterests: interestsArray } }, {
      onSuccess: () => toast({ title: "Profile updated successfully" }),
      onError: () => toast({ title: "Failed to update profile", variant: "destructive" }),
    });
  };

  const roleIcon = user?.role === "admin"
    ? <Shield className="w-4 h-4" />
    : user?.role === "faculty"
    ? <Book className="w-4 h-4" />
    : <GraduationCap className="w-4 h-4" />;

  const roleLabel = user?.role === "admin" ? "Administrator" : user?.role === "faculty" ? "Faculty" : "Student";
  const roleBadgeClass = user?.role === "admin"
    ? "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400"
    : user?.role === "faculty"
    ? "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400"
    : "bg-primary/10 text-primary";

  if (isStudent && isLoading) {
    return <div className="space-y-6"><Skeleton className="h-64 w-full rounded-3xl" /></div>;
  }

  const displayName = isStudent ? student?.name : user?.name;
  const displayEmail = isStudent ? student?.emailUserId : user?.email;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Profile hero */}
      <Card className="glass-card border-none overflow-hidden relative">
        <div className="h-32 bg-gradient-to-r from-primary/40 to-secondary/40 w-full" />
        <CardContent className="px-8 pb-8 -mt-12 relative z-10">
          <div className="flex flex-col md:flex-row gap-6 items-start md:items-end">
            <div className="w-24 h-24 rounded-2xl bg-background border-4 border-card flex items-center justify-center text-4xl font-bold text-primary shadow-xl">
              {displayName?.charAt(0)?.toUpperCase()}
            </div>
            <div className="flex-1">
              <h1 className="text-3xl font-heading font-bold">{displayName}</h1>
              <div className="flex flex-wrap gap-3 mt-2 text-muted-foreground text-sm">
                <span className="flex items-center gap-1"><Mail className="w-4 h-4" /> {displayEmail}</span>
                {isStudent && student?.department && (
                  <span className="flex items-center gap-1"><Book className="w-4 h-4" /> {student.department}</span>
                )}
                {isStudent && student?.regNo && (
                  <span className="flex items-center gap-1"><Award className="w-4 h-4" /> Reg No: {student.regNo}</span>
                )}
              </div>
            </div>
            <div className="flex flex-col items-end gap-2">
              <Badge className={`gap-1 ${roleBadgeClass} border-none px-3 py-1 text-xs font-semibold`}>
                {roleIcon} {roleLabel}
              </Badge>
              {isStudent && typeof student?.cgpa === "number" && (
                <div className="bg-primary/10 px-4 py-2 rounded-xl text-center border border-primary/20">
                  <div className="text-xs font-medium text-primary uppercase">CGPA</div>
                  <div className="text-2xl font-bold text-primary">{student.cgpa.toFixed(2)}</div>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Left column: role-specific info or account info */}
        {isStudent ? (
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
        ) : (
          <Card className="glass-card border-none">
            <CardHeader>
              <CardTitle>Account Info</CardTitle>
              <CardDescription>Your login and role details</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3 p-3 rounded-xl bg-background/50 border border-border/40">
                <UserCircle className="w-5 h-5 text-muted-foreground" />
                <div>
                  <div className="text-xs text-muted-foreground">Full Name</div>
                  <div className="font-medium">{user?.name}</div>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-xl bg-background/50 border border-border/40">
                <Mail className="w-5 h-5 text-muted-foreground" />
                <div>
                  <div className="text-xs text-muted-foreground">Email</div>
                  <div className="font-medium">{user?.email}</div>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-xl bg-background/50 border border-border/40">
                {roleIcon}
                <div>
                  <div className="text-xs text-muted-foreground">Role</div>
                  <div className="font-medium capitalize">{user?.role}</div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Right column: edit profile (students) or change password (others) */}
        {isStudent ? (
          <Card className="glass-card border-none">
            <CardHeader>
              <CardTitle>Edit Profile</CardTitle>
              <CardDescription>Update your personal preferences</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Career Interests (comma-separated)</label>
                <Input
                  value={careerInterests}
                  onChange={e => setCareerInterests(e.target.value)}
                  placeholder="e.g. AI, Web Development, Finance"
                  className="bg-background/50 rounded-xl"
                />
              </div>
              <Button
                onClick={handleSave}
                disabled={updateMutation.isPending}
                className="w-full rounded-xl"
              >
                {updateMutation.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                Save Changes
              </Button>
            </CardContent>
          </Card>
        ) : (
          <ChangePasswordCard />
        )}
      </div>

      {/* Change Password — always shown for students too, below the grid */}
      {isStudent && <ChangePasswordCard />}
    </div>
  );
}
