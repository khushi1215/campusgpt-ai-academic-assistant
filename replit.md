# CampusGPT - AI-Powered Academic Assistant

## Overview

A full-stack AI-powered academic assistant web application for university students with a luxury glassmorphism UI, dark/light mode, and real AI tools. Previously named "EduAI", fully rebranded to "CampusGPT".

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Frontend**: React + Vite (artifacts/eduai) — glassmorphism UI, Inter/Poppins fonts
- **API framework**: Express 5 (artifacts/api-server)
- **Database**: PostgreSQL + Drizzle ORM
- **AI**: OpenAI via Replit AI Integrations (no API key needed)
- **Auth**: JWT with bcryptjs password hashing
- **Validation**: Zod (zod/v4), drizzle-zod
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## User Roles & Login

3 roles with role-based access:

1. **Student** — access to AI Chatbot, Summarizer, Courses, Academic Guidance, Career Guidance, Profile
2. **Faculty** — access to AI Chatbot, Summarizer, Courses, Today's Timetable, Profile (Change Password)
3. **Admin** — access to system stats, user management (add/remove students and faculty), Profile (Change Password)

## Sample Credentials

### Students (role: student)
- Email: `khushi.shukla@lpu.in` / Password: `khushi12219000`
- Email: `mohit.12213512@lpu.in` / Password: `mohit12213512`
- Email: `anuja.12215258@lpu.in` / Password: `anuja12215258`
- Email: `mukul.sharma@lpu.in` / Password: `mukul12205749`
- Email: `subham.12205589@lpu.in` / Password: `subham12205589`
- Email: `ramchandra@lpu.in` / Password: `ramchandra12218446`
- Email: `raushan.singh@lpu.in` / Password: `raushan12203063`
- Email: `bhandarineha@lpu.in` / Password: `neha12207974`
- Email: `Chiranjeev@lpu.in` / Password: `chiranjeev12211481`

### Faculty (role: faculty)
- Email: `om.26121@lpu.co.in` / Password: `om26121`

### Admin (role: admin)
- Email: `kshukla1215@gmail.com` / Password: `khushi1215`

## Architecture

- **UI Layer**: React + Vite frontend with glassmorphism design
- **Backend API Layer**: Express 5 REST API
- **NLP Processing Layer**: OpenAI API (chatbot + summarizer + academic/career guidance)
- **Database Layer**: PostgreSQL + Drizzle ORM
- **Cloud AI integration**: Replit AI Integrations → OpenAI GPT-4o-mini

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally
- `pnpm --filter @workspace/eduai run dev` — run frontend locally

## DB Schema

Tables:
- `students` — reg_no, name, email_user_id, password_hash, cgpa, attendance, department, courses[], career_interests[]
- `faculty` — name, email_user_id, password_hash, designation, department, class_mon/tue/wed/thu/fri
- `admins` — name, email_user_id, password_hash, role
- `chat_messages` — student_id, role (user|assistant), content
- `courses` — name, code, department, credits, description

## API Routes

- `POST /api/auth/login` — role-based login (student/faculty/admin)
- `GET /api/auth/me` — get current user from JWT
- `GET /api/students` — list students
- `GET /api/students/:id/stats` — student dashboard stats
- `GET /api/faculty/:id/timetable` — faculty today's timetable
- `GET /api/courses?department=` — filtered course listings
- `POST /api/chat` — AI chatbot message
- `GET /api/chat/history/:studentId` — chat history
- `POST /api/summarize` — AI text summarization
- `POST /api/academic/guidance` — personalized academic guidance
- `POST /api/career/guidance` — AI career path suggestions
- `GET /api/admin/stats` — system statistics
- `GET /api/admin/users` — all users

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
