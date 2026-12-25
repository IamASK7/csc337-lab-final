import Link from 'next/link';

// Custom 404 for an unknown equipment id
export default function EquipmentNotFound() {
  return (
    <section className="mx-auto max-w-lg py-12 text-center">
      <p className="text-sm font-semibold text-emerald-700">404</p>
      <h1 className="mt-2 text-2xl font-bold text-slate-900">This equipment does not exist</h1>
      <p className="mt-2 text-slate-600">It may have been removed from the lab catalogue, or the link is wrong.</p>
      <Link href="/resources" className="mt-6 inline-block rounded-md bg-emerald-700 px-4 py-2 font-medium text-white hover:bg-emerald-800">See all equipment</Link>
    </section>
  );
}
