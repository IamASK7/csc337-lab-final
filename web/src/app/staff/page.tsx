import { redirect } from 'next/navigation';
import StaffActions from '@/components/StaffActions';
import StatusBadge from '@/components/StatusBadge';
import { apiFetch } from '@/lib/api';
import { correlationId, getAccessToken, getSession } from '@/lib/session';
import type { Loan } from '@/lib/types';

// SSR, staff only. Q2(b)3: the role is checked again here on the server, not only in middleware.
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Staff desk' };

export default async function StaffPage() {
  const session = await getSession();
  if (!session) redirect('/login?callbackUrl=/staff');
  if (session.user.role !== 'staff') redirect('/forbidden');

  const token = await getAccessToken();
  const { data: loans } = await apiFetch<{ data: Loan[] }>('/api/v1/bookings', { token: token ?? undefined, cache: 'no-store', correlationId: await correlationId() });

  return (
    <section>
      <h1 className="text-2xl font-bold text-slate-900">Staff desk: all loans</h1>
      <p className="mt-1 text-slate-600">Loans move forward only: pending, confirmed, completed (returned), or cancelled.</p>
      {loans.length === 0
        ? <p className="mt-6 rounded-md border border-dashed border-slate-300 p-8 text-center text-slate-600">No loans yet.</p>
        : (
          <div className="mt-6 overflow-x-auto rounded-lg border border-slate-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-600"><tr><th className="px-4 py-2">Loan</th><th className="px-4 py-2">Student</th><th className="px-4 py-2">Equipment</th><th className="px-4 py-2">Dates</th><th className="px-4 py-2">Status</th><th className="px-4 py-2">Actions</th></tr></thead>
              <tbody className="divide-y divide-slate-200">
                {loans.map(l => (
                  <tr key={l.id}>
                    <td className="px-4 py-2 font-mono text-xs">{l.id}</td>
                    <td className="px-4 py-2">{l.studentUsername}</td>
                    <td className="px-4 py-2">{l.resourceName} x {l.quantity}</td>
                    <td className="px-4 py-2 whitespace-nowrap">{l.startDate} to {l.endDate}</td>
                    <td className="px-4 py-2"><StatusBadge status={l.status} /></td>
                    <td className="px-4 py-2"><StaffActions id={l.id} status={l.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
    </section>
  );
}
