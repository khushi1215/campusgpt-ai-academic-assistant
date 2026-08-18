# CampusGPT — AI-Powered Academic Assistant

**A full-stack, role-based AI academic assistant built for university students, faculty, and administrators.**

![React](https://img.shields.io/badge/Frontend-React%2019-61DAFB)
![Express](https://img.shields.io/badge/Backend-Express%205-black)
![PostgreSQL](https://img.shields.io/badge/Database-PostgreSQL-4169E1)
![TypeScript](https://img.shields.io/badge/Language-TypeScript-3178C6)
![OpenAI](https://img.shields.io/badge/AI-GPT--4o--mini-412991)
![License](https://img.shields.io/badge/License-MIT-lightgrey)

CampusGPT brings AI-powered tools directly into the academic workflow of a university. Students get personalized AI guidance, faculty manage their schedules, and admins oversee the platform — all through a unified interface with a glassmorphism dark/light theme.

---

## ✨ Highlights

- 🎭 **Three full role systems, one platform** — Student, Faculty, and Admin each get a distinct, protected experience, not a single generic dashboard
- 🤖 **Four real AI features** — contextual chatbot, text summarizer, academic guidance, and career guidance, all backed by GPT-4o-mini
- 🔐 **Production-grade auth** — JWT + bcrypt, role-based route protection on both frontend and backend, and a real OTP-based password reset flow via Gmail SMTP (not a mock)
- 🧩 **True full-stack architecture** — React 19 + Vite frontend, Express 5 API, PostgreSQL via Drizzle ORM, OpenAPI-driven type generation end-to-end
- 📐 **API-first design** — OpenAPI spec drives auto-generated React Query hooks and Zod schemas via Orval, so frontend and backend types never drift

## Why I Built This

Most student projects stop at a single role or a single feature. I wanted to build something closer to how a real institutional platform is actually architected: multiple user roles with genuinely different permissions, a type-safe contract between frontend and backend (via OpenAPI codegen), and AI features integrated as real product functionality — not a one-off script.

---

## Features

### Student
- AI Chatbot (contextual, memory-aware conversation)
- AI Summarizer (paste any text, get a structured summary)
- AI Academic Guidance (personalized study plan based on CGPA & courses)
- AI Career Guidance (role-based career path suggestions)
- CGPA & Attendance Dashboard
- Course Listings (filtered by department)
- Profile with Change Password

### Faculty
- AI Chatbot & Summarizer
- Today's Timetable (auto-detects day of week)
- Course Listings
- Profile with Change Password

### Admin
- System Statistics Dashboard (total students, faculty, courses)
- User Management (add / remove students and faculty)
- Profile with Change Password

### Security & Auth
- Role-based JWT authentication (student / faculty / admin)
- Bcrypt password hashing for all roles
- Forgot Password with real OTP via Gmail SMTP
- OTP stored as SHA-256 hash, short-lived JWT reset token
- Protected routes on both frontend and backend

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19 + Vite + TypeScript |
| Styling | Tailwind CSS v4 (glassmorphism, dark/light mode) |
| Backend | Express 5 + TypeScript |
| Database | PostgreSQL + Drizzle ORM |
| AI | OpenAI GPT-4o-mini via Replit AI Integrations |
| Auth | JWT + bcryptjs |
| Email | Nodemailer + Gmail SMTP |
| Validation | Zod v4 + drizzle-zod |
| Monorepo | pnpm workspaces |
| API Codegen | Orval (OpenAPI → React Query hooks + Zod schemas) |
| Build | esbuild (CJS bundle for API server) |

---

## Project Structure

```
campusgpt/
├── artifacts/
│   ├── eduai/            # React + Vite frontend
│   └── api-server/       # Express 5 REST API
├── lib/
│   ├── db/               # Drizzle ORM schema + migrations
│   ├── api-spec/         # OpenAPI spec (openapi.yaml)
│   └── api-zod/          # Generated Zod schemas
└── scripts/              # Utility scripts
```

## Database Schema

| Table | Key Columns |
|---|---|
| `students` | reg_no, name, email_user_id, password_hash, cgpa, attendance, department, courses[], career_interests[] |
| `faculty` | name, email_user_id, password_hash, designation, department, class_mon/tue/wed/thu/fri |
| `admins` | name, email_user_id, password_hash |
| `chat_messages` | student_id, role (user\|assistant), content, created_at |
| `courses` | name, code, department, credits, description |
| `otp_tokens` | user_id, role, otp_hash, expires_at, used |

---

## API Routes

| Method | Route | Description |
|---|---|---|
| POST | `/api/auth/login` | Role-based login |
| GET | `/api/auth/me` | Current user from JWT |
| POST | `/api/auth/change-password` | Change password (all roles) |
| POST | `/api/auth/forgot/send-otp` | Send OTP to email |
| POST | `/api/auth/forgot/verify-otp` | Verify OTP → reset token |
| POST | `/api/auth/forgot/reset-password` | Set new password |
| GET | `/api/students` | List students |
| GET | `/api/students/:id/stats` | Dashboard stats |
| GET | `/api/faculty/:id/timetable` | Today's timetable |
| GET | `/api/courses` | Course listings (filterable) |
| POST | `/api/chat` | AI chatbot message |
| GET | `/api/chat/history/:studentId` | Chat history |
| POST | `/api/summarize` | AI text summarization |
| POST | `/api/academic/guidance` | Academic guidance |
| POST | `/api/career/guidance` | Career path suggestions |
| GET | `/api/admin/stats` | System statistics |
| GET | `/api/admin/users` | All users |
| POST | `/api/admin/students` | Add a student |
| DELETE | `/api/admin/students/:id` | Remove a student |
| POST | `/api/admin/faculty` | Add a faculty member |
| DELETE | `/api/admin/faculty/:id` | Remove a faculty member |

---

## Authentication System

1. User selects role (Student / Faculty / Admin) on login screen
2. JWT issued on successful login, stored in `localStorage`
3. All protected API routes require `Authorization: Bearer <token>` header
4. Frontend `ProtectedRoute` component enforces role-based page access
5. Passwords hashed with bcrypt (cost factor 10) for all roles

### Forgot Password Flow
1. User enters email → OTP sent via Gmail SMTP
2. OTP SHA-256 hashed and stored with 10-minute expiry
3. On verify → short-lived reset JWT issued
4. User sets new password → bcrypt hash stored

---

## AI Tools

All AI features call OpenAI GPT-4o-mini through Replit's AI Integrations proxy (no API key required in development):

- **Chatbot** — Conversational AI with full chat history context
- **Summarizer** — Structured summary of any pasted text
- **Academic Guidance** — Personalized recommendations based on student profile (CGPA, department, courses)
- **Career Guidance** — Role-based career path suggestions based on interests

---

## Screenshots

> Screenshots pending — to be added after deployment. Current build is verified locally via the setup steps below.

| Screen | Preview |
|---|---|
| Login Page | _(coming soon)_ |
| Student Dashboard | _(coming soon)_ |
| AI Chatbot | _(coming soon)_ |
| Summarizer | _(coming soon)_ |
| Academic Guidance | _(coming soon)_ |
| Admin Dashboard | _(coming soon)_ |

---

## Local Setup

### Prerequisites
- Node.js 20+
- pnpm 9+
- PostgreSQL database

### Steps

```bash
# 1. Clone the repository
git clone https://github.com/khushi1215/campusgpt-ai-academic-assistant.git
cd campusgpt-ai-academic-assistant

# 2. Install dependencies
pnpm install

# 3. Set environment variables
# Create a .env file or export these variables:
# DATABASE_URL=postgresql://user:password@host:5432/dbname
# SESSION_SECRET=your_session_secret
# SMTP_USER=your_gmail@gmail.com
# SMTP_PASS=your_gmail_app_password
# SMTP_HOST=smtp.gmail.com
# SMTP_PORT=587

# 4. Push database schema
pnpm --filter @workspace/db run push

# 5. Start the API server
pnpm --filter @workspace/api-server run dev

# 6. Start the frontend (in a separate terminal)
pnpm --filter @workspace/eduai run dev
```

### Key Commands

```bash
pnpm run typecheck                        # Full TypeScript check
pnpm run build                            # Build all packages
pnpm --filter @workspace/api-spec run codegen  # Regenerate API hooks from OpenAPI spec
pnpm --filter @workspace/db run push      # Push DB schema changes
```

---

## Environment Variables

| Variable | Description | Required |
|---|---|---|
| `DATABASE_URL` | PostgreSQL connection string | Yes |
| `SESSION_SECRET` | JWT signing secret | Yes |
| `SMTP_USER` | Gmail address for OTP emails | Yes |
| `SMTP_PASS` | Gmail App Password | Yes |
| `SMTP_HOST` | SMTP hostname (smtp.gmail.com) | Yes |
| `SMTP_PORT` | SMTP port (587) | Yes |

---

## Future Enhancements

- [ ] Real-time notifications (WebSocket)
- [ ] Assignment submission and grading system
- [ ] AI-powered quiz generator from course material
- [ ] Student performance analytics with charts
- [ ] Mobile app (React Native / Expo)
- [ ] Two-factor authentication (2FA)
- [ ] Bulk CSV import for student/faculty onboarding
- [ ] Admin audit log (login events, password changes)
- [ ] Dark/light mode per-user preference persistence in DB
- [ ] Multi-language support (i18n)

---

## License

MIT License — feel free to fork and build upon this project.

---

> Built with care for LPU university students.
