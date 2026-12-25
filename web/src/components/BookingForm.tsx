'use client';
import { useState } from 'react';
import type { Equipment, NewLoan } from '@/lib/types';

type Props = {
  resources: Pick<Equipment, 'id' | 'name' | 'availableUnits'>[];
  onSubmit: (loan: NewLoan) => void;
  defaultResourceId?: string;
  serverError?: string | null;          // e.g. the 409 message from the API
  pending?: boolean;
};

const today = () => new Date().toISOString().slice(0, 10);

export function validate(v: { resourceId: string; quantity: string; startDate: string; endDate: string }) {
  const errors: Record<string, string> = {};
  if (!v.resourceId) errors.resourceId = 'Choose the equipment you want to borrow.';
  const q = Number(v.quantity);
  if (!v.quantity) errors.quantity = 'Enter how many units you need.';
  else if (!Number.isInteger(q) || q < 1 || q > 10) errors.quantity = 'Quantity must be a whole number from 1 to 10.';
  if (!v.startDate) errors.startDate = 'Choose a start date.';
  if (!v.endDate) errors.endDate = 'Choose a return date.';
  else if (v.startDate && v.endDate < v.startDate) errors.endDate = 'Return date must be on or after the start date.';
  return errors;
}

export default function BookingForm({ resources, onSubmit, defaultResourceId = '', serverError, pending }: Props) {
  const [values, setValues] = useState({ resourceId: defaultResourceId, quantity: '1', startDate: '', endDate: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const set = (k: keyof typeof values) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setValues(v => ({ ...v, [k]: e.target.value }));

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length) return;
    onSubmit({ resourceId: values.resourceId, quantity: Number(values.quantity), startDate: values.startDate, endDate: values.endDate });
  }

  const field = 'mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/30';
  const err = (k: string) => errors[k] && <p id={`${k}-error`} className="mt-1 text-sm text-red-700">{errors[k]}</p>;

  return (
    <form onSubmit={submit} noValidate aria-label="Borrow equipment" className="space-y-4 rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-lg font-semibold text-slate-900">Borrow equipment</h2>
      <div>
        <label htmlFor="resourceId" className="text-sm font-medium text-slate-800">Equipment</label>
        <select id="resourceId" value={values.resourceId} onChange={set('resourceId')} aria-invalid={!!errors.resourceId} aria-describedby="resourceId-error" className={field}>
          <option value="">Select equipment...</option>
          {resources.map(r => <option key={r.id} value={r.id}>{r.name} ({r.availableUnits} left)</option>)}
        </select>
        {err('resourceId')}
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="quantity" className="text-sm font-medium text-slate-800">Quantity</label>
          <input id="quantity" type="number" min={1} max={10} value={values.quantity} onChange={set('quantity')} aria-invalid={!!errors.quantity} aria-describedby="quantity-error" className={field} />
          {err('quantity')}
        </div>
        <div>
          <label htmlFor="startDate" className="text-sm font-medium text-slate-800">Start date</label>
          <input id="startDate" type="date" min={today()} value={values.startDate} onChange={set('startDate')} aria-invalid={!!errors.startDate} aria-describedby="startDate-error" className={field} />
          {err('startDate')}
        </div>
        <div>
          <label htmlFor="endDate" className="text-sm font-medium text-slate-800">Return date</label>
          <input id="endDate" type="date" min={values.startDate || today()} value={values.endDate} onChange={set('endDate')} aria-invalid={!!errors.endDate} aria-describedby="endDate-error" className={field} />
          {err('endDate')}
        </div>
      </div>
      {serverError && (
        <div role="alert" className="rounded-md border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">
          <p className="font-semibold">Could not create the loan</p>
          <p className="mt-0.5">{serverError}</p>
        </div>
      )}
      <button type="submit" disabled={pending} className="rounded-md bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800 disabled:opacity-60">
        {pending ? 'Sending...' : 'Request loan'}
      </button>
    </form>
  );
}
