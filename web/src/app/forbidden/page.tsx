import Link from 'next/link';

export const metadata = { title: 'Staff only' };

export default function Forbidden() {
  return (
    <section className="mx-auto max-w-lg py-12 text-center">
      <p className="text-sm font-semibold text-red-700">403</p>
      <h1 className="mt-2 text-2xl font-bold text-slate-900">Staff only</h1>
      <p className="mt-2 text-slate-600">The staff desk is only for lab staff. Students can see their loans on the dashboard.</p>
      <Link href="/dashboard" prefetch={false} className="mt-6 inline-block rounded-md bg-emerald-700 px-4 py-2 font-medium text-white hover:bg-emerald-800">Go to my loans</Link>
    </section>
  );
}
