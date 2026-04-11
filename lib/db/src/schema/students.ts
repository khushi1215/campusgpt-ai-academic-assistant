import { pgTable, text, serial, timestamp, numeric, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const studentsTable = pgTable("students", {
  id: serial("id").primaryKey(),
  regNo: text("reg_no").notNull().unique(),
  name: text("name").notNull(),
  emailUserId: text("email_user_id").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  cgpa: numeric("cgpa", { precision: 4, scale: 2 }).notNull().default("0"),
  attendance: integer("attendance").notNull().default(0),
  department: text("department").notNull(),
  courses: text("courses").array().notNull().default([]),
  careerInterests: text("career_interests").array().notNull().default([]),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertStudentSchema = createInsertSchema(studentsTable).omit({ id: true, createdAt: true });
export type InsertStudent = z.infer<typeof insertStudentSchema>;
export type Student = typeof studentsTable.$inferSelect;
