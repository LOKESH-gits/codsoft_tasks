# LOKESH B — Nexus Contact Manager

**"Connect. Organize. Secure."**

A secure, production-style REST API and dashboard for managing personal and professional contacts. Built with Node.js, Express, MongoDB, and vanilla JS — no frameworks required to run the demo.

`LB` • LOKESH B

---

## Overview

Nexus Contact Manager lets an authenticated user create, organize, search, filter, sort, favorite, and archive their own contacts through a documented REST API, with a polished glassmorphism-styled dashboard to demonstrate it end to end. Every contact belongs to exactly one user; there is no cross-user visibility.

## Features

- JWT authentication (register, login, `/auth/me`, logout)
- Full contact CRUD (`POST`, `GET`, `PUT`, `PATCH`, `DELETE`)
- Case-insensitive search across name, email, phone, and company
- Filtering by category, favorite, archived, company, city, and tags
- Whitelisted sorting (`firstName`, `lastName`, `company`, `createdAt`, `updatedAt`)
- Pagination with full metadata (`page`, `limit`, `totalItems`, `totalPages`, `hasNextPage`, `hasPreviousPage`)
- Per-user duplicate prevention on email/phone (`409 Conflict`)
- Field-level validation errors (`422 Unprocessable Entity`)
- Centralized, consistent error handling and response format
- Soft delete, favorites, and an archive/restore workflow
- Dashboard statistics endpoint (totals by category, favorites, archived, monthly additions)
- Swagger / OpenAPI documentation at `/api-docs`
- Security: Helmet, CORS, rate limiting, bcrypt hashing, MongoDB sanitization, body size limits
- Jest + Supertest test suite running against an in-memory MongoDB instance
- Seed script with realistic fictional demo data
- Responsive dashboard with light/dark mode (persisted in `localStorage`)

## Technology Stack

| Layer          | Technology                                   |
|----------------|-----------------------------------------------|
| Backend        | Node.js, Express.js                           |
| Database       | MongoDB, Mongoose                             |
| Auth           | JWT, bcryptjs                                 |
| Validation     | express-validator                             |
| Docs           | swagger-jsdoc, swagger-ui-express             |
| Security       | Helmet, CORS, express-rate-limit, express-mongo-sanitize |
| Testing        | Jest, Supertest, mongodb-memory-server        |
| Frontend demo  | HTML, CSS, vanilla JavaScript                 |

## Architecture

```
Browser (public/) ── fetch() ──▶ Express app (server/app.js)
                                     │
                     ┌───────────────┼────────────────┐
                     ▼               ▼                ▼
                authRoutes     contactRoutes    dashboardRoutes
                     │               │                │
                authController contactController dashboardController
                     │               │                │
                     └───────────────┴────────────────┘
                                     ▼
                              Mongoose models
                                     ▼
                                 MongoDB
```

Requests pass through Helmet, CORS, JSON body parsing, Mongo-sanitize, and a rate limiter before reaching any route. Protected routes run through the `protect()` middleware, which verifies the JWT and attaches `req.user`. All controller errors flow into a single centralized error handler that returns the standard response shape and never leaks stack traces in production.

## Folder Structure

```
lokesh-nexus-contact-manager/
├── server/
│   ├── config/          database.js, swagger.js
│   ├── controllers/     authController.js, contactController.js, dashboardController.js
│   ├── middleware/      authMiddleware.js, errorMiddleware.js, rateLimiter.js, validationMiddleware.js
│   ├── models/          User.js, Contact.js
│   ├── routes/          authRoutes.js, contactRoutes.js, dashboardRoutes.js
│   ├── validators/      authValidator.js, contactValidator.js
│   ├── utils/           generateToken.js, apiResponse.js, logger.js
│   ├── app.js
│   └── server.js
├── public/
│   ├── index.html, register.html, dashboard.html, contacts.html,
│   │   favorites.html, archived.html, categories.html, settings.html
│   ├── css/  style.css, responsive.css
│   └── js/   api.js, auth.js, dashboard.js, contacts.js
├── tests/    auth.test.js, contacts.test.js, setup.js
├── scripts/  seed.js
├── .env.example
├── .gitignore
├── jest.config.js
├── package.json
├── README.md
├── LICENSE
└── docker-compose.yml
```

## Database Design

**User**: `_id, name, email (unique), password (hashed, never returned), avatar, role, createdAt, updatedAt`

**Contact**: `_id, userId, firstName, lastName, email, phone, alternatePhone, address, city, state, country, postalCode, company, jobTitle, website, notes, category, tags[], favorite, archived, createdAt, updatedAt, deletedAt`

Categories: `Personal, Professional, Family, Friends, Client, Business, Other`

Indexes: compound `(userId, email)` and `(userId, phone)` partial-unique indexes scope duplicate prevention to each user; `(userId, deletedAt, archived)`, `(userId, category)`, and `(userId, favorite)` speed up common list queries; a text index on `firstName, lastName, email, company` backs search.

