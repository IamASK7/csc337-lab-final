import Link from 'next/link';
import AuthStatus from './AuthStatus';

const links = [
  { href: '/', label: 'Home' },
  { href: '/resources', label: 'Lab equipment' },
  { href: '/dashboard', label: 'My loans' },
  { href: '/staff', label: 'Staff' },
];

export default function Nav() {
  return (
    <header className="border-b border-slate-200 bg-white">
      <nav aria-label="Main" className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div className="flex flex-wrap items-center gap-5">
          <Link href="/" className="font-semibold text-slate-900">CUI Lab Loans</Link>
          {/* protected pages are not prefetched: a prefetch while logged out would cache the redirect to /login */}
          {links.slice(1).map(l => <Link key={l.href} href={l.href} prefetch={l.href === '/resources' ? undefined : false} className="text-sm text-slate-700 hover:text-emerald-700">{l.label}</Link>)}
        </div>
        <AuthStatus />
      </nav>
    </header>
  );
}
