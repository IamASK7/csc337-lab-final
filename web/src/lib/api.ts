import 'server-only';
import { forRequest } from './logger';

// Server-side client for the CRS loans API. The base URL comes from the environment
// (Vercel project settings in production), never from the code.
export const API_BASE_URL = (process.env.API_BASE_URL || 'http://localhost:4000').replace(/\/$/, '');

export class ApiError extends Error {
  constructor(public status: number, public code: string, message: string, public details: unknown[] = []) {
    super(message);
  }
}

type Options = RequestInit & { token?: string; correlationId?: string | null; next?: { revalidate?: number | false } };

export async function apiFetch<T>(path: string, { token, correlationId, headers, ...init }: Options = {}): Promise<T> {
  const log = forRequest(correlationId);
  const started = Date.now();
  let res: Response;
  try {
    res = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(correlationId ? { 'x-correlation-id': correlationId } : {}),
        ...headers,
      },
    });
  } catch (err) {
    log.error({ path, err: (err as Error).message }, 'api unreachable');
    throw new ApiError(503, 'API_UNREACHABLE', 'The booking API is not reachable right now. Try again in a moment.');
  }
  log.info({ method: init.method || 'GET', path, status: res.status, ms: Date.now() - started }, 'api call');
  if (res.status === 204) return undefined as T;
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    const e = body?.error ?? {};
    throw new ApiError(res.status, e.code || 'API_ERROR', e.message || `API returned ${res.status}`, e.details || []);
  }
  return body as T;
}
