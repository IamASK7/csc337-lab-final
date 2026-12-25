import type { NextRequest } from 'next/server';
import { apiFetch, ApiError } from '@/lib/api';
import { getAccessToken, getSession } from '@/lib/session';
import type { Loan } from '@/lib/types';

// The browser never sees the API token: TanStack Query calls these handlers, they call the API.
const fail = (e: unknown) => e instanceof ApiError
  ? Response.json({ error: { status: e.status, code: e.code, message: e.message, details: e.details } }, { status: e.status })
  : Response.json({ error: { status: 500, code: 'INTERNAL_ERROR', message: 'Something went wrong' } }, { status: 500 });

async function student(req: NextRequest) {
  const session = await getSession();
  if (!session) throw new ApiError(401, 'UNAUTHORIZED', 'Log in first');
  if (session.user.role !== 'student') throw new ApiError(403, 'FORBIDDEN', 'Only students can borrow equipment');
  const token = await getAccessToken(req);
  if (!token) throw new ApiError(401, 'UNAUTHORIZED', 'Log in again');
  return token;
}

export async function GET(req: NextRequest) {
  try {
    const token = await student(req);
    return Response.json(await apiFetch<{ data: Loan[] }>('/api/v1/bookings/mine', { token, correlationId: req.headers.get('x-correlation-id'), cache: 'no-store' }));
  } catch (e) { return fail(e); }
}

export async function POST(req: NextRequest) {
  try {
    const token = await student(req);
    const body = await req.json().catch(() => ({}));
    const created = await apiFetch<{ data: Loan }>('/api/v1/bookings', { method: 'POST', body: JSON.stringify(body), token, correlationId: req.headers.get('x-correlation-id') });
    return Response.json(created, { status: 201 });
  } catch (e) { return fail(e); }
}
