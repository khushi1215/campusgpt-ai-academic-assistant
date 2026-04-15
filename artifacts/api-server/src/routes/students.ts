import { Router, type IRouter } from "express";
import bcrypt from "bcryptjs";
import { db, studentsTable, chatMessagesTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";
import {
  CreateStudentBody,
  GetStudentParams,
  DeleteStudentParams,
  UpdateStudentProfileParams,
  UpdateStudentProfileBody,
  GetStudentStatsParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/students", async (_req, res): Promise<void> => {
  const students = await db.select({
    id: studentsTable.id,
    regNo: studentsTable.regNo,
    name: studentsTable.name,
    emailUserId: studentsTable.emailUserId,
    cgpa: studentsTable.cgpa,
    attendance: studentsTable.attendance,
    department: studentsTable.department,
    courses: studentsTable.courses,
    careerInterests: studentsTable.careerInterests,
    createdAt: studentsTable.createdAt,
  }).from(studentsTable);
  res.json(students.map(s => ({ ...s, cgpa: parseFloat(String(s.cgpa)) })));
});

router.post("/students", async (req, res): Promise<void> => {
  const parsed = CreateStudentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { password, ...rest } = parsed.data;
  const passwordHash = await bcrypt.hash(password, 10);
  const [student] = await db.insert(studentsTable).values({
    ...rest,
    passwordHash,
    courses: rest.courses ?? [],
    careerInterests: rest.careerInterests ?? [],
  }).returning();
  res.status(201).json({ ...student, cgpa: parseFloat(String(student.cgpa)) });
});

router.get("/students/:id", async (req, res): Promise<void> => {
  const params = GetStudentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [student] = await db.select({
    id: studentsTable.id,
    regNo: studentsTable.regNo,
    name: studentsTable.name,
    emailUserId: studentsTable.emailUserId,
    cgpa: studentsTable.cgpa,
    attendance: studentsTable.attendance,
    department: studentsTable.department,
    courses: studentsTable.courses,
    careerInterests: studentsTable.careerInterests,
    createdAt: studentsTable.createdAt,
  }).from(studentsTable).where(eq(studentsTable.id, params.data.id));
  if (!student) {
    res.status(404).json({ error: "Student not found" });
    return;
  }
  res.json({ ...student, cgpa: parseFloat(String(student.cgpa)) });
});

router.delete("/students/:id", async (req, res): Promise<void> => {
  const params = DeleteStudentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [deleted] = await db.delete(studentsTable).where(eq(studentsTable.id, params.data.id)).returning();
  if (!deleted) {
    res.status(404).json({ error: "Student not found" });
    return;
  }
  res.sendStatus(204);
});

router.patch("/students/:id/profile", async (req, res): Promise<void> => {
  const params = UpdateStudentProfileParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const body = UpdateStudentProfileBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }
  const updates: Record<string, unknown> = {};
  if (body.data.cgpa !== undefined) updates.cgpa = String(body.data.cgpa);
  if (body.data.attendance !== undefined) updates.attendance = body.data.attendance;
  if (body.data.courses !== undefined) updates.courses = body.data.courses;
  if (body.data.careerInterests !== undefined) updates.careerInterests = body.data.careerInterests;

  const [updated] = await db.update(studentsTable).set(updates).where(eq(studentsTable.id, params.data.id)).returning();
  if (!updated) {
    res.status(404).json({ error: "Student not found" });
    return;
  }
  res.json({ ...updated, cgpa: parseFloat(String(updated.cgpa)) });
});

router.patch("/students/:id/admin-update", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  const { name, emailUserId, password, department, cgpa, attendance } = req.body as {
    name?: string; emailUserId?: string; password?: string;
    department?: string; cgpa?: number; attendance?: number;
  };
  const updates: Record<string, unknown> = {};
  if (name !== undefined) updates.name = name;
  if (emailUserId !== undefined) updates.emailUserId = emailUserId;
  if (department !== undefined) updates.department = department;
  if (cgpa !== undefined) updates.cgpa = String(cgpa);
  if (attendance !== undefined) updates.attendance = attendance;
  if (password && password.trim().length >= 6) {
    updates.passwordHash = await bcrypt.hash(password, 10);
  }
  if (Object.keys(updates).length === 0) { res.status(400).json({ error: "No fields to update" }); return; }
  const [updated] = await db.update(studentsTable).set(updates).where(eq(studentsTable.id, id)).returning();
  if (!updated) { res.status(404).json({ error: "Student not found" }); return; }
  res.json({ ...updated, cgpa: parseFloat(String(updated.cgpa)) });
});

router.get("/students/:id/stats", async (req, res): Promise<void> => {
  const params = GetStudentStatsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [student] = await db.select().from(studentsTable).where(eq(studentsTable.id, params.data.id));
  if (!student) {
    res.status(404).json({ error: "Student not found" });
    return;
  }
  const [chatCount] = await db.select({ count: sql<number>`count(*)` }).from(chatMessagesTable).where(eq(chatMessagesTable.studentId, params.data.id));
  const cgpa = parseFloat(String(student.cgpa));
  const attendance = student.attendance;
  res.json({
    cgpa,
    attendance,
    department: student.department,
    totalCourses: student.courses?.length ?? 0,
    chatCount: Number(chatCount?.count ?? 0),
    attendanceStatus: attendance >= 75 ? "Good" : attendance >= 60 ? "Warning" : "Critical",
    cgpaStatus: cgpa >= 8.0 ? "Excellent" : cgpa >= 7.0 ? "Good" : cgpa >= 6.0 ? "Average" : "Needs Improvement",
  });
});

export default router;
