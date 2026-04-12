import { useState } from "react";
import { useGetAllUsers, getGetAllUsersQueryKey, useDeleteStudent, useDeleteFaculty, useCreateStudent, useCreateFaculty } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Trash2, UserPlus, Shield, Loader2, BookOpen } from "lucide-react";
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

interface StudentForm {
  regNo: string;
  name: string;
  emailUserId: string;
  password: string;
  department: string;
  cgpa: string;
  attendance: string;
}

interface FacultyForm {
  name: string;
  emailUserId: string;
  password: string;
  department: string;
  designation: string;
  classMon: string;
  classTue: string;
  classWed: string;
  classThu: string;
  classFri: string;
}

const defaultStudent: StudentForm = {
  regNo: "", name: "", emailUserId: "", password: "",
  department: "", cgpa: "", attendance: "",
};

const defaultFaculty: FacultyForm = {
  name: "", emailUserId: "", password: "",
  department: "", designation: "",
  classMon: "0", classTue: "0", classWed: "0", classThu: "0", classFri: "0",
};

function validateStudent(f: StudentForm) {
  const errors: Partial<Record<keyof StudentForm, string>> = {};
  if (!f.regNo.trim()) errors.regNo = "Registration number is required";
  if (!f.name.trim()) errors.name = "Full name is required";
  if (!f.emailUserId.trim()) errors.emailUserId = "Email is required";
  if (!f.password || f.password.length < 6) errors.password = "Password must be at least 6 characters";
  if (!f.department) errors.department = "Department is required";
  const cgpa = parseFloat(f.cgpa);
  if (f.cgpa === "" || isNaN(cgpa) || cgpa < 0 || cgpa > 10) errors.cgpa = "CGPA must be between 0 and 10";
  const att = parseInt(f.attendance);
  if (f.attendance === "" || isNaN(att) || att < 0 || att > 100) errors.attendance = "Attendance must be between 0 and 100";
  return errors;
}

function validateFaculty(f: FacultyForm) {
  const errors: Partial<Record<keyof FacultyForm, string>> = {};
  if (!f.name.trim()) errors.name = "Full name is required";
  if (!f.emailUserId.trim()) errors.emailUserId = "Email is required";
  if (!f.password || f.password.length < 6) errors.password = "Password must be at least 6 characters";
  if (!f.department) errors.department = "Department is required";
  if (!f.designation) errors.designation = "Designation is required";
  for (const day of DAYS) {
    const key = `class${day}` as keyof FacultyForm;
    const val = parseInt(f[key]);
    if (isNaN(val) || val < 0 || val > 8) errors[key] = "Must be 0–8";
  }
  return errors;
}

