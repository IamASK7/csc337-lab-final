import Link from 'next/link';
import { notFound } from 'next/navigation';
import { apiFetch, ApiError } from '@/lib/api';
import { availabilityText } from '@/components/ResourceCard';
import type { Equipment, PageMeta } from '@/lib/types';

// ISR: pre-built at build time, regenerated in the background at most every 60 seconds
export const revalidate = 60;
export const dynamicParams = true;                     // ids added later are rendered on first visit

export async function generateStaticParams() {
  try {
    const { data } = await apiFetch<{ data: Equipment[]; meta: PageMeta }>('/api/v1/resources?limit=50');
    return data.map(r => ({ id: r.id }));
  } catch {
    return [];                                         // API down at build time: pages are built on first visit instead
  }
}

async function load(id: string) {
  try {
    return (await apiFetch<{ data: Equipment }>(`/api/v1/resources/${encodeURIComponent(id)}`, { next: { revalidate: 60 } })).data;
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) notFound();
    throw e;
  }
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try { return { title: (await load(id)).name }; } catch { return { title: 'Equipment' }; }
}

export default async function ResourceDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const r = await load(id);
  const out = r.availableUnits === 0;
  return (
    <article className="max-w-2xl">
      <Link href="/resources" className="text-sm text-slate-600 underline">Back to equipment</Link>
      <p className="mt-4 text-xs font-medium uppercase tracking-wide text-slate-500">{r.category}</p>
      <h1 className="text-3xl font-bold text-slate-900">{r.name}</h1>
      <p className="mt-3 text-slate-700">{r.description}</p>
      <dl className="mt-6 grid grid-cols-2 gap-4 rounded-lg border border-slate-200 bg-white p-4 text-sm">
        <div><dt className="text-slate-500">Location</dt><dd className="font-medium">{r.location}</dd></div>
        <div><dt className="text-slate-500">Availability</dt><dd className={`font-medium ${out ? 'text-red-700' : 'text-emerald-800'}`}>{availabilityText(r)}</dd></div>
        <div><dt className="text-slate-500">Equipment id</dt><dd className="font-mono">{r.id}</dd></div>
        <div><dt className="text-slate-500">Loan length</dt><dd className="font-medium">Up to 14 days</dd></div>
      </dl>
      <p className="mt-2 text-xs text-slate-500">Availability on this page can be up to 60 seconds old. The loan form always checks the live count.</p>
      <Link href={`/dashboard?resource=${r.id}`} prefetch={false} className="mt-6 inline-block rounded-md bg-emerald-700 px-4 py-2 font-medium text-white hover:bg-emerald-800">Borrow this</Link>
    </article>
  );
}
