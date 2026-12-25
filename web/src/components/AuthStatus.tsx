'use client';
import Link from 'next/link';
import { signOut, useSession } from 'next-auth/react';

// Client Component: reads the session in the browser, so the shared layout stays static
export default function AuthStatus() {
  const { data, status } = useSession();
  if (status === 'loading') return <span className="text-sm text-slate-400">...</span>;
  if (!data) return <Link href="/login" className="rounded-md bg-emerald-700 px-3 py-1.5 text-sm font-medium text-white hover:bg-emerald-800">Log in</Link>;
  return (
    <div className="flex items-center gap-3 text-sm">
      <span className="text-slate-600">{data.user.name} <span className="rounded bg-slate-100 px-1.5 py-0.5 text-xs uppercase text-slate-600">{data.user.role}</span></span>
      <button onClick={() => signOut({ callbackUrl: '/' })} className="rounded-md border border-slate-300 px-3 py-1.5 hover:bg-slate-50">Log out</button>
    </div>
  );
}
