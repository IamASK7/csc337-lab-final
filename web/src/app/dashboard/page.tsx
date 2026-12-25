import Link from 'next/link';
import { redirect } from 'next/navigation';
import DashboardClient from '@/components/DashboardClient';
import { apiFetch } from '@/lib/api';
import { getSession } from '@/lib/session';
import type { Equipment, PageMeta } from '@/lib/types';

// Personal page: the shell is rendered per request (it needs the session); the loans list and the
// loan form are a Client Component using TanStack Query (see DECISIONS.md).
export const dynamic = 'force-dynamic';
export const metadata = { title: 'My loans' };

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ resource?: string }> }) {
  const session = await getSession();
  if (!session) redirect('/login?callbackUrl=/dashboard');          // middleware already does this; belt and braces
  const { resource } = await searchParams;

  if (session.user.role !== 'student') {
    return (
      <section>
        <h1 className="text-2xl font-bold text-slate-900">My loans</h1>
        <p className="mt-3 text-slate-700">Loans are requested by students. As staff, manage every loan on the <Link href="/staff" className="underline">staff desk</Link>.</p>
      </section>
    );
  }

  const { data: resources } = await apiFetch<{ data: Equipment[]; meta: PageMeta }>('/api/v1/resources?limit=50', { cache: 'no-store' });
  return (
    <section>
      <h1 className="text-2xl font-bold text-slate-900">My loans</h1>
      <p className="mt-1 mb-6 text-slate-600">Logged in as {session.user.name} ({session.user.username}).</p>
      <DashboardClient resources={resources.map(({ id, name, availableUnits }) => ({ id, name, availableUnits }))} defaultResourceId={resource} />
    </section>
  );
}
