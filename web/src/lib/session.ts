import 'server-only';
import { cookies, headers } from 'next/headers';
import { getServerSession } from 'next-auth';
import { getToken } from 'next-auth/jwt';
import type { NextRequest } from 'next/server';
import { authOptions } from '@/auth';

// The session (role, name) for Server Components and Route Handlers.
export const getSession = () => getServerSession(authOptions);

// The API access token, read from the encrypted NextAuth cookie on the server.
export async function getAccessToken(req?: NextRequest) {
  const source = req ?? ({ headers: Object.fromEntries((await headers()).entries()), cookies: Object.fromEntries((await cookies()).getAll().map(c => [c.name, c.value])) } as unknown as NextRequest);
  const token = await getToken({ req: source, secret: process.env.NEXTAUTH_SECRET });
  return token?.accessToken ?? null;
}

export async function correlationId() {
  return (await headers()).get('x-correlation-id');
}
