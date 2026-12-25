import Link from 'next/link';

// SSG: no request data, built once at build time
export const dynamic = 'force-static';

export default function Home() {
  return (
    <section className="space-y-6">
      <h1 className="text-3xl font-bold text-slate-900">Borrow lab equipment at CUI</h1>
      <p className="max-w-2xl text-slate-700">
        Students browse the lab equipment, see how many units are left, and request a loan for up to 14 days.
        Lab staff confirm loans and mark them as returned. If there are not enough units left, the request is refused.
      </p>
      <div className="flex flex-wrap gap-3">
        <Link href="/resources" className="rounded-md bg-emerald-700 px-4 py-2 font-medium text-white hover:bg-emerald-800">Browse equipment</Link>
        <Link href="/dashboard" prefetch={false} className="rounded-md border border-slate-300 bg-white px-4 py-2 font-medium hover:bg-slate-50">My loans</Link>
        <Link href="/staff" prefetch={false} className="rounded-md border border-slate-300 bg-white px-4 py-2 font-medium hover:bg-slate-50">Staff desk</Link>
      </div>
      <p className="text-sm text-slate-600">Test users: <code>student1 / pass1234</code> and <code>staff1 / pass1234</code>.</p>
    </section>
  );
}
