import { pgTable, text, serial, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const facultyTable = pgTable("faculty", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  emailUserId: text("email_user_id").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  designation: text("designation").notNull(),
  department: text("department").notNull(),
  classMon: integer("class_mon").notNull().default(0),
  classTue: integer("class_tue").notNull().default(0),
  classWed: integer("class_wed").notNull().default(0),
  classThu: integer("class_thu").notNull().default(0),
  classFri: integer("class_fri").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertFacultySchema = createInsertSchema(facultyTable).omit({ id: true, createdAt: true });
export type InsertFaculty = z.infer<typeof insertFacultySchema>;
export type Faculty = typeof facultyTable.$inferSelect;
