# StudentSphere API — API Reference
LOKESH B — "Smart Student Records. Powerful Academic Management."

Base URL (local): `http://localhost:5000`
Interactive docs: `/api-docs` (Swagger UI)

## Response Envelope

Success:
```json
{ "success": true, "message": "…", "data": {}, "meta": {} }
```

Error:
```json
{ "success": false, "message": "…", "error": { "code": "…", "details": [] } }
```

## Authentication

All write endpoints (POST/PUT/PATCH/DELETE) require a bearer token:
```
Authorization: Bearer <token>
```

### POST /api/auth/register
Body: `{ name, email, password, role? }` → 201, returns `{ token, user }`

### POST /api/auth/login
Body: `{ email, password }` → 200, returns `{ token, user }`

### GET /api/auth/me
Requires auth. Returns the current user.

## Students

### GET /api/students
Query params: `search, department, year, status, sortBy, order, page, limit`

### GET /api/students/:id
### POST /api/students — ADMIN, STAFF
### PUT /api/students/:id — ADMIN, STAFF
### PATCH /api/students/:id — ADMIN, STAFF
### DELETE /api/students/:id — ADMIN

## Courses

### GET /api/courses
Query params: `search, department, sortBy, order, page, limit`

### GET /api/courses/:id
### POST /api/courses — ADMIN, STAFF
### PUT /api/courses/:id — ADMIN, STAFF
### PATCH /api/courses/:id — ADMIN, STAFF
### DELETE /api/courses/:id — ADMIN

## Enrollments

### GET /api/enrollments
Query params: `studentId, courseId, status, sortBy, order, page, limit`

### GET /api/enrollments/:id
### POST /api/enrollments — ADMIN, STAFF
Body: `{ studentId, courseId, attendance?, grade?, status? }`
Rejects duplicate student+course pairs (409 `DUPLICATE_ENROLLMENT`) and enrollments beyond course capacity (409 `COURSE_FULL`).

### PUT/PATCH /api/enrollments/:id — ADMIN, STAFF
### DELETE /api/enrollments/:id — ADMIN, STAFF

## Analytics (ADMIN, STAFF only)

- `GET /api/analytics/overview`
- `GET /api/analytics/students`
- `GET /api/analytics/courses`
- `GET /api/analytics/enrollments`

## System

- `GET /api/health` — status, database connectivity, uptime, environment, version
- `GET /api/version` — API name, version, author

## Status Codes

`200, 201, 204, 400, 401, 403, 404, 409, 422, 429, 500` — see README for the full mapping and error codes (`VALIDATION_ERROR`, `DUPLICATE_RECORD`, `RECORD_NOT_FOUND`, `MISSING_TOKEN`, `INVALID_TOKEN`, `TOKEN_EXPIRED`, `FORBIDDEN`, `RATE_LIMIT_EXCEEDED`, etc).
