import { useState } from "react";
import {
  useGetAllUsers, getGetAllUsersQueryKey,
  useDeleteStudent, useDeleteFaculty,
  useCreateStudent, useCreateFaculty,
  useAdminUpdateStudent, useUpdateFaculty,
  useCreateAdmin, useDeleteAdmin,
} from "@workspace/api-client-react";
import type { Student, Faculty } from "@workspace/api-client-react";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Trash2, UserPlus, Shield, Loader2, BookOpen, Pencil, ShieldPlus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";

const DEPARTMENTS = [
  "Computer Science & Engineering",
  "Electronics & Communication Engineering",
  "Mechanical Engineering",
  "Civil Engineering",
  "Information Technology",
  "Electrical Engineering",
];

const DESIGNATIONS = [
  "Professor",
  "Associate Professor",
  "Assistant Professor",
  "Lecturer",
  "Senior Lecturer",
];

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"] as const;
const DAY_LABELS: Record<string, string> = {
  Mon: "Monday", Tue: "Tuesday", Wed: "Wednesday", Thu: "Thursday", Fri: "Friday"
};

const inputClass = "rounded-xl h-11 bg-background/50 border-border/50 focus-visible:ring-primary/40 focus-visible:border-primary/50 transition-all";
const labelClass = "text-xs font-semibold text-muted-foreground uppercase tracking-wider";

// ── Form types ─────────────────────────────────────────────────────────────
interface StudentForm {
  regNo: string; name: string; emailUserId: string; password: string;
  department: string; cgpa: string; attendance: string;
}
interface FacultyForm {
  name: string; emailUserId: string; password: string;
  department: string; designation: string;
  classMon: string; classTue: string; classWed: string; classThu: string; classFri: string;
}

const defaultStudent: StudentForm = { regNo: "", name: "", emailUserId: "", password: "", department: "", cgpa: "", attendance: "" };
const defaultFaculty: FacultyForm = { name: "", emailUserId: "", password: "", department: "", designation: "", classMon: "0", classTue: "0", classWed: "0", classThu: "0", classFri: "0" };

interface AdminForm { name: string; emailUserId: string; password: string; }
const defaultAdmin: AdminForm = { name: "", emailUserId: "", password: "" };
function validateAdmin(f: AdminForm) {
  const e: Partial<Record<keyof AdminForm, string>> = {};
  if (!f.name.trim()) e.name = "Full name is required";
  if (!f.emailUserId.trim()) e.emailUserId = "Email is required";
  if (!f.password || f.password.length < 6) e.password = "Password must be at least 6 characters";
  return e;
}

// ── Validation ──────────────────────────────────────────────────────────────
function validateStudent(f: StudentForm, isEdit = false) {
  const e: Partial<Record<keyof StudentForm, string>> = {};
  if (!isEdit && !f.regNo.trim()) e.regNo = "Registration number is required";
  if (!f.name.trim()) e.name = "Full name is required";
  if (!f.emailUserId.trim()) e.emailUserId = "Email is required";
  if (!isEdit && (!f.password || f.password.length < 6)) e.password = "Password must be at least 6 characters";
  if (isEdit && f.password && f.password.length > 0 && f.password.length < 6) e.password = "Password must be at least 6 characters";
  if (!f.department) e.department = "Department is required";
  const cgpa = parseFloat(f.cgpa);
  if (f.cgpa === "" || isNaN(cgpa) || cgpa < 0 || cgpa > 10) e.cgpa = "CGPA must be between 0 and 10";
  const att = parseInt(f.attendance);
  if (f.attendance === "" || isNaN(att) || att < 0 || att > 100) e.attendance = "Attendance must be 0–100";
  return e;
}
function validateFaculty(f: FacultyForm, isEdit = false) {
  const e: Partial<Record<keyof FacultyForm, string>> = {};
  if (!f.name.trim()) e.name = "Full name is required";
  if (!f.emailUserId.trim()) e.emailUserId = "Email is required";
  if (!isEdit && (!f.password || f.password.length < 6)) e.password = "Password must be at least 6 characters";
  if (isEdit && f.password && f.password.length > 0 && f.password.length < 6) e.password = "Password must be at least 6 characters";
  if (!f.department) e.department = "Department is required";
  if (!f.designation) e.designation = "Designation is required";
  for (const day of DAYS) {
    const key = `class${day}` as keyof FacultyForm;
    const val = parseInt(f[key]);
    if (isNaN(val) || val < 0 || val > 8) e[key] = "0–8";
  }
  return e;
}

// ── Shared field components ─────────────────────────────────────────────────
function FieldError({ msg }: { msg?: string }) {
  return msg ? <p className="text-xs text-destructive mt-0.5">{msg}</p> : null;
}

