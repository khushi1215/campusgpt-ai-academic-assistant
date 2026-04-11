import { Router, type IRouter } from "express";
import { db, studentsTable, facultyTable, adminsTable } from "@workspace/db";
import { avg, count, sql } from "drizzle-orm";

const router: IRouter = Router();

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

export default router;
