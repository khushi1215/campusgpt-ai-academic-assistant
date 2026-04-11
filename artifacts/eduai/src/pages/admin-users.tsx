import { useState } from "react";
import { useGetAllUsers, getGetAllUsersQueryKey, useDeleteStudent, useDeleteFaculty, useCreateStudent, useCreateFaculty } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Trash2, UserPlus, Shield, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function AdminUsers() {
  const { data, isLoading } = useGetAllUsers({
    query: { queryKey: getGetAllUsersQueryKey() }
  });
  
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const deleteStudentMutation = useDeleteStudent();
  const deleteFacultyMutation = useDeleteFaculty();
  const createStudentMutation = useCreateStudent();
  const createFacultyMutation = useCreateFaculty();

  const [studentModalOpen, setStudentModalOpen] = useState(false);
  const [facultyModalOpen, setFacultyModalOpen] = useState(false);

  const [newStudent, setNewStudent] = useState({ regNo: "", name: "", emailUserId: "", password: "", department: "", cgpa: 0, attendance: 0 });
  const [newFaculty, setNewFaculty] = useState({ name: "", emailUserId: "", password: "", department: "", designation: "" });

  const handleDeleteStudent = (id: number) => {
    if(confirm("Are you sure you want to delete this student?")) {
      deleteStudentMutation.mutate({ id }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetAllUsersQueryKey() });
          toast({ title: "Student deleted" });
        }
      });
    }
  };

  const handleDeleteFaculty = (id: number) => {
    if(confirm("Are you sure you want to delete this faculty member?")) {
      deleteFacultyMutation.mutate({ id }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetAllUsersQueryKey() });
          toast({ title: "Faculty deleted" });
        }
      });
    }
  };

  const handleCreateStudent = () => {
    createStudentMutation.mutate({
      data: newStudent
    }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetAllUsersQueryKey() });
        toast({ title: "Student created successfully" });
        setStudentModalOpen(false);
        setNewStudent({ regNo: "", name: "", emailUserId: "", password: "", department: "", cgpa: 0, attendance: 0 });
      },
      onError: (err) => {
        toast({ title: "Error creating student", description: err.data?.error || "Unknown error", variant: "destructive" });
      }
    });
  };

  const handleCreateFaculty = () => {
    createFacultyMutation.mutate({
      data: newFaculty
    }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetAllUsersQueryKey() });
        toast({ title: "Faculty created successfully" });
        setFacultyModalOpen(false);
        setNewFaculty({ name: "", emailUserId: "", password: "", department: "", designation: "" });
      },
      onError: (err) => {
        toast({ title: "Error creating faculty", description: err.data?.error || "Unknown error", variant: "destructive" });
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
          <Dialog open={studentModalOpen} onOpenChange={setStudentModalOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" className="gap-2 shadow-sm">
                <UserPlus className="h-4 w-4" /> Add Student
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Add New Student</DialogTitle>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="regNo">Registration Number</Label>
                  <Input id="regNo" value={newStudent.regNo} onChange={(e) => setNewStudent({...newStudent, regNo: e.target.value})} />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="name">Full Name</Label>
                  <Input id="name" value={newStudent.name} onChange={(e) => setNewStudent({...newStudent, name: e.target.value})} />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="emailUserId">Email / User ID</Label>
                  <Input id="emailUserId" value={newStudent.emailUserId} onChange={(e) => setNewStudent({...newStudent, emailUserId: e.target.value})} />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="password">Password</Label>
                  <Input id="password" type="password" value={newStudent.password} onChange={(e) => setNewStudent({...newStudent, password: e.target.value})} />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="department">Department</Label>
                  <Input id="department" value={newStudent.department} onChange={(e) => setNewStudent({...newStudent, department: e.target.value})} />
                </div>
              </div>
              <DialogFooter>
                <Button onClick={handleCreateStudent} disabled={createStudentMutation.isPending}>
                  {createStudentMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Create Student
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <Dialog open={facultyModalOpen} onOpenChange={setFacultyModalOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2 shadow-md shadow-primary/20">
                <UserPlus className="h-4 w-4" /> Add Faculty
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Add New Faculty</DialogTitle>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="fname">Full Name</Label>
                  <Input id="fname" value={newFaculty.name} onChange={(e) => setNewFaculty({...newFaculty, name: e.target.value})} />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="femailUserId">Email / User ID</Label>
                  <Input id="femailUserId" value={newFaculty.emailUserId} onChange={(e) => setNewFaculty({...newFaculty, emailUserId: e.target.value})} />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="fpassword">Password</Label>
                  <Input id="fpassword" type="password" value={newFaculty.password} onChange={(e) => setNewFaculty({...newFaculty, password: e.target.value})} />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="fdepartment">Department</Label>
                  <Input id="fdepartment" value={newFaculty.department} onChange={(e) => setNewFaculty({...newFaculty, department: e.target.value})} />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="fdesignation">Designation</Label>
                  <Input id="fdesignation" value={newFaculty.designation} onChange={(e) => setNewFaculty({...newFaculty, designation: e.target.value})} />
                </div>
              </div>
              <DialogFooter>
                <Button onClick={handleCreateFaculty} disabled={createFacultyMutation.isPending}>
                  {createFacultyMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Create Faculty
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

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
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {data?.students.map(s => (
                        <TableRow key={s.id}>
                          <TableCell className="font-medium">{s.regNo}</TableCell>
                          <TableCell>{s.name}</TableCell>
                          <TableCell>{s.department}</TableCell>
                          <TableCell><Badge variant="secondary">{s.cgpa}</Badge></TableCell>
                          <TableCell className="text-right">
                            <Button variant="ghost" size="icon" onClick={() => handleDeleteStudent(s.id)} className="text-destructive hover:text-destructive hover:bg-destructive/10">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                      {data?.students.length === 0 && (
                        <TableRow><TableCell colSpan={5} className="text-center py-6 text-muted-foreground">No students found.</TableCell></TableRow>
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
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {data?.faculty.map(f => (
                        <TableRow key={f.id}>
                          <TableCell className="font-medium">{f.name}</TableCell>
                          <TableCell>{f.emailUserId}</TableCell>
                          <TableCell>{f.designation}</TableCell>
                          <TableCell>{f.department}</TableCell>
                          <TableCell className="text-right">
                            <Button variant="ghost" size="icon" onClick={() => handleDeleteFaculty(f.id)} className="text-destructive hover:text-destructive hover:bg-destructive/10">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                      {data?.faculty.length === 0 && (
                        <TableRow><TableCell colSpan={5} className="text-center py-6 text-muted-foreground">No faculty found.</TableCell></TableRow>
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