// ── Edit Student Modal ──────────────────────────────────────────────────────
function EditStudentModal({ student, onClose }: { student: Student; onClose: () => void }) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const updateMutation = useAdminUpdateStudent();

  const [form, setForm] = useState<StudentForm>({
    regNo: student.regNo, name: student.name, emailUserId: student.emailUserId, password: "",
    department: student.department, cgpa: String(student.cgpa), attendance: String(student.attendance),
  });
  const [errors, setErrors] = useState<Partial<Record<keyof StudentForm, string>>>({});
  const [touched, setTouched] = useState(false);

  const update = (field: keyof StudentForm, value: string) => {
    const updated = { ...form, [field]: value };
    setForm(updated);
    if (touched) setErrors(validateStudent(updated, true));
  };

  const handleSave = () => {
    setTouched(true);
    const errs = validateStudent(form, true);
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    const body: Record<string, unknown> = {
      name: form.name.trim(), emailUserId: form.emailUserId.trim(),
      department: form.department, cgpa: parseFloat(form.cgpa), attendance: parseInt(form.attendance),
    };
    if (form.password && form.password.length >= 6) body.password = form.password;

    updateMutation.mutate({ id: student.id, data: body as any }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetAllUsersQueryKey() });
        toast({ title: "Student updated successfully" });
        onClose();
      },
      onError: (err) => toast({ title: "Update failed", description: (err.data as any)?.error ?? "Unknown error", variant: "destructive" }),
    });
  };

  return (
    <>
      <div className="bg-gradient-to-r from-purple-50 via-indigo-50 to-purple-100 dark:from-purple-950/60 dark:via-indigo-950/60 dark:to-purple-900/60 px-6 pt-6 pb-4 border-b border-border/30">
        <DialogHeader>
          <DialogTitle className="text-xl font-heading font-bold text-indigo-900 dark:text-white">Edit Student</DialogTitle>
          <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">Update student details. Leave password blank to keep unchanged.</p>
        </DialogHeader>
      </div>
      <ScrollArea className="max-h-[65vh]">
        <div className="grid gap-4 p-6">
          <div className="grid gap-1.5">
            <Label className={labelClass}>Registration Number</Label>
            <Input className={`${inputClass} opacity-60`} value={form.regNo} disabled />
            <p className="text-[10px] text-muted-foreground">Cannot be changed</p>
          </div>
          <div className="grid gap-1.5">
            <Label className={labelClass}>Full Name *</Label>
            <Input className={inputClass} value={form.name} onChange={e => update("name", e.target.value)} />
            <FieldError msg={errors.name} />
          </div>
          <div className="grid gap-1.5">
            <Label className={labelClass}>Email / User ID *</Label>
            <Input className={inputClass} value={form.emailUserId} onChange={e => update("emailUserId", e.target.value)} />
            <FieldError msg={errors.emailUserId} />
          </div>
          <div className="grid gap-1.5">
            <Label className={labelClass}>New Password (optional)</Label>
            <Input className={inputClass} type="password" placeholder="Leave blank to keep current" value={form.password} onChange={e => update("password", e.target.value)} />
            <FieldError msg={errors.password} />
          </div>
          <div className="grid gap-1.5">
            <Label className={labelClass}>Department *</Label>
            <Select value={form.department} onValueChange={val => update("department", val)}>
              <SelectTrigger className={inputClass}><SelectValue /></SelectTrigger>
              <SelectContent>{DEPARTMENTS.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent>
            </Select>
            <FieldError msg={errors.department} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-1.5">
              <Label className={labelClass}>CGPA *</Label>
              <Input className={inputClass} type="number" step="0.01" min="0" max="10" value={form.cgpa} onChange={e => update("cgpa", e.target.value)} />
              <FieldError msg={errors.cgpa} />
            </div>
            <div className="grid gap-1.5">
              <Label className={labelClass}>Attendance % *</Label>
              <Input className={inputClass} type="number" min="0" max="100" value={form.attendance} onChange={e => update("attendance", e.target.value)} />
              <FieldError msg={errors.attendance} />
            </div>
          </div>
        </div>
      </ScrollArea>
      <DialogFooter className="px-6 pb-6 pt-2 gap-2">
        <Button variant="outline" className="rounded-xl" onClick={onClose}>Cancel</Button>
        <Button className="rounded-xl shadow-md shadow-primary/20 px-6" onClick={handleSave} disabled={updateMutation.isPending}>
          {updateMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Save Changes
        </Button>
      </DialogFooter>
    </>
  );
}

// ── Edit Faculty Modal ──────────────────────────────────────────────────────
function EditFacultyModal({ faculty, onClose }: { faculty: Faculty; onClose: () => void }) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const updateMutation = useUpdateFaculty();

  const [form, setForm] = useState<FacultyForm>({
    name: faculty.name, emailUserId: faculty.emailUserId, password: "",
    department: faculty.department, designation: faculty.designation,
    classMon: String(faculty.classMon ?? 0), classTue: String(faculty.classTue ?? 0),
    classWed: String(faculty.classWed ?? 0), classThu: String(faculty.classThu ?? 0), classFri: String(faculty.classFri ?? 0),
  });
  const [errors, setErrors] = useState<Partial<Record<keyof FacultyForm, string>>>({});
  const [touched, setTouched] = useState(false);

  const update = (field: keyof FacultyForm, value: string) => {
    const updated = { ...form, [field]: value };
    setForm(updated);
    if (touched) setErrors(validateFaculty(updated, true));
  };

  const weeklyTotal = (["Mon","Tue","Wed","Thu","Fri"] as const).reduce((s, d) => s + (parseInt(form[`class${d}`]) || 0), 0);

  const handleSave = () => {
    setTouched(true);
    const errs = validateFaculty(form, true);
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    const body: Record<string, unknown> = {
      name: form.name.trim(), emailUserId: form.emailUserId.trim(),
      designation: form.designation, department: form.department,
      classMon: parseInt(form.classMon) || 0, classTue: parseInt(form.classTue) || 0,
      classWed: parseInt(form.classWed) || 0, classThu: parseInt(form.classThu) || 0, classFri: parseInt(form.classFri) || 0,
    };
    if (form.password && form.password.length >= 6) body.password = form.password;

    updateMutation.mutate({ id: faculty.id, data: body as any }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetAllUsersQueryKey() });
        toast({ title: "Faculty updated successfully" });
        onClose();
      },
      onError: (err) => toast({ title: "Update failed", description: (err.data as any)?.error ?? "Unknown error", variant: "destructive" }),
    });
  };

  return (
    <>
      <div className="bg-gradient-to-r from-indigo-50 via-blue-50 to-indigo-100 dark:from-indigo-950/60 dark:via-blue-950/60 dark:to-indigo-900/60 px-6 pt-6 pb-4 border-b border-border/30">
        <DialogHeader>
          <DialogTitle className="text-xl font-heading font-bold text-indigo-900 dark:text-white">Edit Faculty</DialogTitle>
          <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">Update faculty details. Leave password blank to keep unchanged.</p>
        </DialogHeader>
      </div>
      <ScrollArea className="max-h-[65vh]">
        <div className="grid gap-4 p-6">
          <div className="grid gap-1.5">
            <Label className={labelClass}>Full Name *</Label>
            <Input className={inputClass} value={form.name} onChange={e => update("name", e.target.value)} />
            <FieldError msg={errors.name} />
          </div>
          <div className="grid gap-1.5">
            <Label className={labelClass}>Email / User ID *</Label>
            <Input className={inputClass} value={form.emailUserId} onChange={e => update("emailUserId", e.target.value)} />
            <FieldError msg={errors.emailUserId} />
          </div>
          <div className="grid gap-1.5">
            <Label className={labelClass}>New Password (optional)</Label>
            <Input className={inputClass} type="password" placeholder="Leave blank to keep current" value={form.password} onChange={e => update("password", e.target.value)} />
            <FieldError msg={errors.password} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-1.5">
              <Label className={labelClass}>Department *</Label>
              <Select value={form.department} onValueChange={val => update("department", val)}>
                <SelectTrigger className={inputClass}><SelectValue /></SelectTrigger>
                <SelectContent>{DEPARTMENTS.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent>
              </Select>
              <FieldError msg={errors.department} />
            </div>
            <div className="grid gap-1.5">
              <Label className={labelClass}>Designation *</Label>
              <Select value={form.designation} onValueChange={val => update("designation", val)}>
                <SelectTrigger className={inputClass}><SelectValue /></SelectTrigger>
                <SelectContent>{DESIGNATIONS.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent>
              </Select>
              <FieldError msg={errors.designation} />
            </div>
          </div>

          {/* Weekly load grid */}
          <div className="grid gap-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-primary" />
                <Label className={labelClass}>Weekly Teaching Load</Label>
              </div>
              <Badge className="bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400 border-none text-xs">
                {weeklyTotal} classes/wk
              </Badge>
            </div>
            <div className="bg-background/50 border border-border/50 rounded-2xl p-4">
              <div className="grid grid-cols-5 gap-2">
                {DAYS.map(day => (
                  <div key={day} className="grid gap-1 text-center">
                    <Label className="text-[10px] font-semibold text-muted-foreground">{DAY_LABELS[day].slice(0, 3)}</Label>
                    <Input
                      className={`${inputClass} text-center px-1`}
                      type="number" min="0" max="8"
                      value={form[`class${day}` as keyof FacultyForm]}
                      onChange={e => update(`class${day}` as keyof FacultyForm, e.target.value)}
                    />
                    <FieldError msg={errors[`class${day}` as keyof FacultyForm]} />
                  </div>
                ))}
              </div>
              <p className="text-[10px] text-muted-foreground mt-2">Classes per day (0–8 max)</p>
            </div>
          </div>
        </div>
      </ScrollArea>
      <DialogFooter className="px-6 pb-6 pt-2 gap-2">
        <Button variant="outline" className="rounded-xl" onClick={onClose}>Cancel</Button>
        <Button className="rounded-xl shadow-md shadow-primary/20 px-6" onClick={handleSave} disabled={updateMutation.isPending}>
          {updateMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Save Changes
        </Button>
      </DialogFooter>
    </>
  );
}

// ── Main Page ───────────────────────────────────────────────────────────────
export default function AdminUsers() {
  const { data, isLoading } = useGetAllUsers({ query: { queryKey: getGetAllUsersQueryKey() } });
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  const deleteStudentMutation = useDeleteStudent();
  const deleteFacultyMutation = useDeleteFaculty();
  const createStudentMutation = useCreateStudent();
  const createFacultyMutation = useCreateFaculty();
  const createAdminMutation = useCreateAdmin();
  const deleteAdminMutation = useDeleteAdmin();

  // Create modals
  const [studentModalOpen, setStudentModalOpen] = useState(false);
  const [facultyModalOpen, setFacultyModalOpen] = useState(false);
  const [adminModalOpen, setAdminModalOpen] = useState(false);
  const [newStudent, setNewStudent] = useState<StudentForm>(defaultStudent);
  const [newFaculty, setNewFaculty] = useState<FacultyForm>(defaultFaculty);
  const [newAdmin, setNewAdmin] = useState<AdminForm>(defaultAdmin);
  const [studentErrors, setStudentErrors] = useState<Partial<Record<keyof StudentForm, string>>>({});
  const [facultyErrors, setFacultyErrors] = useState<Partial<Record<keyof FacultyForm, string>>>({});
  const [adminErrors, setAdminErrors] = useState<Partial<Record<keyof AdminForm, string>>>({});
  const [studentTouched, setStudentTouched] = useState(false);
  const [facultyTouched, setFacultyTouched] = useState(false);
  const [adminTouched, setAdminTouched] = useState(false);

  // Edit modals
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [editingFaculty, setEditingFaculty] = useState<Faculty | null>(null);

  const updateNewStudent = (field: keyof StudentForm, value: string) => {
    const updated = { ...newStudent, [field]: value };
    setNewStudent(updated);
    if (studentTouched) setStudentErrors(validateStudent(updated));
  };
  const updateNewFaculty = (field: keyof FacultyForm, value: string) => {
    const updated = { ...newFaculty, [field]: value };
    setNewFaculty(updated);
    if (facultyTouched) setFacultyErrors(validateFaculty(updated));
  };

  const updateNewAdmin = (field: keyof AdminForm, value: string) => {
    const updated = { ...newAdmin, [field]: value };
    setNewAdmin(updated);
    if (adminTouched) setAdminErrors(validateAdmin(updated));
  };

  const handleDeleteStudent = (id: number) => {
    if (!confirm("Delete this student?")) return;
    deleteStudentMutation.mutate({ id }, {
      onSuccess: () => { queryClient.invalidateQueries({ queryKey: getGetAllUsersQueryKey() }); toast({ title: "Student deleted" }); }
    });
  };
  const handleDeleteFaculty = (id: number) => {
    if (!confirm("Delete this faculty member?")) return;
    deleteFacultyMutation.mutate({ id }, {
      onSuccess: () => { queryClient.invalidateQueries({ queryKey: getGetAllUsersQueryKey() }); toast({ title: "Faculty member deleted" }); }
    });
  };
  const handleDeleteAdmin = (id: number) => {
    if (!isAdmin) { toast({ title: "Only admins can perform this action", variant: "destructive" }); return; }
    if (!confirm("Delete this admin account?")) return;
    deleteAdminMutation.mutate({ id }, {
      onSuccess: () => { queryClient.invalidateQueries({ queryKey: getGetAllUsersQueryKey() }); toast({ title: "Admin deleted" }); },
      onError: (err) => toast({ title: "Delete failed", description: (err.data as any)?.error ?? "Unknown error", variant: "destructive" }),
    });
  };

  const handleCreateStudent = () => {
    setStudentTouched(true);
    const errs = validateStudent(newStudent);
    setStudentErrors(errs);
    if (Object.keys(errs).length > 0) return;
    createStudentMutation.mutate({
      data: {
        regNo: newStudent.regNo.trim(), name: newStudent.name.trim(),
        emailUserId: newStudent.emailUserId.trim(), password: newStudent.password,
        department: newStudent.department, cgpa: parseFloat(newStudent.cgpa), attendance: parseInt(newStudent.attendance),
      }
    }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetAllUsersQueryKey() });
        toast({ title: "Student created successfully" });
        setStudentModalOpen(false); setNewStudent(defaultStudent); setStudentErrors({}); setStudentTouched(false);
      },
      onError: (err) => toast({ title: "Error creating student", description: (err.data as any)?.error ?? "Unknown error", variant: "destructive" }),
    });
  };

  const handleCreateFaculty = () => {
    setFacultyTouched(true);
    const errs = validateFaculty(newFaculty);
    setFacultyErrors(errs);
    if (Object.keys(errs).length > 0) return;
    createFacultyMutation.mutate({
      data: {
        name: newFaculty.name.trim(), emailUserId: newFaculty.emailUserId.trim(),
        password: newFaculty.password, department: newFaculty.department, designation: newFaculty.designation,
        classMon: parseInt(newFaculty.classMon) || 0, classTue: parseInt(newFaculty.classTue) || 0,
        classWed: parseInt(newFaculty.classWed) || 0, classThu: parseInt(newFaculty.classThu) || 0, classFri: parseInt(newFaculty.classFri) || 0,
      }
    }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetAllUsersQueryKey() });
        toast({ title: "Faculty created successfully" });
        setFacultyModalOpen(false); setNewFaculty(defaultFaculty); setFacultyErrors({}); setFacultyTouched(false);
      },
      onError: (err) => toast({ title: "Error creating faculty", description: (err.data as any)?.error ?? "Unknown error", variant: "destructive" }),
    });
  };

  const handleCreateAdmin = () => {
    if (!isAdmin) { toast({ title: "Only admins can perform this action", variant: "destructive" }); return; }
    setAdminTouched(true);
    const errs = validateAdmin(newAdmin);
    setAdminErrors(errs);
    if (Object.keys(errs).length > 0) return;
    createAdminMutation.mutate({
      createAdminBody: { name: newAdmin.name.trim(), emailUserId: newAdmin.emailUserId.trim(), password: newAdmin.password }
    }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetAllUsersQueryKey() });
        toast({ title: "Admin created successfully" });
        setAdminModalOpen(false); setNewAdmin(defaultAdmin); setAdminErrors({}); setAdminTouched(false);
      },
      onError: (err) => toast({ title: "Error creating admin", description: (err.data as any)?.error ?? "Unknown error", variant: "destructive" }),
    });
  };

  const ActionIcons = ({ onEdit, onDelete }: { onEdit: () => void; onDelete: () => void }) => (
    <div className="flex justify-end gap-1">
      <Button variant="ghost" size="icon" onClick={onEdit} className="text-muted-foreground hover:text-primary hover:bg-primary/10">
        <Pencil className="h-4 w-4" />
      </Button>
      <Button variant="ghost" size="icon" onClick={onDelete} className="text-destructive hover:text-destructive hover:bg-destructive/10">
        <Trash2 className="h-4 w-4" />
      </Button>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-heading font-bold text-foreground">Manage Users</h1>
          <p className="text-muted-foreground mt-1">View, edit, and manage all system users.</p>
        </div>
        <div className="flex gap-2">
          {/* Add Student */}
          <Dialog open={studentModalOpen} onOpenChange={(open) => {
            setStudentModalOpen(open);
            if (!open) { setNewStudent(defaultStudent); setStudentErrors({}); setStudentTouched(false); }
          }}>
            <DialogTrigger asChild>
              <Button variant="outline" className="gap-2 shadow-sm"><UserPlus className="h-4 w-4" /> Add Student</Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[520px] p-0 overflow-hidden rounded-3xl border-border/50">
              <div className="bg-gradient-to-r from-purple-50 via-indigo-50 to-purple-100 dark:from-purple-950/60 dark:via-indigo-950/60 dark:to-purple-900/60 px-6 pt-6 pb-4 border-b border-border/30">
                <DialogHeader>
                  <DialogTitle className="text-xl font-heading font-bold text-indigo-900 dark:text-white">Add New Student</DialogTitle>
                  <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">Fill in all fields to register a new student.</p>
                </DialogHeader>
              </div>
              <ScrollArea className="max-h-[70vh]">
                <div className="grid gap-4 p-6">
                  <div className="grid gap-1.5"><Label className={labelClass}>Registration Number *</Label><Input className={inputClass} placeholder="e.g. 12219000" value={newStudent.regNo} onChange={e => updateNewStudent("regNo", e.target.value)} /><FieldError msg={studentErrors.regNo} /></div>
                  <div className="grid gap-1.5"><Label className={labelClass}>Full Name *</Label><Input className={inputClass} placeholder="e.g. Khushi Shukla" value={newStudent.name} onChange={e => updateNewStudent("name", e.target.value)} /><FieldError msg={studentErrors.name} /></div>
                  <div className="grid gap-1.5"><Label className={labelClass}>Email / User ID *</Label><Input className={inputClass} placeholder="e.g. khushi.shukla@lpu.in" value={newStudent.emailUserId} onChange={e => updateNewStudent("emailUserId", e.target.value)} /><FieldError msg={studentErrors.emailUserId} /></div>
                  <div className="grid gap-1.5"><Label className={labelClass}>Password *</Label><Input className={inputClass} type="password" placeholder="Minimum 6 characters" value={newStudent.password} onChange={e => updateNewStudent("password", e.target.value)} /><FieldError msg={studentErrors.password} /></div>
                  <div className="grid gap-1.5">
                    <Label className={labelClass}>Department *</Label>
                    <Select value={newStudent.department} onValueChange={val => updateNewStudent("department", val)}>
                      <SelectTrigger className={inputClass}><SelectValue placeholder="Select department" /></SelectTrigger>
                      <SelectContent>{DEPARTMENTS.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent>
                    </Select>
                    <FieldError msg={studentErrors.department} />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-1.5"><Label className={labelClass}>CGPA *</Label><Input className={inputClass} type="number" step="0.01" min="0" max="10" placeholder="e.g. 7.80" value={newStudent.cgpa} onChange={e => updateNewStudent("cgpa", e.target.value)} /><p className="text-[10px] text-muted-foreground">Scale of 0 – 10</p><FieldError msg={studentErrors.cgpa} /></div>
                    <div className="grid gap-1.5"><Label className={labelClass}>Attendance % *</Label><Input className={inputClass} type="number" min="0" max="100" placeholder="e.g. 85" value={newStudent.attendance} onChange={e => updateNewStudent("attendance", e.target.value)} /><p className="text-[10px] text-muted-foreground">Percentage value</p><FieldError msg={studentErrors.attendance} /></div>
                  </div>
                </div>
              </ScrollArea>
              <DialogFooter className="px-6 pb-6 pt-2 gap-2">
                <Button variant="outline" className="rounded-xl" onClick={() => setStudentModalOpen(false)}>Cancel</Button>
                <Button className="rounded-xl shadow-md shadow-primary/20 px-6" onClick={handleCreateStudent} disabled={createStudentMutation.isPending}>
                  {createStudentMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Create Student
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* Add Faculty */}
          <Dialog open={facultyModalOpen} onOpenChange={(open) => {
            setFacultyModalOpen(open);
            if (!open) { setNewFaculty(defaultFaculty); setFacultyErrors({}); setFacultyTouched(false); }
          }}>
            <DialogTrigger asChild>
              <Button className="gap-2 shadow-md shadow-primary/20"><UserPlus className="h-4 w-4" /> Add Faculty</Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[540px] p-0 overflow-hidden rounded-3xl border-border/50">
              <div className="bg-gradient-to-r from-indigo-50 via-blue-50 to-indigo-100 dark:from-indigo-950/60 dark:via-blue-950/60 dark:to-indigo-900/60 px-6 pt-6 pb-4 border-b border-border/30">
                <DialogHeader>
                  <DialogTitle className="text-xl font-heading font-bold text-indigo-900 dark:text-white">Add New Faculty</DialogTitle>
                  <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">Fill in all details including weekly teaching load.</p>
                </DialogHeader>
              </div>
              <ScrollArea className="max-h-[70vh]">
                <div className="grid gap-4 p-6">
                  <div className="grid gap-1.5"><Label className={labelClass}>Full Name *</Label><Input className={inputClass} placeholder="e.g. Dr. Om Prakash" value={newFaculty.name} onChange={e => updateNewFaculty("name", e.target.value)} /><FieldError msg={facultyErrors.name} /></div>
                  <div className="grid gap-1.5"><Label className={labelClass}>Email / User ID *</Label><Input className={inputClass} placeholder="e.g. dr.om@lpu.co.in" value={newFaculty.emailUserId} onChange={e => updateNewFaculty("emailUserId", e.target.value)} /><FieldError msg={facultyErrors.emailUserId} /></div>
                  <div className="grid gap-1.5"><Label className={labelClass}>Password *</Label><Input className={inputClass} type="password" placeholder="Minimum 6 characters" value={newFaculty.password} onChange={e => updateNewFaculty("password", e.target.value)} /><FieldError msg={facultyErrors.password} /></div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-1.5">
                      <Label className={labelClass}>Department *</Label>
                      <Select value={newFaculty.department} onValueChange={val => updateNewFaculty("department", val)}>
                        <SelectTrigger className={inputClass}><SelectValue placeholder="Select" /></SelectTrigger>
                        <SelectContent>{DEPARTMENTS.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent>
                      </Select>
                      <FieldError msg={facultyErrors.department} />
                    </div>
                    <div className="grid gap-1.5">
                      <Label className={labelClass}>Designation *</Label>
                      <Select value={newFaculty.designation} onValueChange={val => updateNewFaculty("designation", val)}>
                        <SelectTrigger className={inputClass}><SelectValue placeholder="Select" /></SelectTrigger>
                        <SelectContent>{DESIGNATIONS.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent>
                      </Select>
                      <FieldError msg={facultyErrors.designation} />
                    </div>
                  </div>
                  <div className="grid gap-2">
                    <div className="flex items-center gap-2"><BookOpen className="h-4 w-4 text-primary" /><Label className={labelClass}>Weekly Teaching Load</Label></div>
                    <div className="bg-background/50 border border-border/50 rounded-2xl p-4">
                      <div className="grid grid-cols-5 gap-2">
                        {DAYS.map(day => (
                          <div key={day} className="grid gap-1 text-center">
                            <Label className="text-[10px] font-semibold text-muted-foreground">{DAY_LABELS[day].slice(0,3)}</Label>
                            <Input className={`${inputClass} text-center px-1`} type="number" min="0" max="8" placeholder="0" value={newFaculty[`class${day}` as keyof FacultyForm]} onChange={e => updateNewFaculty(`class${day}` as keyof FacultyForm, e.target.value)} />
                            <FieldError msg={facultyErrors[`class${day}` as keyof FacultyForm]} />
                          </div>
                        ))}
                      </div>
                      <p className="text-[10px] text-muted-foreground mt-2">Classes per day (0–8 max)</p>
                    </div>
                  </div>
                </div>
              </ScrollArea>
              <DialogFooter className="px-6 pb-6 pt-2 gap-2">
                <Button variant="outline" className="rounded-xl" onClick={() => setFacultyModalOpen(false)}>Cancel</Button>
                <Button className="rounded-xl shadow-md shadow-primary/20 px-6" onClick={handleCreateFaculty} disabled={createFacultyMutation.isPending}>
                  {createFacultyMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Create Faculty
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* Add Admin — visible to admins only */}
          {isAdmin && (
            <Dialog open={adminModalOpen} onOpenChange={(open) => {
              setAdminModalOpen(open);
              if (!open) { setNewAdmin(defaultAdmin); setAdminErrors({}); setAdminTouched(false); }
            }}>
              <DialogTrigger asChild>
                <Button variant="outline" className="gap-2 shadow-sm border-primary/30 text-primary hover:bg-primary/10"><ShieldPlus className="h-4 w-4" /> Add Admin</Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[420px] p-0 overflow-hidden rounded-3xl border-border/50">
                <div className="bg-gradient-to-r from-amber-50 via-orange-50 to-amber-100 dark:from-amber-950/60 dark:via-orange-950/60 dark:to-amber-900/60 px-6 pt-6 pb-4 border-b border-border/30">
                  <DialogHeader>
                    <DialogTitle className="text-xl font-heading font-bold text-amber-900 dark:text-white">Add New Admin</DialogTitle>
                    <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">Create a new administrator account with full system access.</p>
                  </DialogHeader>
                </div>
                <div className="grid gap-4 p-6">
                  <div className="grid gap-1.5">
                    <Label className={labelClass}>Full Name *</Label>
                    <Input className={inputClass} placeholder="e.g. Priya Sharma" value={newAdmin.name} onChange={e => updateNewAdmin("name", e.target.value)} />
                    <FieldError msg={adminErrors.name} />
                  </div>
                  <div className="grid gap-1.5">
                    <Label className={labelClass}>Email *</Label>
                    <Input className={inputClass} type="email" placeholder="e.g. admin@lpu.in" value={newAdmin.emailUserId} onChange={e => updateNewAdmin("emailUserId", e.target.value)} />
                    <FieldError msg={adminErrors.emailUserId} />
                  </div>
                  <div className="grid gap-1.5">
                    <Label className={labelClass}>Password *</Label>
                    <Input className={inputClass} type="password" placeholder="Minimum 6 characters" value={newAdmin.password} onChange={e => updateNewAdmin("password", e.target.value)} />
                    <FieldError msg={adminErrors.password} />
                  </div>
                  <div className="flex items-center gap-2 bg-amber-50 dark:bg-amber-950/30 rounded-xl p-3 text-xs text-amber-700 dark:text-amber-400">
                    <Shield className="h-4 w-4 shrink-0" />
                    This account will have full admin privileges including user management.
                  </div>
                </div>
                <DialogFooter className="px-6 pb-6 pt-0 gap-2">
                  <Button variant="outline" className="rounded-xl" onClick={() => setAdminModalOpen(false)}>Cancel</Button>
                  <Button className="rounded-xl shadow-md shadow-primary/20 px-6" onClick={handleCreateAdmin} disabled={createAdminMutation.isPending}>
                    {createAdminMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Create Admin
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          )}
        </div>
      </div>

      {/* Edit modals (controlled externally by state) */}
      <Dialog open={!!editingStudent} onOpenChange={(open) => { if (!open) setEditingStudent(null); }}>
        <DialogContent className="sm:max-w-[520px] p-0 overflow-hidden rounded-3xl border-border/50">
          {editingStudent && <EditStudentModal student={editingStudent} onClose={() => setEditingStudent(null)} />}
        </DialogContent>
      </Dialog>

      <Dialog open={!!editingFaculty} onOpenChange={(open) => { if (!open) setEditingFaculty(null); }}>
        <DialogContent className="sm:max-w-[540px] p-0 overflow-hidden rounded-3xl border-border/50">
          {editingFaculty && <EditFacultyModal faculty={editingFaculty} onClose={() => setEditingFaculty(null)} />}
        </DialogContent>
      </Dialog>

      {/* Tables */}
      <Card className="glass-card border-none">
        <CardContent className="p-6">
          <Tabs defaultValue="students" className="w-full">
            <TabsList className="grid w-full max-w-md grid-cols-3 mb-6 bg-background/50">
              <TabsTrigger value="students">Students</TabsTrigger>
              <TabsTrigger value="faculty">Faculty</TabsTrigger>
              <TabsTrigger value="admins">Admins</TabsTrigger>
            </TabsList>

            <TabsContent value="students">
              {isLoading ? <Skeleton className="h-64" /> : (
                <div className="rounded-xl border border-border/50 overflow-hidden bg-background/30">
                  <Table>
                    <TableHeader className="bg-background/50">
                      <TableRow>
                        <TableHead>Reg No</TableHead>
                        <TableHead>Name</TableHead>
                        <TableHead>Department</TableHead>
                        <TableHead>CGPA</TableHead>
                        <TableHead>Attendance</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {data?.students.map(s => (
                        <TableRow key={s.id}>
                          <TableCell className="font-medium text-muted-foreground">{s.regNo}</TableCell>
                          <TableCell className="font-medium">{s.name}</TableCell>
                          <TableCell className="text-sm text-muted-foreground max-w-[160px] truncate">{s.department}</TableCell>
                          <TableCell>
                            <Badge variant="secondary" className={s.cgpa >= 8 ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" : s.cgpa >= 6.5 ? "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400" : "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400"}>
                              {s.cgpa}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge variant="secondary" className={(s.attendance ?? 0) >= 75 ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"}>
                              {s.attendance ?? 0}%
                            </Badge>
                          </TableCell>
                          <TableCell><ActionIcons onEdit={() => setEditingStudent(s)} onDelete={() => handleDeleteStudent(s.id)} /></TableCell>
                        </TableRow>
                      ))}
                      {data?.students.length === 0 && (
                        <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No students found.</TableCell></TableRow>
                      )}
                    </TableBody>
                  </Table>
                </div>
              )}
            </TabsContent>

            <TabsContent value="faculty">
              {isLoading ? <Skeleton className="h-64" /> : (
                <div className="rounded-xl border border-border/50 overflow-hidden bg-background/30">
                  <Table>
                    <TableHeader className="bg-background/50">
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Email/ID</TableHead>
                        <TableHead>Designation</TableHead>
                        <TableHead>Department</TableHead>
                        <TableHead>Weekly Load</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {data?.faculty.map(f => {
                        const total = (f.classMon ?? 0) + (f.classTue ?? 0) + (f.classWed ?? 0) + (f.classThu ?? 0) + (f.classFri ?? 0);
                        return (
                          <TableRow key={f.id}>
                            <TableCell className="font-medium">{f.name}</TableCell>
                            <TableCell className="text-sm text-muted-foreground">{f.emailUserId}</TableCell>
                            <TableCell>{f.designation}</TableCell>
                            <TableCell className="text-sm text-muted-foreground max-w-[140px] truncate">{f.department}</TableCell>
                            <TableCell>
                              <Badge variant="secondary" className="bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400">
                                {total} classes/wk
                              </Badge>
                            </TableCell>
                            <TableCell><ActionIcons onEdit={() => setEditingFaculty(f)} onDelete={() => handleDeleteFaculty(f.id)} /></TableCell>
                          </TableRow>
                        );
                      })}
                      {data?.faculty.length === 0 && (
                        <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No faculty found.</TableCell></TableRow>
                      )}
                    </TableBody>
                  </Table>
                </div>
              )}
            </TabsContent>

            <TabsContent value="admins">
              {isLoading ? <Skeleton className="h-64" /> : (
                <div className="rounded-xl border border-border/50 overflow-hidden bg-background/30">
                  <Table>
                    <TableHeader className="bg-background/50">
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Email/ID</TableHead>
                        <TableHead>Role</TableHead>
                        {isAdmin && <TableHead className="text-right">Actions</TableHead>}
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {data?.admins.map(a => (
                        <TableRow key={a.id}>
                          <TableCell className="font-medium">
                            <div className="flex items-center gap-2">
                              <Shield className="h-4 w-4 text-primary" /> {a.name}
                            </div>
                          </TableCell>
                          <TableCell>{a.emailUserId}</TableCell>
                          <TableCell><Badge className="bg-primary/20 text-primary border-none">{a.role}</Badge></TableCell>
                          {isAdmin && (
                            <TableCell className="text-right">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleDeleteAdmin(a.id)}
                                className="text-destructive hover:text-destructive hover:bg-destructive/10"
                                disabled={deleteAdminMutation.isPending}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </TableCell>
                          )}
                        </TableRow>
                      ))}
                      {data?.admins.length === 0 && (
                        <TableRow><TableCell colSpan={isAdmin ? 4 : 3} className="text-center py-8 text-muted-foreground">No admins found.</TableCell></TableRow>
                      )}
                    </TableBody>
                  </Table>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
