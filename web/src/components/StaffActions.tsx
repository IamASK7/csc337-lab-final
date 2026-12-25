'use client';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import type { LoanStatus } from '@/lib/types';

const NEXT: Record<LoanStatus, { status: LoanStatus; label: string }[]> = {
  pending: [{ status: 'confirmed', label: 'Confirm' }, { status: 'cancelled', label: 'Cancel' }],
  confirmed: [{ status: 'completed', label: 'Mark returned' }, { status: 'cancelled', label: 'Cancel' }],
  completed: [],
  cancelled: [],
};

export default function StaffActions({ id, status }: { id: string; status: LoanStatus }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [busy, start] = useTransition();
  const move = (to: LoanStatus) => start(async () => {
    setError(null);
    const res = await fetch(`/api/staff/bookings/${id}/status`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: to }) });
    if (!res.ok) { setError((await res.json().catch(() => ({})))?.error?.message ?? 'Failed'); return; }
    router.refresh();
  });
  if (!NEXT[status].length) return <span className="text-xs text-slate-400">no actions</span>;
  return (
    <div className="flex flex-wrap items-center gap-2">
      {NEXT[status].map(a => (
        <button key={a.status} disabled={busy} onClick={() => move(a.status)} className="rounded border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium hover:bg-slate-50 disabled:opacity-50">{a.label}</button>
      ))}
      {error && <span role="alert" className="text-xs text-red-700">{error}</span>}
    </div>
  );
}
