import { Router, type IRouter } from "express";
import bcrypt from "bcryptjs";
import { db, studentsTable, facultyTable, adminsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { signToken, verifyToken, extractToken } from "../lib/auth";
import { LoginBody } from "@workspace/api-zod";
import { requireAuth } from "../middlewares/requireAuth";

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
      const [faculty] = await db.select().from(facultyTable).where(eq(facultyTable.emailUserId, emailUserId.trim().toLowerCase()));
      if (!faculty) {
        // Also try case-sensitive exact match
        const [faculty2] = await db.select().from(facultyTable).where(eq(facultyTable.emailUserId, emailUserId.trim()));
        if (!faculty2) {
          res.status(401).json({ error: "Invalid credentials" });
          return;
        }
        let valid2 = false;
        try { valid2 = await bcrypt.compare(password, faculty2.passwordHash); } catch (_) {}
        if (!valid2 && password !== faculty2.passwordHash) {
          res.status(401).json({ error: "Invalid credentials" });
          return;
        }
        const token2 = signToken({ userId: faculty2.id, role: "faculty", email: faculty2.emailUserId, name: faculty2.name });
        res.json({ token: token2, role: "faculty", userId: faculty2.id, name: faculty2.name, email: faculty2.emailUserId });
        return;
      }
      let valid = false;
      try { valid = await bcrypt.compare(password, faculty.passwordHash); } catch (_) {}
      if (!valid && password !== faculty.passwordHash) {
        res.status(401).json({ error: "Invalid credentials" });
        return;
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

router.post("/auth/change-password", requireAuth, async (req, res): Promise<void> => {
  const { currentPassword, newPassword, confirmPassword } = req.body;

  if (!currentPassword || !newPassword || !confirmPassword) {
    res.status(400).json({ error: "All fields are required" });
    return;
  }
  if (newPassword !== confirmPassword) {
    res.status(400).json({ error: "New passwords do not match" });
    return;
  }
  if (newPassword.length < 6) {
    res.status(400).json({ error: "Password must be at least 6 characters" });
    return;
  }
  if (newPassword === currentPassword) {
    res.status(400).json({ error: "New password must be different from current password" });
    return;
  }

  const { email, role } = req.user!;

  try {
    let storedHash: string | null = null;
    let updateFn: (hash: string) => Promise<void>;

    if (role === "student") {
      const [student] = await db.select({ passwordHash: studentsTable.passwordHash })
        .from(studentsTable).where(eq(studentsTable.emailUserId, email));
      if (!student) { res.status(404).json({ error: "User not found" }); return; }
      storedHash = student.passwordHash;
      updateFn = async (hash) => { await db.update(studentsTable).set({ passwordHash: hash }).where(eq(studentsTable.emailUserId, email)); };
    } else if (role === "faculty") {
      const [faculty] = await db.select({ passwordHash: facultyTable.passwordHash })
        .from(facultyTable).where(eq(facultyTable.emailUserId, email));
      if (!faculty) { res.status(404).json({ error: "User not found" }); return; }
      storedHash = faculty.passwordHash;
      updateFn = async (hash) => { await db.update(facultyTable).set({ passwordHash: hash }).where(eq(facultyTable.emailUserId, email)); };
    } else if (role === "admin") {
      const [admin] = await db.select({ passwordHash: adminsTable.passwordHash })
        .from(adminsTable).where(eq(adminsTable.emailUserId, email));
      if (!admin) { res.status(404).json({ error: "User not found" }); return; }
      storedHash = admin.passwordHash;
      updateFn = async (hash) => { await db.update(adminsTable).set({ passwordHash: hash }).where(eq(adminsTable.emailUserId, email)); };
    } else {
      res.status(400).json({ error: "Invalid role" });
      return;
    }

    // Verify current password (support bcrypt hash or legacy plain-text)
    let isMatch = false;
    try { isMatch = await bcrypt.compare(currentPassword, storedHash!); } catch (_) {}
    if (!isMatch && currentPassword !== storedHash) {
      res.status(401).json({ error: "Current password is incorrect" });
      return;
    }

    const newHash = await bcrypt.hash(newPassword, 10);
    await updateFn!(newHash);

    res.json({ success: true, message: "Password updated successfully" });
  } catch (err) {
    req.log.error({ err }, "Change password error");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
