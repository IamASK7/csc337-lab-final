import type { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import { API_BASE_URL } from '@/lib/api';
import type { Role } from '@/lib/types';

// Q2(b)1: Credentials provider that calls the API's login endpoint. The role goes into the
// JWT and the session. The API access token stays in the encrypted JWT cookie (server only),
// it is NOT copied into the session object the browser can read.
export const authOptions: NextAuthOptions = {
  session: { strategy: 'jwt', maxAge: 8 * 60 * 60 },
  pages: { signIn: '/login' },
  providers: [
    CredentialsProvider({
      name: 'CUI account',
      credentials: { username: { label: 'Username', type: 'text' }, password: { label: 'Password', type: 'password' } },
      async authorize(credentials) {
        if (!credentials?.username || !credentials?.password) return null;
        const res = await fetch(`${API_BASE_URL}/api/v1/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username: credentials.username, password: credentials.password }),
        });
        if (!res.ok) return null;                                    // wrong username or password
        const { accessToken, user } = await res.json();
        return { id: user.id, name: user.name, username: user.username, role: user.role as Role, accessToken };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) Object.assign(token, { id: user.id, username: user.username, role: user.role, accessToken: user.accessToken });
      return token;
    },
    async session({ session, token }) {
      session.user = { ...session.user, id: token.id, username: token.username, role: token.role };
      return session;
    },
  },
};
