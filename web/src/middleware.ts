import { NextResponse, type NextRequest } from 'next/server';
import { getToken } from 'next-auth/jwt';
import { forRequest } from '@/lib/logger';

// Runs on the Node.js runtime so pino can be used here.
export const config = {
  runtime: 'nodejs',
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:png|svg|jpg|ico)$).*)'],
};

const SAFE_ID = /^[A-Za-z0-9._-]{1,64}$/;

export async function middleware(req: NextRequest) {
  // Q4.2: reuse the caller's x-correlation-id, or create one
  const incoming = req.headers.get('x-correlation-id');
  const correlationId = incoming && SAFE_ID.test(incoming) ? incoming : `web-${crypto.randomUUID()}`;
  const log = forRequest(correlationId);
  const { pathname } = req.nextUrl;
  log.info({ method: req.method, path: pathname }, 'request received');

  // pass the id on to the page / route handler (request header) and back to the client (response header)
  const requestHeaders = new Headers(req.headers);
  requestHeaders.set('x-correlation-id', correlationId);
  const withId = (res: NextResponse) => { res.headers.set('x-correlation-id', correlationId); return res; };

  // Q2(b)2: /dashboard needs a login, /staff needs the staff role
  if (pathname.startsWith('/dashboard') || pathname.startsWith('/staff')) {
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    if (!token) {
      const login = new URL('/login', req.url);
      login.searchParams.set('callbackUrl', pathname);
      log.warn({ path: pathname }, 'not logged in, redirect to login');
      return withId(NextResponse.redirect(login));
    }
    if (pathname.startsWith('/staff') && token.role !== 'staff') {
      log.warn({ path: pathname, role: token.role }, 'staff only, access denied');
      return withId(NextResponse.redirect(new URL('/forbidden', req.url)));
    }
  }

  return withId(NextResponse.next({ request: { headers: requestHeaders } }));
}
