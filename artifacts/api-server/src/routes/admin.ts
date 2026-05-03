import { Router, type IRouter } from "express";
import bcrypt from "bcryptjs";
import { db, studentsTable, facultyTable, adminsTable } from "@workspace/db";
import { avg, count, eq } from "drizzle-orm";
import { requireAuth } from "../middlewares/requireAuth";
import { requireAdmin } from "../middlewares/requireAdmin";
import { CreateAdminBody } from "@workspace/api-zod";

const router: IRouter = Router();

// ── GET /admin/users ────────────────────────────────────────────────────────
router.get("/admin/users", async (_req, res): Promise<void> => {
  const [students, faculty, admins] = await Promise.all([
    db.select({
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
    }).from(studentsTable),
    db.select({
      id: facultyTable.id,
      name: facultyTable.name,
      emailUserId: facultyTable.emailUserId,
      designation: facultyTable.designation,
      department: facultyTable.department,
      classMon: facultyTable.classMon,
      classTue: facultyTable.classTue,
      classWed: facultyTable.classWed,
      classThu: facultyTable.classThu,
      classFri: facultyTable.classFri,
      createdAt: facultyTable.createdAt,
    }).from(facultyTable),
    db.select({
      id: adminsTable.id,
      name: adminsTable.name,
      emailUserId: adminsTable.emailUserId,
      role: adminsTable.role,
      createdAt: adminsTable.createdAt,
    }).from(adminsTable),
  ]);
  res.json({
    students: students.map(s => ({ ...s, cgpa: parseFloat(String(s.cgpa)) })),
    faculty,
    admins,
  });
});

// ── GET /admin/stats ────────────────────────────────────────────────────────
router.get("/admin/stats", async (_req, res): Promise<void> => {
  const [studentCount, facultyCount, adminCount, avgCgpaResult, avgAttResult, deptRows] = await Promise.all([
    db.select({ count: count() }).from(studentsTable),
    db.select({ count: count() }).from(facultyTable),
    db.select({ count: count() }).from(adminsTable),
    db.select({ avg: avg(studentsTable.cgpa) }).from(studentsTable),
    db.select({ avg: avg(studentsTable.attendance) }).from(studentsTable),
    db.select({
      department: studentsTable.department,
      count: count(),
    }).from(studentsTable).groupBy(studentsTable.department),
  ]);

  res.json({
    totalStudents: Number(studentCount[0]?.count ?? 0),
    totalFaculty: Number(facultyCount[0]?.count ?? 0),
    totalAdmins: Number(adminCount[0]?.count ?? 0),
    departmentBreakdown: deptRows.map(r => ({
      department: r.department,
      count: Number(r.count),
    })),
    avgCgpa: parseFloat(String(avgCgpaResult[0]?.avg ?? 0)) || 0,
    avgAttendance: parseFloat(String(avgAttResult[0]?.avg ?? 0)) || 0,
  });
});

// ── POST /admin/admins — create admin (admin only) ──────────────────────────
router.post("/admin/admins", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const parsed = CreateAdminBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Missing or invalid fields. Name, email, and password (min 6 chars) are required." });
    return;
  }

  const { name, emailUserId, password } = parsed.data;

  // Check for duplicate email
  const existing = await db.select({ id: adminsTable.id }).from(adminsTable).where(eq(adminsTable.emailUserId, emailUserId.toLowerCase()));
  if (existing.length > 0) {
    res.status(409).json({ error: "An admin with this email already exists." });
    return;
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const [admin] = await db.insert(adminsTable).values({
    name: name.trim(),
    emailUserId: emailUserId.toLowerCase().trim(),
    passwordHash,
    role: "admin",
  }).returning({
    id: adminsTable.id,
    name: adminsTable.name,
    emailUserId: adminsTable.emailUserId,
    role: adminsTable.role,
    createdAt: adminsTable.createdAt,
  });

  res.status(201).json(admin);
});

// ── DELETE /admin/admins/:id — delete admin (admin only) ────────────────────
router.delete("/admin/admins/:id", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid ID" });
    return;
  }

  // Prevent self-deletion
  if (req.user && req.user.userId === id) {
    res.status(400).json({ error: "You cannot delete your own admin account." });
    return;
  }

  const deleted = await db.delete(adminsTable).where(eq(adminsTable.id, id)).returning({ id: adminsTable.id });
  if (deleted.length === 0) {
    res.status(404).json({ error: "Admin not found." });
    return;
  }

  res.json({ success: true, message: "Admin deleted successfully." });
});

export default router;
