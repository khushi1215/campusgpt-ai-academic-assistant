import { Router, type IRouter } from "express";
import bcrypt from "bcryptjs";
import { db, studentsTable, facultyTable, adminsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { signToken, verifyToken, extractToken } from "../lib/auth";
import { LoginBody } from "@workspace/api-zod";

const router: IRouter = Router();

router.post("/auth/login", async (req, res): Promise<void> => {
  const parsed = LoginBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { emailUserId, password, role } = parsed.data;

  try {
    if (role === "student") {
      const [student] = await db.select().from(studentsTable).where(eq(studentsTable.emailUserId, emailUserId));
      if (!student) {
        res.status(401).json({ error: "Invalid credentials" });
        return;
      }
      const valid = await bcrypt.compare(password, student.passwordHash);
      if (!valid) {
        // Try plain text match for seeded data
        if (password !== student.passwordHash) {
          res.status(401).json({ error: "Invalid credentials" });
          return;
        }
      }
      const token = signToken({ userId: student.id, role: "student", email: student.emailUserId, name: student.name });
      res.json({ token, role: "student", userId: student.id, name: student.name, email: student.emailUserId });
      return;
    }

    if (role === "faculty") {
      const [faculty] = await db.select().from(facultyTable).where(eq(facultyTable.emailUserId, emailUserId));
      if (!faculty) {
        res.status(401).json({ error: "Invalid credentials" });
        return;
      }
      const valid = await bcrypt.compare(password, faculty.passwordHash);
      if (!valid) {
        if (password !== faculty.passwordHash) {
          res.status(401).json({ error: "Invalid credentials" });
          return;
        }
      }
      const token = signToken({ userId: faculty.id, role: "faculty", email: faculty.emailUserId, name: faculty.name });
      res.json({ token, role: "faculty", userId: faculty.id, name: faculty.name, email: faculty.emailUserId });
      return;
    }

    if (role === "admin") {
      const [admin] = await db.select().from(adminsTable).where(eq(adminsTable.emailUserId, emailUserId));
      if (!admin) {
        res.status(401).json({ error: "Invalid credentials" });
        return;
      }
      const valid = await bcrypt.compare(password, admin.passwordHash);
      if (!valid) {
        if (password !== admin.passwordHash) {
          res.status(401).json({ error: "Invalid credentials" });
          return;
        }
      }
      const token = signToken({ userId: admin.id, role: "admin", email: admin.emailUserId, name: admin.name });
      res.json({ token, role: "admin", userId: admin.id, name: admin.name, email: admin.emailUserId });
      return;
    }

    res.status(400).json({ error: "Invalid role" });
  } catch (err) {
    req.log.error({ err }, "Login error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/auth/me", async (req, res): Promise<void> => {
  const token = extractToken(req.headers.authorization);
  if (!token) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }
  const payload = verifyToken(token);
  if (!payload) {
    res.status(401).json({ error: "Invalid or expired token" });
    return;
  }
  res.json({ userId: payload.userId, role: payload.role, name: payload.name, email: payload.email });
});

router.post("/auth/logout", async (_req, res): Promise<void> => {
  res.json({ success: true, message: "Logged out successfully" });
});

export default router;
