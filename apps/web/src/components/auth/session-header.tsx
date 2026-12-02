import Link from 'next/link';
import { UserMenu } from '@/components/auth/user-menu';
import { ROUTES } from '@/lib/paths';
import type { SessionUser } from '@/lib/types';

export function SessionHeader({ user }: { user: SessionUser }) {
  return (
    <header className="border-b border-gray-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <Link
          className="rounded-sm text-base font-semibold text-gray-900 no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          href={ROUTES.products}
        >
          Catálogo de Productos UPC
        </Link>
        <UserMenu user={{ username: user.username, role: user.role }} />
      </div>
    </header>
  );
}
