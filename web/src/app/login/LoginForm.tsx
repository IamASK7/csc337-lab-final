'use client';
import { signIn } from 'next-auth/react';
import { useSearchParams } from 'next/navigation';
import { useState } from 'react';

// only same-site paths, never an external URL from the query string (open redirect)
const safeCallback = (url: string | null) => (url && url.startsWith('/') && !url.startsWith('//') ? url : '/dashboard');

export default function LoginForm() {
  const params = useSearchParams();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const username = String(form.get('username') || '').trim();
    const password = String(form.get('password') || '');
    if (!username || !password) { setError('Enter your username and password.'); return; }
    setBusy(true); setError(null);
    const res = await signIn('credentials', { username, password, redirect: false });
    setBusy(false);
    if (!res || res.error) { setError('Wrong username or password.'); return; }
    // full navigation, so no page prefetched while logged out (a cached redirect to /login) is reused
    window.location.assign(safeCallback(params.get('callbackUrl')));
  }

  const field = 'mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm';
  return (
    <form onSubmit={submit} noValidate className="space-y-4 rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
      <div><label htmlFor="username" className="text-sm font-medium">Username</label><input id="username" name="username" autoComplete="username" className={field} /></div>
      <div><label htmlFor="password" className="text-sm font-medium">Password</label><input id="password" name="password" type="password" autoComplete="current-password" className={field} /></div>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      <button type="submit" disabled={busy} className="w-full rounded-md bg-emerald-700 px-4 py-2 font-medium text-white hover:bg-emerald-800 disabled:opacity-60">{busy ? 'Logging in...' : 'Log in'}</button>
    </form>
  );
}
