import { headers } from 'next/headers';
import { API_BASE_URL } from '@/lib/api';
import { forRequest } from '@/lib/logger';

export const dynamic = 'force-dynamic';

// Q4.1: 200 when the API answers, 503 when it does not
export async function GET() {
  const log = forRequest((await headers()).get('x-correlation-id'));
  const started = Date.now();
  let api: 'up' | 'down' = 'down';
  try {
    const res = await fetch(`${API_BASE_URL}/health`, { cache: 'no-store', signal: AbortSignal.timeout(4000) });
    api = res.ok ? 'up' : 'down';
  } catch {
    api = 'down';
  }
  const healthy = api === 'up';
  const body = {
    status: healthy ? 'ok' : 'degraded',
    uptime: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
    dependencies: { api },
  };
  (healthy ? log.info.bind(log) : log.error.bind(log))({ api, latencyMs: Date.now() - started }, 'health check');
  return Response.json(body, { status: healthy ? 200 : 503, headers: { 'Cache-Control': 'no-store' } });
}
