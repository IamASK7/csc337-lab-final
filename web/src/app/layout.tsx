import type { Metadata } from 'next';
import './globals.css';
import Nav from '@/components/Nav';
import Footer from '@/components/Footer';
import Providers from '@/components/Providers';

export const metadata: Metadata = {
  title: { default: 'CUI Lab Loans', template: '%s · CUI Lab Loans' },
  description: 'Borrow lab equipment at COMSATS. Asjad Saleh, FA23-BCS-020.',
};

// Shared layout: Server Component. Only the login/logout corner (AuthStatus) and the providers run on the client.
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col antialiased">
        <Providers>
          <Nav />
          <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