export default function AdminUsers() {
  const { data, isLoading } = useGetAllUsers({ query: { queryKey: getGetAllUsersQueryKey() } });
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const deleteStudentMutation = useDeleteStudent();
  const deleteFacultyMutation = useDeleteFaculty();
  const createStudentMutation = useCreateStudent();
  const createFacultyMutation = useCreateFaculty();

  const [studentModalOpen, setStudentModalOpen] = useState(false);
  const [facultyModalOpen, setFacultyModalOpen] = useState(false);

  const [newStudent, setNewStudent] = useState<StudentForm>(defaultStudent);
  const [newFaculty, setNewFaculty] = useState<FacultyForm>(defaultFaculty);
  const [studentErrors, setStudentErrors] = useState<Partial<Record<keyof StudentForm, string>>>({});
  const [facultyErrors, setFacultyErrors] = useState<Partial<Record<keyof FacultyForm, string>>>({});
  const [studentTouched, setStudentTouched] = useState(false);
  const [facultyTouched, setFacultyTouched] = useState(false);

  const updateStudent = (field: keyof StudentForm, value: string) => {
    const updated = { ...newStudent, [field]: value };
    setNewStudent(updated);
    if (studentTouched) setStudentErrors(validateStudent(updated));
  };

  const updateFaculty = (field: keyof FacultyForm, value: string) => {
    const updated = { ...newFaculty, [field]: value };
    setNewFaculty(updated);
    if (facultyTouched) setFacultyErrors(validateFaculty(updated));
  };

  const handleDeleteStudent = (id: number) => {
    if (!confirm("Are you sure you want to delete this student?")) return;
    deleteStudentMutation.mutate({ id }, {
      onSuccess: () => { queryClient.invalidateQueries({ queryKey: getGetAllUsersQueryKey() }); toast({ title: "Student deleted" }); }
    });
  };

  const handleDeleteFaculty = (id: number) => {
    if (!confirm("Are you sure you want to delete this faculty member?")) return;
    deleteFacultyMutation.mutate({ id }, {
      onSuccess: () => { queryClient.invalidateQueries({ queryKey: getGetAllUsersQueryKey() }); toast({ title: "Faculty member deleted" }); }
    });
  };

  const handleCreateStudent = () => {
    setStudentTouched(true);
    const errors = validateStudent(newStudent);
    setStudentErrors(errors);
    if (Object.keys(errors).length > 0) return;

    createStudentMutation.mutate({
      data: {
        regNo: newStudent.regNo.trim(),
        name: newStudent.name.trim(),
        emailUserId: newStudent.emailUserId.trim(),
        password: newStudent.password,
        department: newStudent.department,
        cgpa: parseFloat(newStudent.cgpa),
        attendance: parseInt(newStudent.attendance),
      }
    }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetAllUsersQueryKey() });
        toast({ title: "Student created successfully" });
        setStudentModalOpen(false);
        setNewStudent(defaultStudent);
        setStudentErrors({});
        setStudentTouched(false);
      },
      onError: (err) => {
        toast({ title: "Error creating student", description: (err.data as any)?.error ?? "Unknown error", variant: "destructive" });
      }
    });
  };

  const handleCreateFaculty = () => {
    setFacultyTouched(true);
    const errors = validateFaculty(newFaculty);
    setFacultyErrors(errors);
    if (Object.keys(errors).length > 0) return;

    createFacultyMutation.mutate({
      data: {
        name: newFaculty.name.trim(),
        emailUserId: newFaculty.emailUserId.trim(),
        password: newFaculty.password,
        department: newFaculty.department,
        designation: newFaculty.designation,
        classMon: parseInt(newFaculty.classMon) || 0,
        classTue: parseInt(newFaculty.classTue) || 0,
        classWed: parseInt(newFaculty.classWed) || 0,
        classThu: parseInt(newFaculty.classThu) || 0,
        classFri: parseInt(newFaculty.classFri) || 0,
      }
    }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetAllUsersQueryKey() });
        toast({ title: "Faculty created successfully" });
        setFacultyModalOpen(false);
        setNewFaculty(defaultFaculty);
        setFacultyErrors({});
        setFacultyTouched(false);
      },
      onError: (err) => {
        toast({ title: "Error creating faculty", description: (err.data as any)?.error ?? "Unknown error", variant: "destructive" });
      }
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-heading font-bold text-foreground">Manage Users</h1>
          <p className="text-muted-foreground mt-1">View and manage all system users.</p>
        </div>
        <div className="flex gap-2">
          {/* ── ADD STUDENT DIALOG ── */}
          <Dialog open={studentModalOpen} onOpenChange={(open) => {
            setStudentModalOpen(open);
            if (!open) { setNewStudent(defaultStudent); setStudentErrors({}); setStudentTouched(false); }
          }}>
            <DialogTrigger asChild>
              <Button variant="outline" className="gap-2 shadow-sm">
                <UserPlus className="h-4 w-4" /> Add Student
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[520px] p-0 overflow-hidden rounded-3xl border-border/50">
              <div className="bg-gradient-to-r from-purple-50 via-indigo-50 to-purple-100 dark:from-purple-950/60 dark:via-indigo-950/60 dark:to-purple-900/60 px-6 pt-6 pb-4 border-b border-border/30">
                <DialogHeader>
                  <DialogTitle className="text-xl font-heading font-bold text-indigo-900 dark:text-white">Add New Student</DialogTitle>
                  <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">Fill in all fields to register a new student.</p>
                </DialogHeader>
              </div>

              <ScrollArea className="max-h-[70vh]">
                <div className="grid gap-5 p-6">
                  {/* Reg No */}
                  <div className="grid gap-1.5">
                    <Label className={labelClass}>Registration Number *</Label>
                    <Input className={inputClass} placeholder="e.g. 12219000" value={newStudent.regNo} onChange={e => updateStudent("regNo", e.target.value)} />
                    {studentErrors.regNo && <p className="text-xs text-destructive">{studentErrors.regNo}</p>}
                  </div>

                  {/* Full Name */}
                  <div className="grid gap-1.5">
                    <Label className={labelClass}>Full Name *</Label>
                    <Input className={inputClass} placeholder="e.g. Khushi Shukla" value={newStudent.name} onChange={e => updateStudent("name", e.target.value)} />
                    {studentErrors.name && <p className="text-xs text-destructive">{studentErrors.name}</p>}
                  </div>

                  {/* Email */}
                  <div className="grid gap-1.5">
                    <Label className={labelClass}>Email / User ID *</Label>
                    <Input className={inputClass} placeholder="e.g. khushi.shukla@lpu.in" value={newStudent.emailUserId} onChange={e => updateStudent("emailUserId", e.target.value)} />
                    {studentErrors.emailUserId && <p className="text-xs text-destructive">{studentErrors.emailUserId}</p>}
                  </div>

                  {/* Password */}
                  <div className="grid gap-1.5">
                    <Label className={labelClass}>Password *</Label>
                    <Input className={inputClass} type="password" placeholder="Minimum 6 characters" value={newStudent.password} onChange={e => updateStudent("password", e.target.value)} />
                    {studentErrors.password && <p className="text-xs text-destructive">{studentErrors.password}</p>}
                  </div>

                  {/* Department */}
                  <div className="grid gap-1.5">
                    <Label className={labelClass}>Department *</Label>
                    <Select value={newStudent.department} onValueChange={val => updateStudent("department", val)}>
                      <SelectTrigger className={inputClass}>
                        <SelectValue placeholder="Select department" />
                      </SelectTrigger>
                      <SelectContent>
                        {DEPARTMENTS.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                      </SelectContent>
                    </Select>
                    {studentErrors.department && <p className="text-xs text-destructive">{studentErrors.department}</p>}
                  </div>

                  {/* CGPA + Attendance side by side */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-1.5">
                      <Label className={labelClass}>CGPA *</Label>
                      <Input
                        className={inputClass}
                        type="number"
                        step="0.01"
                        min="0"
                        max="10"
                        placeholder="e.g. 7.80"
                        value={newStudent.cgpa}
                        onChange={e => updateStudent("cgpa", e.target.value)}
                      />
                      <p className="text-[10px] text-muted-foreground">Scale of 0 – 10</p>
                      {studentErrors.cgpa && <p className="text-xs text-destructive">{studentErrors.cgpa}</p>}
                    </div>
                    <div className="grid gap-1.5">
                      <Label className={labelClass}>Attendance % *</Label>
                      <Input
                        className={inputClass}
                        type="number"
                        min="0"
                        max="100"
                        placeholder="e.g. 85"
                        value={newStudent.attendance}
                        onChange={e => updateStudent("attendance", e.target.value)}
                      />
                      <p className="text-[10px] text-muted-foreground">Percentage value</p>
                      {studentErrors.attendance && <p className="text-xs text-destructive">{studentErrors.attendance}</p>}
                    </div>
                  </div>
                </div>
              </ScrollArea>

              <DialogFooter className="px-6 pb-6 pt-2 gap-2">
                <Button variant="outline" className="rounded-xl" onClick={() => setStudentModalOpen(false)}>
                  Cancel
                </Button>
                <Button
                  className="rounded-xl shadow-md shadow-primary/20 px-6"
                  onClick={handleCreateStudent}
                  disabled={createStudentMutation.isPending}
                >
                  {createStudentMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Create Student
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* ── ADD FACULTY DIALOG ── */}
          <Dialog open={facultyModalOpen} onOpenChange={(open) => {
            setFacultyModalOpen(open);
            if (!open) { setNewFaculty(defaultFaculty); setFacultyErrors({}); setFacultyTouched(false); }
          }}>
            <DialogTrigger asChild>
              <Button className="gap-2 shadow-md shadow-primary/20">
                <UserPlus className="h-4 w-4" /> Add Faculty
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[540px] p-0 overflow-hidden rounded-3xl border-border/50">
              <div className="bg-gradient-to-r from-indigo-50 via-blue-50 to-indigo-100 dark:from-indigo-950/60 dark:via-blue-950/60 dark:to-indigo-900/60 px-6 pt-6 pb-4 border-b border-border/30">
                <DialogHeader>
                  <DialogTitle className="text-xl font-heading font-bold text-indigo-900 dark:text-white">Add New Faculty</DialogTitle>
                  <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">Fill in all details including weekly teaching load.</p>
                </DialogHeader>
              </div>

              <ScrollArea className="max-h-[70vh]">
                <div className="grid gap-5 p-6">
                  {/* Full Name */}
                  <div className="grid gap-1.5">
                    <Label className={labelClass}>Full Name *</Label>
                    <Input className={inputClass} placeholder="e.g. Dr. Om Prakash" value={newFaculty.name} onChange={e => updateFaculty("name", e.target.value)} />
                    {facultyErrors.name && <p className="text-xs text-destructive">{facultyErrors.name}</p>}
                  </div>

                  {/* Email */}
                  <div className="grid gap-1.5">
                    <Label className={labelClass}>Email / User ID *</Label>
                    <Input className={inputClass} placeholder="e.g. dr.om@lpu.co.in" value={newFaculty.emailUserId} onChange={e => updateFaculty("emailUserId", e.target.value)} />
                    {facultyErrors.emailUserId && <p className="text-xs text-destructive">{facultyErrors.emailUserId}</p>}
                  </div>

                  {/* Password */}
                  <div className="grid gap-1.5">
                    <Label className={labelClass}>Password *</Label>
                    <Input className={inputClass} type="password" placeholder="Minimum 6 characters" value={newFaculty.password} onChange={e => updateFaculty("password", e.target.value)} />
                    {facultyErrors.password && <p className="text-xs text-destructive">{facultyErrors.password}</p>}
                  </div>

                  {/* Department + Designation */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-1.5">
                      <Label className={labelClass}>Department *</Label>
                      <Select value={newFaculty.department} onValueChange={val => updateFaculty("department", val)}>
                        <SelectTrigger className={inputClass}>
                          <SelectValue placeholder="Select department" />
                        </SelectTrigger>
                        <SelectContent>
                          {DEPARTMENTS.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                        </SelectContent>
                      </Select>
                      {facultyErrors.department && <p className="text-xs text-destructive">{facultyErrors.department}</p>}
                    </div>
                    <div className="grid gap-1.5">
                      <Label className={labelClass}>Designation *</Label>
                      <Select value={newFaculty.designation} onValueChange={val => updateFaculty("designation", val)}>
                        <SelectTrigger className={inputClass}>
                          <SelectValue placeholder="Select role" />
                        </SelectTrigger>
                        <SelectContent>
                          {DESIGNATIONS.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                        </SelectContent>
                      </Select>
                      {facultyErrors.designation && <p className="text-xs text-destructive">{facultyErrors.designation}</p>}
                    </div>
                  </div>

                  {/* Weekly Teaching Load */}
                  <div className="grid gap-3">
                    <div className="flex items-center gap-2">
                      <BookOpen className="h-4 w-4 text-primary" />
                      <Label className={labelClass}>Weekly Teaching Load</Label>
                    </div>
                    <div className="bg-background/50 border border-border/50 rounded-2xl p-4">
                      <div className="grid grid-cols-3 gap-3 mb-3">
                        {(["Mon", "Tue", "Wed"] as const).map(day => (
                          <div key={day} className="grid gap-1.5 text-center">
                            <Label className="text-[11px] font-semibold text-muted-foreground">{DAY_LABELS[day]}</Label>
                            <Input
                              className={`${inputClass} text-center`}
                              type="number"
                              min="0"
                              max="8"
                              placeholder="0"
                              value={newFaculty[`class${day}` as keyof FacultyForm]}
                              onChange={e => updateFaculty(`class${day}` as keyof FacultyForm, e.target.value)}
                            />
                            {facultyErrors[`class${day}` as keyof FacultyForm] && (
                              <p className="text-[10px] text-destructive">{facultyErrors[`class${day}` as keyof FacultyForm]}</p>
                            )}
                          </div>
                        ))}
                      </div>
                      <div className="grid grid-cols-2 gap-3 max-w-[67%]">
                        {(["Thu", "Fri"] as const).map(day => (
                          <div key={day} className="grid gap-1.5 text-center">
                            <Label className="text-[11px] font-semibold text-muted-foreground">{DAY_LABELS[day]}</Label>
                            <Input
                              className={`${inputClass} text-center`}
                              type="number"
                              min="0"
                              max="8"
                              placeholder="0"
                              value={newFaculty[`class${day}` as keyof FacultyForm]}
                              onChange={e => updateFaculty(`class${day}` as keyof FacultyForm, e.target.value)}
                            />
                            {facultyErrors[`class${day}` as keyof FacultyForm] && (
                              <p className="text-[10px] text-destructive">{facultyErrors[`class${day}` as keyof FacultyForm]}</p>
                            )}
                          </div>
                        ))}
                      </div>
                      <p className="text-[10px] text-muted-foreground mt-3">Number of classes per day (0–8 max)</p>
                    </div>
                  </div>
                </div>
              </ScrollArea>

              <DialogFooter className="px-6 pb-6 pt-2 gap-2">
                <Button variant="outline" className="rounded-xl" onClick={() => setFacultyModalOpen(false)}>
                  Cancel
                </Button>
                <Button
                  className="rounded-xl shadow-md shadow-primary/20 px-6"
                  onClick={handleCreateFaculty}
                  disabled={createFacultyMutation.isPending}
                >
                  {createFacultyMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Create Faculty
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* ── USER TABLES ── */}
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
                          <TableCell className="text-sm text-muted-foreground">{s.department}</TableCell>
                          <TableCell>
                            <Badge variant="secondary" className={
                              s.cgpa >= 8 ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                              : s.cgpa >= 6.5 ? "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400"
                              : "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400"
                            }>
                              {s.cgpa}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge variant="secondary" className={
                              (s.attendance ?? 0) >= 75 ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                              : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                            }>
                              {s.attendance ?? 0}%
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <Button variant="ghost" size="icon" onClick={() => handleDeleteStudent(s.id)} className="text-destructive hover:text-destructive hover:bg-destructive/10">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </TableCell>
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
                            <TableCell className="text-sm text-muted-foreground">{f.department}</TableCell>
                            <TableCell>
                              <Badge variant="secondary" className="bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400">
                                {total} classes/wk
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right">
                              <Button variant="ghost" size="icon" onClick={() => handleDeleteFaculty(f.id)} className="text-destructive hover:text-destructive hover:bg-destructive/10">
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </TableCell>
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
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {data?.admins.map(a => (
                        <TableRow key={a.id}>
                          <TableCell className="font-medium flex items-center gap-2">
                            <Shield className="h-4 w-4 text-primary" /> {a.name}
                          </TableCell>
                          <TableCell>{a.emailUserId}</TableCell>
                          <TableCell><Badge className="bg-primary/20 text-primary border-none">{a.role}</Badge></TableCell>
                        </TableRow>
                      ))}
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
