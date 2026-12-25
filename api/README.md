# CRS loans API (Variant 0)

Asjad Saleh, FA23-BCS-020. Express 5. Lab equipment (A) and loans (B).

| Method | URI | Who | Notes |
|---|---|---|---|
| POST | /api/v1/auth/login | anyone | `{ username, password }` returns `{ accessToken, user }` (role student or staff) |
| GET | /api/v1/resources?page=&limit=&q= | public | `{ data, meta: { page, limit, total, totalPages } }` |
| GET | /api/v1/resources/:id | public | 404 if not found |
| POST | /api/v1/bookings | student | `{ resourceId, quantity, startDate, endDate }`: 201, 409 not enough units left, 422 invalid |
| GET | /api/v1/bookings/mine | student | own loans |
| GET | /api/v1/bookings | staff | all loans |
| PATCH | /api/v1/bookings/:id/status | staff | forward only: pending to confirmed to completed, or cancelled |
| GET | /health | public | `{ status, uptime, timestamp }` |

Run: `npm install && npm start` (port 4000). Env: `JWT_SECRET`. Optional `KV_REST_API_URL` and `KV_REST_API_TOKEN` (Upstash Redis) to keep data across serverless instances; without them data is kept in memory.

Test users: `student1 / pass1234`, `student2 / pass1234`, `staff1 / pass1234`.
