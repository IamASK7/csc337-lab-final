import type { NextRequest } from 'next/server';
import { apiFetch, ApiError } from '@/lib/api';
import { getAccessToken, getSession } from '@/lib/session';
import type { Loan } from '@/lib/types';

// Q2(b)3: staff data. The role is checked again HERE, on the server, not only in middleware
// (middleware can be misconfigured or skipped by a matcher change; this handler cannot).
export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session) return Response.json({ error: { status: 401, code: 'UNAUTHORIZED', message: 'Log in first' } }, { status: 401 });
  if (session.user.role !== 'staff') return Response.json({ error: { status: 403, code: 'FORBIDDEN', message: 'Staff only' } }, { status: 403 });
  try {
    const token = await getAccessToken(req);
    return Response.json(await apiFetch<{ data: Loan[] }>('/api/v1/bookings', { token: token ?? undefined, correlationId: req.headers.get('x-correlation-id'), cache: 'no-store' }));
  } catch (e) {
    const err = e instanceof ApiError ? e : new ApiError(500, 'INTERNAL_ERROR', 'Something went wrong');
    return Response.json({ error: { status: err.status, code: err.code, message: err.message } }, { status: err.status });
  }
}
