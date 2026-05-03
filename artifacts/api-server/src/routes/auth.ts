import { Router, type IRouter } from "express";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import jwt from "jsonwebtoken";
import nodemailer from "nodemailer";
import { db, studentsTable, facultyTable, adminsTable, otpTokensTable } from "@workspace/db";
import { eq, and, desc } from "drizzle-orm";
import { signToken, verifyToken, extractToken } from "../lib/auth";
import { LoginBody } from "@workspace/api-zod";
import { requireAuth } from "../middlewares/requireAuth";

const OTP_TTL = Number(process.env.OTP_TTL_SECONDS ?? 300);
const OTP_MAX_ATTEMPTS = Number(process.env.OTP_MAX_ATTEMPTS ?? 5);
const JWT_SECRET = process.env.SESSION_SECRET ?? "eduai-secret-key";

function generateOtp(): string {
  return String(Math.floor(100000 + Math.random() * 900000));
}
function hashOtp(otp: string): string {
  return crypto.createHash("sha256").update(otp).digest("hex");
}

async function findUserByEmailAndRole(emailUserId: string, role: string) {
  if (role === "student") {
    const [u] = await db.select().from(studentsTable).where(eq(studentsTable.emailUserId, emailUserId));
    return u ?? null;
  }
  if (role === "faculty") {
    const [u] = await db.select().from(facultyTable).where(eq(facultyTable.emailUserId, emailUserId));
    return u ?? null;
  }
  if (role === "admin") {
    const [u] = await db.select().from(adminsTable).where(eq(adminsTable.emailUserId, emailUserId));
    return u ?? null;
  }
  return null;
}

async function updatePasswordForRole(emailUserId: string, role: string, hash: string) {
  if (role === "student") await db.update(studentsTable).set({ passwordHash: hash }).where(eq(studentsTable.emailUserId, emailUserId));
  else if (role === "faculty") await db.update(facultyTable).set({ passwordHash: hash }).where(eq(facultyTable.emailUserId, emailUserId));
  else if (role === "admin") await db.update(adminsTable).set({ passwordHash: hash }).where(eq(adminsTable.emailUserId, emailUserId));
}

async function sendOtpEmail(to: string, otp: string): Promise<boolean> {
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) return false;
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST ?? "smtp.gmail.com",
    port: Number(process.env.SMTP_PORT ?? 587),
    secure: false,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
  await transporter.sendMail({
    from: `"CampusGPT" <${process.env.SMTP_USER}>`,
    to,
    subject: "Your CampusGPT Password Reset OTP",
    html: `
      <div style="font-family:sans-serif;max-width:480px;margin:auto;padding:32px;border-radius:16px;border:1px solid #e5e7eb;">
        <h2 style="color:#7c3aed;margin-bottom:8px;">CampusGPT Password Reset</h2>
        <p style="color:#6b7280;">Use the OTP below to reset your password. It expires in 5 minutes.</p>
        <div style="font-size:36px;font-weight:700;letter-spacing:8px;color:#111827;padding:24px 0;text-align:center;">${otp}</div>
        <p style="color:#9ca3af;font-size:12px;">If you did not request a password reset, please ignore this email.</p>
      </div>
    `,
  });
  return true;
}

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

router.post("/auth/forgot/send-otp", async (req, res): Promise<void> => {
  const { emailUserId, role } = req.body;
  if (!emailUserId || !role) {
    res.status(400).json({ error: "Email and role are required" });
    return;
  }

  try {
    const user = await findUserByEmailAndRole(emailUserId.trim(), role);
    if (!user) {
      res.status(404).json({ error: "No account found with that email for the selected role" });
      return;
    }

    const otp = generateOtp();
    const otpHash = hashOtp(otp);
    const now = Math.floor(Date.now() / 1000);

    await db.insert(otpTokensTable).values({
      emailUserId: emailUserId.trim(),
      role,
      otpHash,
      expiresAt: now + OTP_TTL,
      attempts: 0,
    });

    const emailSent = await sendOtpEmail(emailUserId.trim(), otp);

    if (emailSent) {
      res.json({ message: "OTP sent to your email address" });
    } else {
      // Dev mode: return OTP in response when SMTP is not configured
      req.log.warn({ otp }, "SMTP not configured — returning OTP in dev response");
      res.json({ message: "OTP generated (dev mode — SMTP not configured)", devOtp: otp });
    }
  } catch (err) {
    req.log.error({ err }, "Send OTP error");
    res.status(500).json({ error: "Failed to send OTP" });
  }
});

router.post("/auth/forgot/verify-otp", async (req, res): Promise<void> => {
  const { emailUserId, role, otp } = req.body;
  if (!emailUserId || !role || !otp) {
    res.status(400).json({ error: "Email, role, and OTP are required" });
    return;
  }

  try {
    const user = await findUserByEmailAndRole(emailUserId.trim(), role);
    if (!user) {
      res.status(404).json({ error: "User not found" });
      return;
    }

    const [token] = await db
      .select()
      .from(otpTokensTable)
      .where(and(eq(otpTokensTable.emailUserId, emailUserId.trim()), eq(otpTokensTable.role, role)))
      .orderBy(desc(otpTokensTable.createdAt))
      .limit(1);

    if (!token) {
      res.status(400).json({ error: "No OTP found. Please request a new one." });
      return;
    }

    const now = Math.floor(Date.now() / 1000);
    if (token.expiresAt < now) {
      res.status(400).json({ error: "OTP has expired. Please request a new one." });
      return;
    }
    if (token.attempts >= OTP_MAX_ATTEMPTS) {
      res.status(429).json({ error: "Too many failed attempts. Please request a new OTP." });
      return;
    }

    await db
      .update(otpTokensTable)
      .set({ attempts: token.attempts + 1 })
      .where(eq(otpTokensTable.id, token.id));

    if (hashOtp(String(otp)) !== token.otpHash) {
      const remaining = OTP_MAX_ATTEMPTS - (token.attempts + 1);
      res.status(400).json({ error: `Invalid OTP. ${remaining} attempt(s) remaining.` });
      return;
    }

    // Delete used token
    await db.delete(otpTokensTable).where(eq(otpTokensTable.id, token.id));

    const resetToken = jwt.sign(
      { emailUserId: emailUserId.trim(), role, purpose: "reset" },
      JWT_SECRET,
      { expiresIn: "10m" }
    );

    res.json({ resetToken });
  } catch (err) {
    req.log.error({ err }, "Verify OTP error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/auth/forgot/reset-password", async (req, res): Promise<void> => {
  const { resetToken, newPassword, confirmPassword } = req.body;
  if (!resetToken || !newPassword || !confirmPassword) {
    res.status(400).json({ error: "All fields are required" });
    return;
  }
  if (newPassword !== confirmPassword) {
    res.status(400).json({ error: "Passwords do not match" });
    return;
  }
  if (newPassword.length < 6) {
    res.status(400).json({ error: "Password must be at least 6 characters" });
    return;
  }

  try {
    const payload = jwt.verify(resetToken, JWT_SECRET) as { emailUserId: string; role: string; purpose: string };
    if (payload.purpose !== "reset") {
      res.status(401).json({ error: "Invalid reset token" });
      return;
    }
    const hashed = await bcrypt.hash(newPassword, 10);
    await updatePasswordForRole(payload.emailUserId, payload.role, hashed);
    res.json({ success: true, message: "Password reset successfully" });
  } catch {
    res.status(401).json({ error: "Reset link has expired. Please start over." });
  }
});

export default router;
