'use client';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import BookingForm from './BookingForm';
import StatusBadge from './StatusBadge';
import type { Equipment, Loan, NewLoan } from '@/lib/types';

const KEY = ['loans', 'mine'] as const;

class HttpError extends Error { constructor(public status: number, message: string) { super(message); } }

async function call<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, { ...init, headers: { 'Content-Type': 'application/json' } });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new HttpError(res.status, body?.error?.message || `Request failed (${res.status})`);
  return body as T;
}

type Props = { resources: Pick<Equipment, 'id' | 'name' | 'availableUnits'>[]; defaultResourceId?: string };

export default function DashboardClient({ resources, defaultResourceId }: Props) {
  const qc = useQueryClient();
  const [formError, setFormError] = useState<string | null>(null);

  // Q2(a)1: the user's loans through TanStack Query, with loading and error states
  const loans = useQuery({ queryKey: KEY, queryFn: () => call<{ data: Loan[] }>('/api/bookings').then(r => r.data) });

  // Q2(a)2: optimistic create, rolled back on error
  const create = useMutation({
    mutationFn: (loan: NewLoan) => call<{ data: Loan }>('/api/bookings', { method: 'POST', body: JSON.stringify(loan) }).then(r => r.data),
    onMutate: async (loan) => {
      setFormError(null);
      await qc.cancelQueries({ queryKey: KEY });
      const previous = qc.getQueryData<Loan[]>(KEY);
      const name = resources.find(r => r.id === loan.resourceId)?.name ?? loan.resourceId;
      const temp: Loan = { ...loan, id: `temp-${Date.now()}`, resourceName: name, studentUsername: 'you', status: 'pending', createdAt: new Date().toISOString(), optimistic: true };
      qc.setQueryData<Loan[]>(KEY, old => [temp, ...(old ?? [])]);
      return { previous };
    },
    onError: (err, _loan, ctx) => {
      qc.setQueryData(KEY, ctx?.previous);                                    // roll back
      setFormError(err.message);                                              // Q2(a)3: the API's message (e.g. 409)
    },
    onSettled: () => qc.invalidateQueries({ queryKey: KEY }),
  });

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
      <BookingForm resources={resources} defaultResourceId={defaultResourceId} onSubmit={l => create.mutate(l)} serverError={formError} pending={create.isPending} />

      <section aria-labelledby="loans-heading">
        <h2 id="loans-heading" className="text-lg font-semibold text-slate-900">My loans</h2>
        {loans.isPending && (
          <div role="status" className="mt-3 space-y-2" aria-label="Loading loans">
            {[0, 1, 2].map(i => <div key={i} className="h-14 animate-pulse rounded-md bg-slate-200" />)}
          </div>
        )}
        {loans.isError && (
          <div role="alert" className="mt-3 rounded-md border border-red-300 bg-red-50 p-4 text-sm text-red-800">
            <p className="font-semibold">Could not load your loans.</p>
            <p>{loans.error.message}</p>
            <button onClick={() => loans.refetch()} className="mt-2 rounded border border-red-300 px-3 py-1 hover:bg-red-100">Try again</button>
          </div>
        )}
        {loans.isSuccess && loans.data.length === 0 && (
          <p className="mt-3 rounded-md border border-dashed border-slate-300 p-6 text-center text-sm text-slate-600">No loans yet. Use the form to borrow equipment.</p>
        )}
        {loans.isSuccess && loans.data.length > 0 && (
          <ul data-testid="loan-list" className="mt-3 divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
            {loans.data.map(l => (
              <li key={l.id} className={`flex flex-wrap items-center justify-between gap-2 px-4 py-3 ${l.optimistic ? 'opacity-60' : ''}`}>
                <div>
                  <p className="font-medium text-slate-900">{l.resourceName} <span className="text-slate-500">x {l.quantity}</span></p>
                  <p className="text-sm text-slate-600">{l.startDate} to {l.endDate}{l.optimistic ? ' · saving...' : ` · ${l.id}`}</p>
                </div>
                <StatusBadge status={l.status} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
