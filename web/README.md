# CUI Lab Loans: Next.js frontend (CSC337 Lab Final)

Asjad Saleh, FA23-BCS-020. Variant 0: lab equipment (A) and loans (B). 409 when not enough units are left.

Next.js 15 App Router, TypeScript, Tailwind CSS, NextAuth (Credentials), TanStack Query, pino, Jest + React Testing Library, Playwright.

## Run locally

```
# 1. API (in ../api)
cd ../api && npm install && npm start            # http://localhost:4000

# 2. Web app
cd ../web && npm install
cp .env.example .env.local                       # set NEXTAUTH_SECRET
npm run build && npm start                       # http://localhost:3000
```

Test users: `student1 / pass1234`, `staff1 / pass1234`.

## Environment variables

| Name | Where | Value |
|---|---|---|
| `API_BASE_URL` | Vercel project settings (not committed) | URL of the deployed API |
| `NEXTAUTH_SECRET` | Vercel project settings | long random string |
| `NEXTAUTH_URL` | Vercel project settings | the live site URL |

## Tests

```
npm test            # Jest + React Testing Library (component tests)
npm run test:e2e    # Playwright: log in as student1, create a loan, see it in the list
```

## Where each question is

| Question | Files |
|---|---|
| Q1 pages, layout, strategies | `src/app/**/page.tsx`, `src/app/layout.tsx`, `src/components/Nav.tsx`, `Footer.tsx`, `DECISIONS.md` |
| Q2(a) TanStack Query, optimistic update, 409 message | `src/components/DashboardClient.tsx`, `src/components/BookingForm.tsx`, `src/app/api/bookings/route.ts` |
| Q2(b) NextAuth, middleware, server role check | `src/auth.ts`, `src/middleware.ts`, `src/app/staff/page.tsx`, `src/app/api/staff/**` |
| Q3 tests | `src/components/__tests__/*`, `tests/e2e/loan.spec.ts`, `evidence/tests.png` |
| Q4 health, logging | `src/app/api/health/route.ts`, `src/lib/logger.ts`, `src/middleware.ts`, `evidence/logs.txt` |
