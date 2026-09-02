# [ LB ] LOKESH B — StudentSphere API

**Smart Student Records. Powerful Academic Management.**

A production-grade, portfolio-quality REST API for managing student records, courses, and enrollments — built on Node.js, Express, and Prisma, with a full "Modern Cyber Academic Command Center" dashboard.

---

## Overview

StudentSphere API is a full-stack Student Record Management system demonstrating professional backend architecture: layered controllers/services, JWT authentication with role-based authorization, Zod validation, Prisma ORM, Swagger/OpenAPI documentation, structured logging, automated tests, and a glassmorphism-styled operations dashboard with a live API Explorer.

## Features

- Full CRUD for Students, Courses, and Enrollments
- Search, filtering, sorting, and pagination on every list endpoint
- JWT authentication with ADMIN / STAFF / VIEWER roles
- Zod request validation with structured error responses
- Consistent `{ success, message, data, meta }` / `{ success, error }` response envelope
- Centralized error handling (Prisma, JWT, and validation errors mapped to correct HTTP codes)
- Rate limiting, Helmet security headers, CORS
- Analytics endpoints (overview, students, courses, enrollments)
- Health and version endpoints
- Swagger UI at `/api-docs`
- Dashboard UI at `/` and `/dashboard`: metric cards, student/course/enrollment management, analytics, interactive API Explorer, system health panel, developer console, dark/light theme, CSV export, toast notifications
- Jest + Supertest test suite
- Realistic seed data (30 students, 10 courses, 55+ enrollments, 3 demo users)

## Architecture

```
Routes → Middleware (auth/validation) → Controllers → Services → Prisma → SQLite
                                                            ↓
                                                     Structured logger
```

- **Routes** define endpoints and attach Swagger JSDoc.
- **Middleware** handles authentication, authorization, validation, and rate limiting.
- **Controllers** parse requests and shape responses.
- **Services** hold business logic and Prisma queries.
- **Prisma** manages the SQLite database (swap to Postgres by changing `DATABASE_URL` and the `provider` in `schema.prisma`).

## Technology Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js, Express.js |
| Database | SQLite (dev) / PostgreSQL-ready |
| ORM | Prisma |
| Validation | Zod |
| Auth | JWT + bcrypt |
| Security | Helmet, CORS, express-rate-limit |
| Docs | Swagger UI + swagger-jsdoc |
| Testing | Jest + Supertest |
| Frontend | HTML, CSS, vanilla JavaScript |

## Database Schema

- **Student** ⇄ **Course** — many-to-many via **Enrollment** (unique per student+course pair)
- **User** — ADMIN / STAFF / VIEWER roles for authentication

See `prisma/schema.prisma` for the full model definitions.

## API Endpoints

| Resource | Endpoints |
|---|---|
| Auth | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me` |
| Students | `GET/POST /api/students`, `GET/PUT/PATCH/DELETE /api/students/:id` |
| Courses | `GET/POST /api/courses`, `GET/PUT/PATCH/DELETE /api/courses/:id` |
| Enrollments | `GET/POST /api/enrollments`, `GET/PUT/PATCH/DELETE /api/enrollments/:id` |
| Analytics | `GET /api/analytics/overview`, `/students`, `/courses`, `/enrollments` |
| System | `GET /api/health`, `GET /api/version` |

Full request/response details: `docs/API.md` and `/api-docs` (Swagger UI).

## Installation

```bash
npm install
```

## Environment Setup

```bash
cp .env.example .env
# then edit .env — set a strong JWT_SECRET
```

## Database Setup

```bash
npm run prisma:generate
npm run prisma:migrate
```

## Seed Demo Data

```bash
npm run seed
```

## Running the Application

```bash
npm run dev     # development, with auto-reload
npm start       # production
```

- Dashboard: `http://localhost:5000/dashboard`
- Swagger docs: `http://localhost:5000/api-docs`
- Health check: `http://localhost:5000/api/health`

## Testing

```bash
npm test
```

## Demo Login Credentials (development only)

| Role | Email | Password |
|---|---|---|
| Admin | admin@studentsphere.local | Admin@12345 |
| Staff | staff@studentsphere.local | Staff@12345 |
| Viewer | viewer@studentsphere.local | Viewer@12345 |

**Do not use these credentials in production.**

## Screenshots

_Add dashboard, API Explorer, and Swagger screenshots here after running the app locally._

## Future Improvements

- Postgres deployment config + CI pipeline
- Refresh tokens and password reset flow
- Real-time dashboard updates via WebSockets
- Export enrollments/courses to CSV/PDF
- Audit log for record changes

## Author

**LOKESH B**
Built with precision by LOKESH B.
