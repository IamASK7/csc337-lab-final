import Link from 'next/link';
import ResourceCard from '@/components/ResourceCard';
import { apiFetch } from '@/lib/api';
import { correlationId } from '@/lib/session';
import type { Equipment, PageMeta } from '@/lib/types';

// SSR: depends on ?q and ?page, and availability changes with every loan, so render per request, not cached
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Lab equipment' };

export default async function ResourcesPage({ searchParams }: { searchParams: Promise<{ q?: string; page?: string }> }) {
  const { q = '', page = '1' } = await searchParams;
  const params = new URLSearchParams({ page, limit: '6', ...(q ? { q } : {}) });
  const { data, meta } = await apiFetch<{ data: Equipment[]; meta: PageMeta }>(`/api/v1/resources?${params}`, { cache: 'no-store', correlationId: await correlationId() });
  const link = (p: number) => `/resources?${new URLSearchParams({ ...(q ? { q } : {}), page: String(p) })}`;

  return (
    <section>
      <h1 className="text-2xl font-bold text-slate-900">Lab equipment</h1>
      <form action="/resources" role="search" className="mt-4 flex gap-2">
        <label htmlFor="q" className="sr-only">Search equipment</label>
        <input id="q" name="q" defaultValue={q} placeholder="Search by name, category or room" className="w-full max-w-md rounded-md border border-slate-300 bg-white px-3 py-2 text-sm" />
        <button className="rounded-md bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800">Search</button>
        {q && <Link href="/resources" className="self-center text-sm text-slate-600 underline">Clear</Link>}
      </form>
      <p className="mt-3 text-sm text-slate-600">{meta.total} item{meta.total === 1 ? '' : 's'}{q ? ` for "${q}"` : ''}</p>
      {data.length === 0
        ? <p className="mt-6 rounded-md border border-dashed border-slate-300 p-8 text-center text-slate-600">No equipment matches your search.</p>
        : <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{data.map(r => <ResourceCard key={r.id} resource={r} />)}</div>}
      <nav aria-label="Pagination" className="mt-6 flex items-center gap-3 text-sm">
        {meta.page > 1 ? <Link href={link(meta.page - 1)} className="rounded border border-slate-300 bg-white px-3 py-1.5 hover:bg-slate-50">Previous</Link> : <span className="rounded border border-slate-200 px-3 py-1.5 text-slate-400">Previous</span>}
        <span>Page {meta.page} of {meta.totalPages}</span>
        {meta.page < meta.totalPages ? <Link href={link(meta.page + 1)} className="rounded border border-slate-300 bg-white px-3 py-1.5 hover:bg-slate-50">Next</Link> : <span className="rounded border border-slate-200 px-3 py-1.5 text-slate-400">Next</span>}
      </nav>
    </section>
  );
}
