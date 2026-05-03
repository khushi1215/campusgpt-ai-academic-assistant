import { pgTable, text, serial, integer, timestamp } from "drizzle-orm/pg-core";

export const otpTokensTable = pgTable("otp_tokens", {
  id: serial("id").primaryKey(),
  emailUserId: text("email_user_id").notNull(),
  role: text("role").notNull(),
  otpHash: text("otp_hash").notNull(),
  expiresAt: integer("expires_at").notNull(),
  attempts: integer("attempts").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type OtpToken = typeof otpTokensTable.$inferSelect;