## Authentication Flow

1. `POST /api/auth/register` — creates a user with a bcrypt-hashed password, returns the user (without the password) and a signed JWT.
2. `POST /api/auth/login` — verifies credentials, returns a fresh JWT.
3. The client stores the JWT and sends it as `Authorization: Bearer <token>` on every subsequent request.
4. `protect()` middleware verifies the token, loads the user, and attaches it to `req.user`; contact routes then always scope queries to `req.user._id`.
5. `POST /api/auth/logout` confirms logout for the client; since JWTs are stateless, the token is simply discarded client-side.

## Installation

```bash
git clone <your-repo-url>
cd lokesh-nexus-contact-manager
npm install
cp .env.example .env
```

Edit `.env` and set a strong `JWT_SECRET` and your `MONGODB_URI`.

## MongoDB Setup

**Option A — Docker (recommended):**

```bash
docker compose up -d
```

**Option B — local MongoDB install:** point `MONGODB_URI` in `.env` at your local instance (default: `mongodb://localhost:27017/lokesh_nexus_contacts`).

## Running the Application

```bash
npm run dev     # development, with nodemon
npm start       # production
```

The API listens on `http://localhost:5000` by default. The frontend demo is served from the same origin at `http://localhost:5000/`.

## Seeding Demo Data

```bash
npm run seed
```

Creates a demo account (`demo@lokeshb.dev` / `DemoPass123`) and a dozen fictional contacts spanning every category, so the dashboard has real-looking data immediately.

## Testing

```bash
npm test
```

Runs the Jest + Supertest suite against an in-memory MongoDB instance (via `mongodb-memory-server`), covering registration, login, invalid credentials, unauthorized access, contact CRUD, search, pagination, sorting, duplicate prevention, and validation failures.

## Swagger Documentation

Once the server is running, open:

```
http://localhost:5000/api-docs
```

The Swagger UI documents every endpoint with request/response schemas and lets you authenticate with a bearer token to try requests directly from the browser.

## Example API Requests

```bash
# Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Lokesh B","email":"lokesh@example.com","password":"SecurePass123"}'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"lokesh@example.com","password":"SecurePass123"}'

# Create a contact (replace TOKEN)
curl -X POST http://localhost:5000/api/contacts \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TOKEN" \
  -d '{"firstName":"Aditi","lastName":"Sharma","email":"aditi@example.com","category":"Professional"}'

# List contacts, page 1, sorted by name
curl "http://localhost:5000/api/contacts?page=1&limit=10&sortBy=firstName&order=asc" \
  -H "Authorization: Bearer TOKEN"

# Search
curl "http://localhost:5000/api/contacts/search?q=aditi" \
  -H "Authorization: Bearer TOKEN"
```

## API Endpoint Table

**Auth**

| Method | Endpoint             | Access  |
|--------|-----------------------|---------|
| POST   | `/api/auth/register`  | Public  |
| POST   | `/api/auth/login`     | Public  |
| GET    | `/api/auth/me`        | Private |
| POST   | `/api/auth/logout`    | Private |

**Contacts**

| Method | Endpoint                        | Access  |
|--------|----------------------------------|---------|
| POST   | `/api/contacts`                  | Private |
| GET    | `/api/contacts`                  | Private |
| GET    | `/api/contacts/search`           | Private |
| GET    | `/api/contacts/:id`              | Private |
| PUT    | `/api/contacts/:id`              | Private |
| PATCH  | `/api/contacts/:id`              | Private |
| DELETE | `/api/contacts/:id`              | Private |
| PATCH  | `/api/contacts/:id/favorite`     | Private |
| PATCH  | `/api/contacts/:id/archive`      | Private |
| PATCH  | `/api/contacts/:id/restore`      | Private |

**Dashboard**

| Method | Endpoint                  | Access  |
|--------|----------------------------|---------|
| GET    | `/api/dashboard/stats`     | Private |

**Documentation & Health**

| Method | Endpoint      | Access |
|--------|---------------|--------|
| GET    | `/api-docs`   | Public |
| GET    | `/api/health` | Public |

## Security

- Passwords hashed with bcrypt (12 salt rounds), never returned in any response
- JWTs signed with a configurable secret and expiry
- Helmet sets secure HTTP headers; CORS restricted to configured origins
- Rate limiting on all `/api` routes, with a stricter limit on auth endpoints
- `express-mongo-sanitize` strips `$`/`.` operators from user input to prevent NoSQL injection
- Request body size capped at 10kb
- All secrets read from environment variables — nothing hardcoded; `.env` is git-ignored
- Every contact query is scoped to `req.user._id`, so one user can never read or modify another user's data

## Future Improvements

- Refresh tokens and token revocation
- Contact avatar image uploads
- Bulk import/export (CSV/vCard)
- Team/shared contact spaces with role-based permissions
- Activity/audit log per contact

---

Built with precision by **LOKESH B**.
