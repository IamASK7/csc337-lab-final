# CSC337 Lab Final: CUI Lab Loans

Asjad Saleh, FA23-BCS-020. Variant 0 (FA23-BCS-020: last digit 0, 0 mod 4 = 0): A = lab equipment, B = loan, 409 when not enough units are left.

| Folder | What |
|---|---|
| `web/` | Next.js 15 frontend (the exam): App Router, TypeScript, Tailwind, NextAuth, TanStack Query, pino, Jest, Playwright. See `web/README.md` and `web/DECISIONS.md`. |
| `api/` | The booking API it calls (Express), matching the contract in the exam paper. See `api/README.md`. |

## Live

| What | URL |
|---|---|
| Website (Next.js, Vercel) | https://fa23-bcs-020-lab-loans.vercel.app |
| Health check | https://fa23-bcs-020-lab-loans.vercel.app/api/health |
| API (Express, Vercel) | https://csc337-lab-final-api.vercel.app |

Test users: `student1 / pass1234`, `staff1 / pass1234`.

Environment variables are set in the Vercel project settings, not in the code: `API_BASE_URL`, `NEXTAUTH_URL`, `NEXTAUTH_SECRET` (web) and optionally `JWT_SECRET` (API).

Evidence: `web/evidence/tests.png` (npm test), `web/evidence/logs.txt` (correlation id log lines).
