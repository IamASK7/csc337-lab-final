import { Suspense } from 'react';
import LoginForm from './LoginForm';

export const metadata = { title: 'Log in' };

export default function LoginPage() {
  return (
    <section className="mx-auto max-w-sm">
      <h1 className="mb-1 text-2xl font-bold text-slate-900">Log in</h1>
      <p className="mb-6 text-sm text-slate-600">Test users: student1 / pass1234 and staff1 / pass1234</p>
      <Suspense><LoginForm /></Suspense>
    </section>
  );
}
