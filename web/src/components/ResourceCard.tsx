import Link from 'next/link';
import type { Equipment } from '@/lib/types';

export function availabilityText(r: Pick<Equipment, 'availableUnits' | 'totalUnits'>) {
  if (r.availableUnits === 0) return 'Out of stock';
  return `${r.availableUnits} of ${r.totalUnits} unit${r.totalUnits === 1 ? '' : 's'} available`;
}

export default function ResourceCard({ resource }: { resource: Equipment }) {
  const out = resource.availableUnits === 0;
  return (
    <article className="flex flex-col rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{resource.category}</p>
      <h2 className="mt-1 text-lg font-semibold text-slate-900">
        <Link href={`/resources/${resource.id}`} className="hover:text-emerald-700">{resource.name}</Link>
      </h2>
      <p className="mt-1 text-sm text-slate-600">{resource.location}</p>
      <p data-testid="availability" className={`mt-3 inline-flex w-fit rounded-full px-2.5 py-0.5 text-sm font-medium ${out ? 'bg-red-50 text-red-700' : 'bg-emerald-50 text-emerald-800'}`}>
        {availabilityText(resource)}
      </p>
    </article>
  );
}
