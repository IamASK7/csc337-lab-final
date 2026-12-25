import type { NextRequest } from 'next/server';
import { apiFetch, ApiError } from '@/lib/api';
import { getAccessToken, getSession } from '@/lib/session';
import type { Loan } from '@/lib/types';

// Staff moves a loan forward. Role checked on the server again (Q2(b)3).
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return Response.json({ error: { status: 401, code: 'UNAUTHORIZED', message: 'Log in first' } }, { status: 401 });
  if (session.user.role !== 'staff') return Response.json({ error: { status: 403, code: 'FORBIDDEN', message: 'Staff only' } }, { status: 403 });
  const { id } = await params;
  try {
    const token = await getAccessToken(req);
    const body = await req.json().catch(() => ({}));
    return Response.json(await apiFetch<{ data: Loan }>(`/api/v1/bookings/${encodeURIComponent(id)}/status`, {
      method: 'PATCH', body: JSON.stringify({ status: body.status }), token: token ?? undefined, correlationId: req.headers.get('x-correlation-id'),
    }));
  } catch (e) {
    const err = e instanceof ApiError ? e : new ApiError(500, 'INTERNAL_ERROR', 'Something went wrong');
    return Response.json({ error: { status: err.status, code: err.code, message: err.message } }, { status: err.status });
  }
}
