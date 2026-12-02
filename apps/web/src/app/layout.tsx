import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { SessionHeader } from '@/components/auth/session-header';
import { getSession } from '@/lib/server-session';
import './globals.css';

export const metadata: Metadata = {
  title: 'Catálogo de Productos UPC',
  description: 'Administración interna del catálogo de productos',
};

export default async function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  const session = await getSession();

  return (
    <html lang="es">
      <body className="min-h-screen bg-gray-50 text-gray-900 antialiased">
        {session && <SessionHeader user={session} />}
        {children}
      </body>
    </html>
  );
}
