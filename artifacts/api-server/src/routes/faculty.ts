import { Router, type IRouter } from "express";
import bcrypt from "bcryptjs";
import { db, facultyTable, coursesTable } from "@workspace/db";
import { eq, ilike } from "drizzle-orm";
import {
  CreateFacultyBody,
  GetFacultyParams,
  DeleteFacultyParams,
  GetFacultyTimetableParams,
} from "@workspace/api-zod";

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function getDayName(): string {
  return DAYS[new Date().getDay()];
}

function buildClassSlots(count: number, department: string): Array<{ time: string; subject: string; room: string }> {
  const times = ["9:00 AM", "10:00 AM", "11:00 AM", "12:00 PM", "2:00 PM", "3:00 PM", "4:00 PM"];
  const cseSubjects = ["Data Structures", "DBMS", "Operating Systems", "Computer Networks", "AI & ML", "Software Engineering", "Web Technologies"];
  const eceSubjects = ["Digital Electronics", "Signals & Systems", "VLSI Design", "Microprocessors", "Communication Systems", "Embedded Systems"];
  const rooms = ["LH-101", "LH-202", "LH-303", "Lab-A", "Lab-B", "Seminar Hall"];
  const subjects = department.toLowerCase().includes("electronics") ? eceSubjects : cseSubjects;
  return Array.from({ length: count }, (_, i) => ({
    time: times[i % times.length],
    subject: subjects[i % subjects.length],
    room: rooms[i % rooms.length],
  }));
}

const router: IRouter = Router();

router.get("/faculty", async (_req, res): Promise<void> => {
  const faculty = await db.select({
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
  }).from(facultyTable);
  res.json(faculty);
});

router.post("/faculty", async (req, res): Promise<void> => {
  const parsed = CreateFacultyBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { password, ...rest } = parsed.data;
  const passwordHash = await bcrypt.hash(password, 10);
  const [member] = await db.insert(facultyTable).values({
    ...rest,
    passwordHash,
    classMon: rest.classMon ?? 0,
    classTue: rest.classTue ?? 0,
    classWed: rest.classWed ?? 0,
    classThu: rest.classThu ?? 0,
    classFri: rest.classFri ?? 0,
  }).returning();
  res.status(201).json(member);
});

router.get("/faculty/:id", async (req, res): Promise<void> => {
  const params = GetFacultyParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [member] = await db.select({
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
  }).from(facultyTable).where(eq(facultyTable.id, params.data.id));
  if (!member) {
    res.status(404).json({ error: "Faculty not found" });
    return;
  }
  res.json(member);
});

router.delete("/faculty/:id", async (req, res): Promise<void> => {
  const params = DeleteFacultyParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [deleted] = await db.delete(facultyTable).where(eq(facultyTable.id, params.data.id)).returning();
  if (!deleted) {
    res.status(404).json({ error: "Faculty not found" });
    return;
  }
  res.sendStatus(204);
});

router.get("/faculty/:id/timetable", async (req, res): Promise<void> => {
  const params = GetFacultyTimetableParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [member] = await db.select().from(facultyTable).where(eq(facultyTable.id, params.data.id));
  if (!member) {
    res.status(404).json({ error: "Faculty not found" });
    return;
  }
  const dayName = getDayName();
  const dayMap: Record<string, number> = {
    Monday: member.classMon,
    Tuesday: member.classTue,
    Wednesday: member.classWed,
    Thursday: member.classThu,
    Friday: member.classFri,
    Saturday: 0,
    Sunday: 0,
  };
  const classCount = dayMap[dayName] ?? 0;
  const classes = buildClassSlots(classCount, member.department);
  res.json({ day: dayName, classCount, classes });
});

export default router;
